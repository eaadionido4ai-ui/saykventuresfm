#!/usr/bin/env python3
"""SayKventures FM: prepares full-motion clips for the game and writes clips.js.

Run:  python3 tools/clip-prep.py --src <folder with the generated clips> [--only quake-ben-b2 ...]
Reads tools/clips.json. For each clip it:
  1. finds the source file in --src (a name that ends with the clip name, such as Scene_13_quake-ben-b2.mp4),
  2. squares the frame to 16:9 and scales it to 1280x720, keeping the frame rate,
  3. if "voice" is set, moves the speaker's pitch and tone toward a reference clip (Praat PSOLA, then an EQ match),
  4. evens out loudness (EBU R128, two passes),
  5. if "loop" is set, makes a seamless loop: the end dissolves into the start at the point where they match best,
  6. saves clips/<name>.mp4 (one keyframe, so still scenes do not pulse) and clips/<name>.json,
and finally writes clips.js, the list the game reads.

Needs: ffmpeg, numpy, scipy, opencv-python-headless, praat-parselmouth, soundfile.
Voice matching is an approximation (pitch, pitch range, vocal tract length and tone), not a voice clone.
"""
import argparse, json, os, subprocess, sys, tempfile
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000


def run(cmd, capture=False):
    r = subprocess.run(cmd, check=True, stdout=subprocess.PIPE if capture else subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    return (r.stdout or '') + (r.stderr or '')


def probe(path):
    out = run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration', '-of', 'json', path], capture=True)
    j = json.loads(out)
    v = next(s for s in j['streams'] if s['codec_type'] == 'video')
    num, den = v['r_frame_rate'].split('/')
    return {'w': int(v['width']), 'h': int(v['height']), 'fps': float(num) / float(den), 'dur': float(j['format']['duration']),
            'audio': any(s['codec_type'] == 'audio' for s in j['streams'])}


def find_src(folder, name):
    hits = [f for f in os.listdir(folder) if f.lower().endswith(name.lower() + '.mp4')]
    if not hits:
        raise SystemExit('No source for ' + name + ' in ' + folder)
    return os.path.join(folder, sorted(hits)[0])


# ---------- voice ----------
def read_wav(path):
    import soundfile as sf
    x, sr = sf.read(path, dtype='float64')
    if x.ndim > 1:
        x = x.mean(axis=1)
    return x, sr


def frames(x, sr):
    """pitch every 10 ms with the loudness around it (dB)"""
    import parselmouth
    p = parselmouth.Sound(x, sampling_frequency=sr).to_pitch_ac(time_step=0.01, pitch_floor=70, pitch_ceiling=300)
    f0 = p.selected_array['frequency']
    t = p.xs()
    w = int(0.03 * sr)
    rms = np.array([20 * np.log10(np.sqrt(np.mean(x[max(0, int(tt * sr) - w // 2):int(tt * sr) + w // 2] ** 2)) + 1e-9) for tt in t])
    return t, f0, rms


def voiced_frames(x, sr, lo=80, hi=260, gate=18):
    """the speaker's voiced frames: pitched, and no more than `gate` dB below the loud part of the speech,
    so quiet voices in the background do not count"""
    t, f0, rms = frames(x, sr)
    v = f0 > 0
    if not v.any():
        return t[:0], f0[:0]
    peak = np.percentile(rms[v], 95)
    keep = (f0 >= lo) & (f0 <= hi) & (rms > peak - gate)
    return t[keep], f0[keep]


def talk_window(x, sr):
    """when the speaker starts and stops talking: loud voiced runs of at least 50 ms"""
    t, f0 = voiced_frames(x, sr, 70, 400, gate=12)
    if not len(t):
        return None
    runs, start, prev = [], t[0], t[0]
    for tt in t[1:]:
        if tt - prev > 0.025:
            runs.append((start, prev)); start = tt
        prev = tt
    runs.append((start, prev))
    runs = [r for r in runs if r[1] - r[0] >= 0.05]
    if not runs:
        return None
    return [max(0.0, runs[0][0] - 0.1), runs[-1][1] + 0.15]


def envelope(x, sr, times, n=2048):
    """average cepstrally smoothed log spectrum over voiced frames"""
    from scipy.signal import get_window
    win = get_window('hann', n)
    envs = []
    for t in times:
        c = int(t * sr)
        seg = x[c - n // 2:c + n // 2]
        if len(seg) < n or np.sqrt(np.mean(seg ** 2)) < 0.01:
            continue
        cep = np.fft.irfft(np.log(np.abs(np.fft.rfft(seg * win)) + 1e-9))
        cep[40:-40] = 0
        envs.append(np.fft.rfft(cep).real)
    return np.fft.rfftfreq(n, 1 / sr), np.mean(envs, axis=0)


def warp_ratio(fr, er, et):
    band = (fr >= 200) & (fr <= 4500)
    best = (-2, 1.0)
    for a in np.arange(0.86, 1.1401, 0.005):
        ew = np.interp(fr, fr * a, et)
        x = er[band] - er[band].mean(); y = ew[band] - ew[band].mean()
        c = float(np.dot(x, y) / np.sqrt(np.dot(x, x) * np.dot(y, y)))
        if c > best[0]:
            best = (c, float(a))
    return best


def stats(x, sr):
    t, f0 = voiced_frames(x, sr)
    st = 12 * np.log2(f0 / 100)
    fr, env = envelope(x, sr, t)
    return {'times': t, 'median': float(np.median(f0)), 'sd': float(np.std(st)), 'fr': fr, 'env': env}


def env_corr(fr, er, et):
    """how alike two voices' average tone is, with no stretching (1.0 = same shape), 200 Hz to 4.5 kHz"""
    band = (fr >= 200) & (fr <= 4500)
    x = er[band] - er[band].mean(); y = et[band] - et[band].mean()
    return float(np.dot(x, y) / np.sqrt(np.dot(x, x) * np.dot(y, y)))


def tone_gap(fr, er, et):
    """average difference in tone, in dB, after the overall level is set aside, 100 Hz to 6 kHz"""
    band = (fr >= 100) & (fr <= 6000)
    dd = (er[band] - et[band]) * 20 / np.log(10)
    return float(np.mean(np.abs(dd - dd.mean())))


def speech_median(y, sr):
    t, f0 = voiced_frames(y, sr)
    return float(np.median(f0)) if len(f0) else 0.0


def match_voice(x, sr, ref, v):
    """v: {"pitch": target speaking median in Hz, "formant": ratio, "range": factor}; missing values are estimated.
    One PSOLA pass (Praat "Change gender") moves pitch, pitch range and the voice's resonances,
    then an EQ moves the average tone toward the reference."""
    import parselmouth
    from parselmouth.praat import call
    from scipy.signal import firwin2, oaconvolve
    me = stats(x, sr)
    a_est = warp_ratio(me['fr'], ref['env'], me['env'])[1]
    formant = v.get('formant', round(0.5 * a_est + 0.5 * 0.95, 3))
    pitch = v.get('pitch', ref['median'])
    rng = v.get('range', float(np.clip(np.sqrt(ref['sd'] / max(me['sd'], 0.5)), 0.85, 1.2)))
    snd = parselmouth.Sound(x, sampling_frequency=sr)
    # Praat works from its own median and stretches the range in Hz, and its output varies a little from run to run,
    # so aim, measure and correct, keeping the closest of up to 6 tries
    pm = call(call(snd, 'To Pitch', 0.0, 75, 300), 'Get quantile', 0, 0, 0.5, 'Hertz')
    param = pm * pitch / me['median']
    best = None
    for _ in range(6):
        y = call(snd, 'Change gender', 75, 300, formant, param, rng, 1.0).values[0]
        got = speech_median(y, sr)
        if not got:
            best = best or (99, y)
            break
        miss = abs(12 * np.log2(got / pitch))
        if best is None or miss < best[0]:
            best = (miss, y)
        if miss < 0.2:
            break
        param *= (pitch / got) ** 0.7
    y = best[1]
    y = np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)]
    # tone: average voiced spectrum toward the reference; level set aside, 1/3 octave smoothing, at most 6 dB either way
    me2 = stats(y, sr)
    fr = me2['fr']
    g = (ref['env'] - me2['env']) * 20 / np.log(10)
    g -= g[(fr >= 100) & (fr <= 6000)].mean()
    sm = np.copy(g)
    for i, f in enumerate(fr):
        if f < 20:
            continue
        m = (fr >= f / 2 ** (1 / 6)) & (fr <= f * 2 ** (1 / 6))
        sm[i] = g[m].mean()
    sm = np.clip(sm, -6, 6)
    lo = np.argmin(np.abs(fr - 80)); hi = np.argmin(np.abs(fr - 9000))
    sm[:lo] = min(sm[lo], 0)       # never lift the rumble
    sm[hi:] = min(sm[hi], 3)       # never lift the hiss much
    h = firwin2(1025, fr / (sr / 2), 10 ** (sm / 20))
    z = oaconvolve(y, h, mode='same')
    after = stats(z, sr)
    report = {'before_hz': round(me['median'], 1), 'after_hz': round(speech_median(y, sr), 1), 'target_hz': round(pitch, 1),
              'formant': formant, 'range': round(rng, 2),
              'tone_alike_before': round(env_corr(fr, ref['env'], me['env']), 3), 'tone_alike_after': round(env_corr(fr, ref['env'], after['env']), 3),
              'tone_gap_db_before': round(tone_gap(fr, ref['env'], me['env']), 2), 'tone_gap_db_after': round(tone_gap(fr, ref['env'], after['env']), 2)}
    return z, report


def write_wav(path, x, sr):
    import soundfile as sf
    peak = np.max(np.abs(x))
    if peak > 0.99:
        x = x * (0.99 / peak)
    sf.write(path, x, sr, subtype='PCM_16')


def loudnorm(inp, outp, lufs):
    """two-pass EBU R128 loudness, linear, so the dynamics stay as they are"""
    flt = 'loudnorm=I=%s:TP=-1.5:LRA=11:print_format=json' % lufs
    out = run(['ffmpeg', '-hide_banner', '-i', inp, '-af', flt, '-f', 'null', '-'], capture=True)
    j = json.loads(out[out.rindex('{'):out.rindex('}') + 1])
    flt2 = ('loudnorm=I=%s:TP=-1.5:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true'
            % (lufs, j['input_i'], j['input_tp'], j['input_lra'], j['input_thresh'], j['target_offset']))
    run(['ffmpeg', '-v', 'error', '-y', '-i', inp, '-af', flt2 + ',aresample=48000', '-ac', '1', outp])


# ---------- loops ----------
def best_loop_point(path, fps, head, search):
    """the end time L where the last `head` seconds best match the first `head` seconds"""
    import cv2
    cap = cv2.VideoCapture(path)
    frames = []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        frames.append(cv2.resize(f, (160, 90)).astype(np.float32))
    cap.release()
    n = len(frames)
    k = max(1, int(round(head * fps)))
    first = int(search[0] * fps)
    best = (1e9, n)
    for end in range(max(first, 2 * k), n + 1):
        d = np.mean([np.abs(frames[end - k + i] - frames[i]).mean() for i in range(0, k, 2)])
        if d < best[0]:
            best = (d, end)
    return best[1] / fps, best[0]


def make_loop(vid, wav, out_mp4, fps, fade, search, enc):
    """seamless loop: the clip's last `fade` seconds dissolve into its first `fade` seconds, picture and sound,
    at the end point where the two match best; the file then starts right after that opening stretch"""
    import cv2
    import soundfile as sf
    L, diff = best_loop_point(vid, fps, fade, search)
    k = max(2, int(round(fade * fps)))
    E = int(round(L * fps))
    cap = cv2.VideoCapture(vid)
    head, w, h = [], int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    tmpv = out_mp4 + '.v.mp4'
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '%dx%d' % (w, h), '-r', str(fps), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', tmpv], stdin=subprocess.PIPE)
    i = 0
    while i < E:
        ok, f = cap.read()
        if not ok:
            break
        if i < k:
            head.append(f)
        elif i < E - k:
            p.stdin.write(f.tobytes())
        else:
            j = i - (E - k)
            wgt = (j + 1) / k
            p.stdin.write(cv2.addWeighted(f, 1 - wgt, head[j], wgt, 0).tobytes())
        i += 1
    cap.release(); p.stdin.close(); p.wait()
    x, sr = sf.read(wav, dtype='float64')
    ks, Es = int(round(k / fps * sr)), int(round(E / fps * sr))
    ramp = np.linspace(0, 1, ks, endpoint=True)
    tail = x[Es - ks:Es] * np.cos(ramp * np.pi / 2) + x[:ks] * np.sin(ramp * np.pi / 2)
    y = np.concatenate([x[ks:Es - ks], tail])
    tmpa = out_mp4 + '.a.wav'
    sf.write(tmpa, y, sr, subtype='PCM_16')
    run(['ffmpeg', '-v', 'error', '-y', '-i', tmpv, '-i', tmpa, '-map', '0:v', '-map', '1:a'] + enc + [out_mp4])
    os.remove(tmpv); os.remove(tmpa)
    return L, diff, (E - k) / fps


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True, help='folder with the generated clips')
    ap.add_argument('--only', nargs='*', help='clip names to redo')
    args = ap.parse_args()
    cfg = json.load(open(os.path.join(ROOT, 'tools', 'clips.json')))
    out_dir = os.path.join(ROOT, 'clips')
    os.makedirs(out_dir, exist_ok=True)
    tmp = tempfile.mkdtemp(prefix='skv-clip-')
    manifest = {}
    refs = {}
    for scen, items in cfg['scenarios'].items():
        manifest[scen] = {}
        for it in items:
            name, key = it['name'], it['key']
            mp4 = os.path.join(out_dir, name + '.mp4')
            info_path = os.path.join(out_dir, name + '.json')
            if args.only and name not in args.only and os.path.exists(mp4) and os.path.exists(info_path):
                manifest[scen][key] = json.load(open(info_path))
                continue
            src = find_src(args.src, name)
            pr = probe(src)
            print('==', name, '(%dx%d, %.0f fps, %.1f s)' % (pr['w'], pr['h'], pr['fps'], pr['dur']))
            # picture: 16:9, 1280x720, same frame rate
            w16 = min(pr['w'], int(round(pr['h'] * 16 / 9)))
            h16 = int(round(w16 * 9 / 16))
            vf = 'crop=%d:%d,scale=1280:720:flags=lanczos,setsar=1' % (w16 - w16 % 2, h16 - h16 % 2)
            vid = os.path.join(tmp, name + '-v.mp4')
            run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-an', '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', vid])
            # sound
            raw = os.path.join(tmp, name + '-a.wav')
            run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vn', '-ac', '1', '-ar', str(SR), raw])
            x, sr = read_wav(raw)
            info = {'src': 'clips/' + name, 'mode': it.get('mode', 'loop'), 'dur': round(pr['dur'], 2)}
            if it.get('speech', True):
                tw = talk_window(x, sr)
                if tw:
                    info['talk'] = [round(tw[0], 2), round(tw[1], 2)]
            v = it.get('voice')
            if v:
                ref_name = v['ref']
                if ref_name not in refs:
                    rs = find_src(args.src, ref_name)
                    rw = os.path.join(tmp, ref_name + '-ref.wav')
                    run(['ffmpeg', '-v', 'error', '-y', '-i', rs, '-vn', '-ac', '1', '-ar', str(SR), rw])
                    refs[ref_name] = stats(*read_wav(rw))
                x, rep = match_voice(x, sr, refs[ref_name], v)
                print('   voice', rep)
                info['voice'] = 'matched to ' + ref_name
            fixed = os.path.join(tmp, name + '-fx.wav')
            write_wav(fixed, x, sr)
            norm = os.path.join(tmp, name + '-n.wav')
            loudnorm(fixed, norm, it.get('lufs', -19))
            body = os.path.join(tmp, name + '-body.mp4')
            run(['ffmpeg', '-v', 'error', '-y', '-i', vid, '-i', norm, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'pcm_s16le', '-shortest', body.replace('.mp4', '.mov')])
            body = body.replace('.mp4', '.mov')
            loop = it.get('loop')
            fps = pr['fps']
            # one keyframe per clip: periodic keyframes make still scenes pulse once a second
            enc = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', str(it.get('crf', 24)), '-pix_fmt', 'yuv420p', '-profile:v', 'high',
                   '-g', '600', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '96k', '-ac', '1']
            if loop:
                L, diff, dur = make_loop(vid, norm, mp4, fps, loop.get('fade', 0.75), loop.get('search', [pr['dur'] * 0.7, pr['dur']]), enc)
                print('   loop point %.2f s (difference %.1f), loop length %.2f s' % (L, diff, dur))
                info['loop'] = True
                info['dur'] = round(dur, 2)
            else:
                run(['ffmpeg', '-v', 'error', '-y', '-i', body] + enc + [mp4])
            for k in ('vol', 'band', 'pins'):
                if k in it:
                    info[k] = it[k]
            json.dump(info, open(info_path, 'w'), indent=1)
            manifest[scen][key] = info
    js = ['/* SayKventures FM: full-motion clips, written by tools/clip-prep.py from tools/clips.json. Do not edit by hand.',
          '   Keys follow the storyboard: "look", "<person>.<beat>", "<person>.<closing beat>.<version>", "<person>.walk".',
          '   mode: "loop" starts and ends on the scene picture; "once" ends on a new pose that the game holds.',
          '   loop: the file loops seamlessly (silent loops only). talk: when the speech starts and ends, in seconds.',
          '   band: where the clip sits on the Look picture, as top and height in percent. */',
          'window.SKV_CLIPS = ' + json.dumps(manifest, indent=2) + ';', '']
    open(os.path.join(ROOT, 'clips.js'), 'w').write('\n'.join(js))
    print('Wrote clips.js and', sum(len(v) for v in manifest.values()), 'clips')


if __name__ == '__main__':
    main()
