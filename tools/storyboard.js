/* SayKventures FM: builds the director's storyboard for one scenario as a landscape Word file,
   plus a frames pack (the scene pictures as JPG files to upload to Google Flow).
   Run: node tools/storyboard.js [scenario]   (quake, typhoon or fire; needs tools/director-<scenario>.js)
   Each scene of a conversation gets its own page: the picture, the line in English and Taglish with how to say it,
   the director's notes (setting, background, feelings, what we see, camera, light, sound, continuity),
   where each reply leads, and a Google Flow prompt ready to paste, with an optional speaking take.
   Screens (home, brief, Look closer, Link, debrief, scene report) are captured from the game and shown as small panels.
   The spoken lines come from the story file, so the storyboard always matches the game and the Word script.
   Pictures not made yet (see IMAGES.md) show as labelled placeholders, and a "Pictures to make first" section lists them
   with image prompts; the frames pack holds only the pictures that exist.
   Needs: playwright with Chrome (set CHROME to its path if it is not /usr/bin/google-chrome), sharp, docx, Graphviz, zip. */
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const sharp = require('sharp');
const { chromium } = require('playwright');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType,
  HeadingLevel, ImageRun, BorderStyle, Footer, PageNumber, TableLayoutType, LineRuleType, PageOrientation, VerticalAlign,
  Tab, TabStopType, LevelFormat
} = require('docx');
const spec = require('./script-spec');
const maps = require('./script-maps');

const root = path.join(__dirname, '..');
const scen = process.argv[2] || 'quake';
const NAMES = { quake: 'Earthquake', typhoon: 'Typhoon', fire: 'Fire' };
const dirFile = path.join(__dirname, 'director-' + scen + '.js');
if (!fs.existsSync(dirFile)) { console.error('No director notes yet for "' + scen + '" (tools/director-' + scen + '.js).'); process.exit(1); }
const D = require(dirFile);
/* Flow-safe wording: a scene's flow fields replace the same fields in its Flow prompt and image prompt only */
Object.entries(D.flow || {}).forEach(([k, v]) => { if (D.scenes[k]) D.scenes[k].flow = v; });
const fx = (x, k) => (x && x.flow && x.flow[k] !== undefined ? x.flow[k] : x && x[k]);
const g = spec.build(root, scen);
const S = g.S, sc = g.scenario;
const cat = (S.catalog || []).find((c) => c.id === scen) || { no: '01' };
const TALKERS = g.people.filter((pg) => pg.beats.length), ONLY_LOOK = g.people.filter((pg) => !pg.beats.length);
const FIRST_TALK = (TALKERS[0] || g.people[0]).p;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skv-board-'));
const AUTO = LineRuleType.AUTO;
const FONT = 'Arial', MONO = 'Courier New';
const INK = '1D2A30', DEEP = '1D3B47', SOFT = '5F6B72', CORAL = 'C2492F', GREEN = '2E7D5B', GOLD = '8A6410', TEAL = '1F5F66';
const LEN = 8; /* seconds per clip: the longest Veo clip in Flow, and well inside Omni Flash */

/* ---------- words ---------- */
const words = (s) => String(s).trim().split(/\s+/).length;
/* rough spoken length: English by words, Taglish by syllables, since Tagalog words are longer */
const syl = (s) => String(s).toLowerCase().split(/\s+/).filter(Boolean).reduce((n, w) => n + Math.max(1, (w.match(/[aeiou]+/g) || []).length), 0);
const secsEn = (s) => Math.max(1.5, Math.round((words(s) / 2.7 + 0.5) * 2) / 2);
const secsTl = (s) => Math.max(1.5, Math.round((syl(s) / 5.5 + 0.6) * 2) / 2);
const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1)) + ' s';
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const st = (id) => (S.stations.find((x) => x.id === id) || { name: id }).name;
const TAKE_MAX = 7; /* lip sync holds for about 6 to 7 seconds of one speaker */
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const num = (n) => NUM[n] || String(n);

/* ---------- pictures that are not made yet ---------- */
const has = (img) => fs.existsSync(path.join(root, 'img', img + '.webp'));
const DESC = {}; /* what IMAGES.md says each missing picture shows */
try {
  fs.readFileSync(path.join(root, 'IMAGES.md'), 'utf8').split('\n').forEach((l) => {
    const m = l.match(/^\|\s*`img\/([\w-]+)\.webp`\s*\|\s*(.+?)\s*\|\s*$/);
    if (m) DESC[m[1]] = m[2];
  });
} catch (e) { /* no list */ }
const shows = (img) => String(DESC[img] || '').replace(/\s*(Scene photo|Portrait crop|Square)\b.*$/, '').replace(/\s*\d+ by \d+\.?$/, '').trim();
const PAL = D.palette || { a: '#2B3A44', b: '#4A5C66', ink: '#F1F4F6' };
const xml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SANS = 'Arial, Liberation Sans, sans-serif';
function wrapText(t, n) {
  const out = []; let line = '';
  String(t).split(/\s+/).filter(Boolean).forEach((w) => { if ((line + ' ' + w).trim().length > n && line) { out.push(line); line = w; } else line = (line ? line + ' ' : '') + w; });
  if (line) out.push(line);
  return out;
}
/* lower-case a role mid-sentence, keeping acronyms (PE) and grade levels (Grade 11) */
const lc = (r) => (/^[A-Z]{2}|^[A-Z][a-z]+ \d/.test(r) ? r : r.charAt(0).toLowerCase() + r.slice(1));
const initials = (p) => p.name.split(/[\s.-]+/).filter((x) => /^[A-Z]/.test(x)).map((x) => x[0]).slice(0, 2).join('');
/* a labelled placeholder in the scenario's colors */
function phSvg(w, h, name, desc) {
  const lines = desc ? wrapText(desc, Math.round(w / 14)).slice(0, 4) : [];
  const f1 = Math.round(h * 0.05), f2 = Math.round(h * 0.06), f3 = Math.round(h * 0.042);
  let t = '<svg width="' + w + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + PAL.a + '"/><stop offset="1" stop-color="' + PAL.b + '"/></linearGradient></defs>' +
    '<rect width="' + w + '" height="' + h + '" fill="url(#g)"/>' +
    '<rect x="' + Math.round(w * 0.035) + '" y="' + Math.round(h * 0.06) + '" width="' + Math.round(w * 0.93) + '" height="' + Math.round(h * 0.88) + '" rx="12" fill="none" stroke="' + PAL.ink + '" stroke-opacity="0.35" stroke-width="3" stroke-dasharray="14 10"/>' +
    '<text x="' + w / 2 + '" y="' + Math.round(h * 0.28) + '" text-anchor="middle" font-family="' + SANS + '" font-size="' + f1 + '" font-weight="bold" letter-spacing="4" fill="' + PAL.ink + '" fill-opacity="0.75">PICTURE TO COME</text>' +
    '<text x="' + w / 2 + '" y="' + Math.round(h * 0.39) + '" text-anchor="middle" font-family="Courier New, Liberation Mono, monospace" font-size="' + f2 + '" font-weight="bold" fill="' + PAL.ink + '">' + xml(name) + '</text>';
  lines.forEach((l, i) => { t += '<text x="' + w / 2 + '" y="' + Math.round(h * 0.49 + i * f3 * 1.35) + '" text-anchor="middle" font-family="' + SANS + '" font-size="' + f3 + '" fill="' + PAL.ink + '" fill-opacity="0.85">' + xml(l) + '</text>'; });
  return t + '</svg>';
}
/* a round face placeholder with the person's initials and mood */
function faceSvg(d, p, mood) {
  return '<svg width="' + d + '" height="' + d + '" xmlns="http://www.w3.org/2000/svg"><circle cx="' + d / 2 + '" cy="' + d / 2 + '" r="' + d / 2 + '" fill="' + PAL.b + '"/>' +
    '<circle cx="' + d / 2 + '" cy="' + d / 2 + '" r="' + (d / 2 - 4) + '" fill="none" stroke="' + PAL.ink + '" stroke-opacity="0.4" stroke-width="3" stroke-dasharray="8 6"/>' +
    '<text x="' + d / 2 + '" y="' + Math.round(d * 0.56) + '" text-anchor="middle" font-family="' + SANS + '" font-size="' + Math.round(d * 0.32) + '" font-weight="bold" fill="' + PAL.ink + '">' + xml(initials(p)) + '</text>' +
    (mood ? '<text x="' + d / 2 + '" y="' + Math.round(d * 0.78) + '" text-anchor="middle" font-family="' + SANS + '" font-size="' + Math.round(d * 0.11) + '" fill="' + PAL.ink + '" fill-opacity="0.8">' + xml(mood) + '</text>' : '') + '</svg>';
}

/* {he}, {him}, {his}, {she}, {her}, {himself} and capitals, filled with the person's own pronouns */
function fill(text, p) {
  if (!text) return '';
  const [s, o, ps] = p ? p.pr : ['they', 'them', 'their'];
  const map = { he: s, she: s, him: o, his: ps, her: s === 'she' ? o : ps, himself: o + 'self', herself: o + 'self' };
  return String(text).replace(/\{(he|she|him|his|her|himself|herself|He|She|Him|His|Her)\}/g, (m, k) => {
    const v = map[k.toLowerCase()];
    return k[0] === k[0].toUpperCase() ? cap(v) : v;
  });
}

/* ---------- the Flow prompt ---------- */
const CAMERA = 'Static locked-off camera at eye level: one continuous shot with no zoom, no pan and no handheld shake.';
const STYLE = D.style || 'Photorealistic, natural documentary look, natural colors.';
const BED = D.bed || 'a low murmur of voices';
const KEEP = 'Keep every face, hairstyle and piece of clothing exactly as in the image.';
const NOTEXT = 'No on-screen text, no captions, no subtitles.';
/* what to do when Flow's safety check stops a prompt */
const BLOCK_INTRO = "Flow runs every prompt, and the first-frame picture, through an automatic safety check before it makes a clip. Words about blood, wounds, fainting or collapsing, people who might be children, and disaster footage that looks real can set it off, even in a training scene. So the prompts here describe each moment in calm, non-graphic words: a towel on the arm instead of a bleeding cut, tired instead of dizzy, sitting down instead of collapsing. Every person is described as an adult, and each prompt calls the scene a fictional training scene. The director's notes still tell the full story, and the game adds the rest.";
const BLOCK_TIPS = ['Try once more. The check does not always give the same answer twice.',
  'Use the silent prompt. A speaking take adds words the check can catch.',
  'Find the sentence that trips it: delete one sentence from the end, generate again, and repeat. When it passes, tell me which sentence it was and I will reword it.']
  .concat(D.flowTip ? [D.flowTip] : [])
  .concat(['When a harmless prompt is blocked, send feedback with the flag in the three-dot menu. Credits for a blocked clip come back within an hour.']);
function flowPrompt(x, p) {
  const parts = fx(x, 'body') ? [fx(x, 'body'), fx(x, 'bg'), fx(x, 'act')]
    : [D.people[p.id].prompt + ' ' + fill(D.places[x.at].prompt, p), fill(fx(x, 'bg'), p), fill(fx(x, 'act'), p)];
  parts.push(x.mode === 'loop'
    ? (p ? fill('Movements stay small and natural, and {he} ends in exactly the pose {he} started in, so the clip loops seamlessly.', p) : 'Everyone ends exactly where they started, so the clip loops seamlessly.')
    : 'The action is slow and natural and ends on a clear, held final pose.');
  parts.push(CAMERA, STYLE, KEEP);
  parts.push('Sound: ' + BED + (fx(x, 'sfx') ? ', ' + fill(fx(x, 'sfx'), p) : '') + '; no music.');
  parts.push(NOTEXT);
  parts.push(fill(fx(x, 'mouth') || '{He} does not speak and {his} lips stay closed.', p));
  return parts.filter(Boolean).join(' ');
}
/* the speaking take swaps the last sentence; long lines are split into takes Flow can lip-sync */
function speakingTakes(x, p, line) {
  const sentences = String(line).split(/(?<=[.!?])\s+(?=["'(A-Z])/);
  const takes = [];
  let cur = [];
  sentences.forEach((s) => {
    if (cur.length && secsTl(cur.concat(s).join(' ')) > TAKE_MAX) { takes.push(cur.join(' ')); cur = [s]; } else cur.push(s);
  });
  if (cur.length) takes.push(cur.join(' '));
  return takes.map((t) => fill('{He} speaks to the person in front of {him}, in natural Manila Taglish, ', p) + fx(x, 'tone') + ': "' + t + '"');
}

/* ---------- pictures ---------- */
async function beatFrame(file, img, fx, fy, face, badge, tag, zoom, p) {
  const src = path.join(root, 'img', img + '.webp');
  let base;
  if (has(img)) {
    const m = await sharp(src).metadata();
    const z = zoom || 1.3;
    let cw = Math.round(m.width / z), ch = Math.round(cw * 9 / 16);
    if (ch > m.height) { ch = m.height; cw = Math.round(ch * 16 / 9); }
    const left = Math.max(0, Math.min(m.width - cw, Math.round(m.width * fx / 100 - cw / 2)));
    const top = Math.max(0, Math.min(m.height - ch, Math.round(m.height * fy / 100 - ch / 2)));
    base = await sharp(src).extract({ left, top, width: cw, height: ch }).resize(960, 540).toBuffer();
  } else base = await sharp(Buffer.from(phSvg(960, 540, img + '.jpg', shows(img)))).png().toBuffer();
  const parts = [];
  if (face) {
    const fpath = path.join(root, 'img', face + '.webp');
    const mask = Buffer.from('<svg width="150" height="150"><circle cx="75" cy="75" r="75" fill="#fff"/></svg>');
    if (fs.existsSync(fpath)) parts.push({ input: await sharp(fpath).resize(150, 150).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer(), left: 26, top: 364 });
    else if (p) parts.push({ input: await sharp(Buffer.from(faceSvg(150, p, ''))).png().toBuffer(), left: 26, top: 364 });
  }
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = '<svg width="960" height="540" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0.55" stop-color="#0E1B22" stop-opacity="0"/><stop offset="1" stop-color="#0E1B22" stop-opacity="0.75"/></linearGradient></defs>' +
    (face || tag ? '<rect width="960" height="540" fill="url(#v)"/>' : '') +
    (face ? '<circle cx="101" cy="439" r="77" fill="none" stroke="#FFC55C" stroke-width="5"/>' : '') +
    (tag ? '<rect x="' + (face ? 194 : 26) + '" y="470" rx="18" ry="18" width="' + (24 + tag.length * 15) + '" height="40" fill="#0E1B22" fill-opacity="0.78"/><text x="' + (face ? 206 : 38) + '" y="498" font-family="Arial, Liberation Sans, sans-serif" font-size="25" fill="#FFF6E9">' + esc(tag) + '</text>' : '') +
    '<circle cx="50" cy="50" r="32" fill="#FF7A59"/><text x="50" y="61" text-anchor="middle" font-family="Arial, Liberation Sans, sans-serif" font-size="30" font-weight="bold" fill="#1A0E08">' + badge + '</text></svg>';
  parts.push({ input: Buffer.from(svg), left: 0, top: 0 });
  await sharp(base).composite(parts).jpeg({ quality: 84 }).toFile(file);
}
async function screenFrame(file, shot, badge) {
  const svg = '<svg width="960" height="600" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="32" fill="#FF7A59"/><text x="50" y="61" text-anchor="middle" font-family="Arial, Liberation Sans, sans-serif" font-size="30" font-weight="bold" fill="#1A0E08">' + badge + '</text></svg>';
  await sharp(shot).resize(960, 600).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).jpeg({ quality: 84 }).toFile(file);
}
async function faceStrip(file, p, moods) {
  const D0 = 120, GAP = 30, LH = 34;
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const mask = Buffer.from('<svg width="' + D0 + '" height="' + D0 + '"><circle cx="' + D0 / 2 + '" cy="' + D0 / 2 + '" r="' + D0 / 2 + '" fill="#fff"/></svg>');
  const parts = [];
  let svg = '<svg width="' + (moods.length * (D0 + GAP) - GAP) + '" height="' + (D0 + LH) + '" xmlns="http://www.w3.org/2000/svg">';
  for (const [i, m] of moods.entries()) {
    const fpath = path.join(root, 'img', 'p-' + p.id + '-' + m + '.webp');
    const buf = fs.existsSync(fpath) ? await sharp(fpath).resize(D0, D0).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer() : await sharp(Buffer.from(faceSvg(D0, p, ''))).png().toBuffer();
    parts.push({ input: buf, left: i * (D0 + GAP), top: 0 });
    svg += '<text x="' + (i * (D0 + GAP) + D0 / 2) + '" y="' + (D0 + 26) + '" text-anchor="middle" font-family="Arial, Liberation Sans, sans-serif" font-size="19" fill="#5F6B72">' + esc((i + 1) + '. ' + m) + '</text>';
  }
  svg += '</svg>';
  await sharp({ create: { width: moods.length * (D0 + GAP) - GAP, height: D0 + LH, channels: 3, background: '#FFFFFF' } })
    .composite(parts.concat([{ input: Buffer.from(svg), left: 0, top: 0 }])).png().toFile(file);
}
async function thumb(file, img, w, ratio, p) {
  const src = path.join(root, 'img', img + '.webp'), h = Math.round(w * ratio);
  if (has(img)) await sharp(src).resize(w, h, { fit: 'cover', position: 'centre' }).jpeg({ quality: 82 }).toFile(file);
  else if (p && ratio === 1) await sharp({ create: { width: w, height: h, channels: 3, background: '#FFFFFF' } }).composite([{ input: Buffer.from(faceSvg(w, p, 'picture to come')), left: 0, top: 0 }]).jpeg({ quality: 82 }).toFile(file);
  else await sharp(Buffer.from(phSvg(w, h, img + '.jpg', ''))).jpeg({ quality: 82 }).toFile(file);
}

/* ---------- screens from the game ---------- */
async function captureScreens() {
  const out = {};
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem('skvfm.motion', 'false'); } catch (e) { /* storage off */ } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const wait = (ms) => page.waitForTimeout(ms);
  const click = async (sel, ms) => { await page.click(sel); await wait(ms || 450); };
  const snap = async (name) => { await wait(500); const f = path.join(tmp, 'screen-' + name + '.png'); await page.screenshot({ path: f }); out[name] = f; };
  await page.goto('file://' + path.join(root, 'index.html'));
  await wait(900);
  await snap('home');
  await click('#b-brief');
  await click('#v-brief [data-scen="' + scen + '"]');
  await snap('brief1');
  for (let i = 2; i <= 4; i++) { await click('#v-brief [data-bstep="1"]'); await snap('brief' + i); }
  await click('#v-brief .bnav [data-act="observe"]', 700);
  await snap('look');
  for (const pg of g.people) {
    await click('#court .pin[data-sel="' + pg.p.id + '"]', 700);
    await snap('look-' + pg.p.id);
    await click('#lpanel [data-sel=""]', 600);
  }
  /* play every person on the helpful path, capturing Listen, Link and the debrief for the first person who talks */
  const first = FIRST_TALK;
  for (const pg of g.people) {
    const p = pg.p;
    await click('#court .pin[data-sel="' + p.id + '"]', 500);
    await click('#lpanel [data-tri="' + p.triage + '"]', 400);
    if (!pg.beats.length) await click('#lpanel [data-linkonly="' + p.id + '"]', 900);
    else await click('#lpanel [data-talk="' + p.id + '"]', 900);
    if (p.id === first.id) await snap('talk');
    let k = pg.beats.length ? p.start : null, guard = 0;
    while (p.nodes[k] && !p.nodes[k].end && guard++ < 10) {
      const c = p.nodes[k].choices.find((x) => x.good);
      const key = c.say.en.includes('{ROLE_INTRO}') ? c.say.en.split('{ROLE_INTRO}')[1].trim().slice(0, 30) : c.say.en.slice(0, 40);
      await page.evaluate((txt) => { const b = [...document.querySelectorAll('#t-acts .ch')].find((x) => x.textContent.includes(txt)); if (b) b.click(); }, key);
      await wait(300);
      await click('#t-acts [data-act="next"]', 700);
      k = c.next;
    }
    if (pg.beats.length) await click('#t-acts [data-act="tolink"]', 600);
    if (p.id === first.id) await snap('link');
    await click('#v-link [data-link="' + p.link.ideal + '"]', 400);
    await click('#linkfb [data-act="finish"]', 600);
    if (p.id === first.id) await snap('debrief');
    const last = pg === g.people[g.people.length - 1];
    await click('#v-debrief [data-act="' + (last ? 'summary' : 'court') + '"]', 700);
  }
  await snap('report');
  await browser.close();
  if (errors.length) console.warn('Page errors while capturing:', errors);
  return out;
}

/* ---------- document parts ---------- */
const run = (text, o) => new TextRun(Object.assign({ text: String(text), font: FONT }, o || {}));
const P = (children, o) => new Paragraph(Object.assign({ spacing: { before: 0, after: 30, line: 240, lineRule: AUTO }, children: Array.isArray(children) ? children : [run(children, { size: 16 })] }, o || {}));
const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noBorders = { top: none, bottom: none, left: none, right: none };
const thin = { style: BorderStyle.SINGLE, size: 4, color: 'D5D9DC' };
const thinBorders = { top: thin, bottom: thin, left: thin, right: thin };
const W = 14400; /* landscape Letter, 0.5 inch side margins */
const COL = W / 3;
const L = 5900, R = W - L; /* scene page: picture and lines | director's notes */

function imageRun(file, w, ratio) {
  const buf = fs.readFileSync(file);
  const isJpg = /\.jpe?g$/i.test(file);
  const h = Math.round(w * (ratio || buf.readUInt32BE(20) / buf.readUInt32BE(16)));
  return new ImageRun({ type: isJpg ? 'jpg' : 'png', data: buf, transformation: { width: w, height: h }, altText: { title: path.basename(file), description: 'Storyboard picture', name: path.basename(file) } });
}
const label = (t, o) => P([run(t, { bold: true, size: 14, color: SOFT, characterSpacing: 20 })], Object.assign({ spacing: { before: 60, after: 20 } }, o || {}));
/* a label and its text, with wrapped lines lined up after the label */
function noteRow(lab, text, at, size) {
  return new Paragraph({ tabStops: [{ type: TabStopType.LEFT, position: at }], indent: { left: at, hanging: at }, spacing: { before: 0, after: 55, line: 240, lineRule: AUTO },
    children: [run(lab, { bold: true, size: (size || 17) - 2, color: SOFT }), new TextRun({ children: [new Tab()], font: FONT }), run(text, { size: size || 17, color: INK })] });
}
const cell = (children, w, o) => new TableCell(Object.assign({ width: { size: w, type: WidthType.DXA }, margins: { top: 90, bottom: 90, left: 120, right: 120 }, verticalAlign: VerticalAlign.TOP, borders: thinBorders, children }, o || {}));

/* small panel for game screens */
function panelCell(pn) {
  const kids = [new Paragraph({ spacing: { after: 60, line: 240, lineRule: AUTO }, children: [imageRun(pn.image, 300, pn.ratio || 540 / 960)] })];
  kids.push(P([run(pn.no + ' · ' + pn.title, { bold: true, size: 18, color: INK })], { spacing: { after: 10 } }));
  if (pn.sub) kids.push(P([run(pn.sub, { size: 14, color: SOFT })]));
  (pn.notes || []).forEach(([k, v]) => kids.push(P([run(k + ': ', { bold: true, size: 15, color: SOFT }), run(v, { size: 15, color: INK })])));
  return new TableCell({ width: { size: COL, type: WidthType.DXA }, margins: { top: 90, bottom: 110, left: 110, right: 110 }, verticalAlign: VerticalAlign.TOP, children: kids, borders: thinBorders });
}
function grid(panels) {
  const rows = [];
  for (let i = 0; i < panels.length; i += 3) {
    const cells = panels.slice(i, i + 3).map(panelCell);
    while (cells.length < 3) cells.push(new TableCell({ width: { size: COL, type: WidthType.DXA }, borders: noBorders, children: [new Paragraph({ children: [] })] }));
    rows.push(new TableRow({ cantSplit: true, children: cells }));
  }
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [COL, COL, COL], layout: TableLayoutType.FIXED, rows });
}
const heading = (t, br) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: br !== false, children: [run(t)] });
const heading2 = (t, br) => new Paragraph({ heading: HeadingLevel.HEADING_2, pageBreakBefore: !!br, keepNext: true, children: [run(t)] });
const intro = (t, o) => new Paragraph(Object.assign({ spacing: { after: 120, line: 264, lineRule: AUTO }, children: [run(t, { size: 19, color: INK })] }, o || {}));
const bullet = (a, b) => new Paragraph({ numbering: { reference: 'dots', level: 0 }, spacing: { after: 60, line: 252, lineRule: AUTO },
  children: b ? [run(a + ': ', { bold: true, size: 18 }), run(b, { size: 18 })] : [run(a, { size: 18 })] });
const step = (n, t) => new Paragraph({ tabStops: [{ type: TabStopType.LEFT, position: 420 }], indent: { left: 420, hanging: 420 }, spacing: { after: 70, line: 252, lineRule: AUTO }, children: [run(n + '.', { bold: true, size: 19, color: CORAL }), new TextRun({ children: [new Tab()], font: FONT }), run(t, { size: 19 })] });

/* one scene page: heading, then a table of picture and lines | notes, replies, and the Flow box */
function scenePage(x, sameDoc) {
  const out = [];
  out.push(new Paragraph({ heading: HeadingLevel.HEADING_2, pageBreakBefore: !sameDoc, keepNext: true, spacing: { after: 20 }, children: [run('Scene ' + x.no + '  ·  ' + x.title)] }));
  out.push(P([run(x.sub, { size: 16, color: SOFT })], { spacing: { after: 90 }, keepNext: true }));
  const left = [new Paragraph({ spacing: { after: 70, line: 240, lineRule: AUTO }, children: [imageRun(x.image, 372, 540 / 960)] })];
  if (x.lines) {
    left.push(label('ENGLISH'));
    left.push(P([run(x.lines.en, { italics: true, size: 18 })], { spacing: { after: 30 } }));
    left.push(label('TAGLISH'));
    left.push(P([run(x.lines.tl, { italics: true, size: 18, color: TEAL })], { spacing: { after: 30 } }));
    left.push(P([run(x.lines.voice, { size: 14, color: SOFT })], { spacing: { after: 40 } }));
    left.push(label('HOW TO SAY IT'));
    left.push(noteRow('English', x.delivery.en, 900, 16));
    left.push(noteRow('Taglish', x.delivery.tl, 900, 16));
  } else {
    left.push(label('NO SPOKEN LINE'));
    left.push(P([run(x.silent, { size: 17 })]));
  }
  const right = [label("DIRECTOR'S NOTES", { spacing: { before: 0, after: 40 } })].concat(x.notes.map(([a, b]) => noteRow(a, b, 1560)));
  const rows = [new TableRow({ children: [cell(left, L), cell(right, R)] })];
  rows.push(new TableRow({ cantSplit: true, children: [cell([P(x.replies, { spacing: { after: 0 } })], W, { columnSpan: 2 })] }));
  const f = x.flow;
  const box = [
    P([run('GOOGLE FLOW', { bold: true, size: 15, color: CORAL, characterSpacing: 20 }), run('    ' + f.settings, { size: 15, color: INK })], { spacing: { after: 50 } }),
    P([run(f.prompt, { font: MONO, size: 15, color: INK })], { spacing: { after: 60, line: 228, lineRule: AUTO } })
  ];
  if (f.takes && f.takes.length) {
    box.push(P([run('Speaking take (optional test). ', { bold: true, size: 15, color: TEAL }), run(f.takes.length > 1
      ? 'The Taglish line runs about ' + fmt(f.tlSecs) + ', longer than lip sync holds, so make ' + f.takes.length + ' takes. For each, swap the last sentence of the prompt for one of these:'
      : 'Swap the last sentence of the prompt for this one:', { size: 15, color: INK })], { spacing: { after: 30 } }));
    f.takes.forEach((t, i) => box.push(P([].concat(f.takes.length > 1 ? [run('Take ' + (i + 1) + ':  ', { bold: true, size: 15, color: TEAL })] : [], [run(t, { font: MONO, size: 15, color: INK })]), { spacing: { after: 30, line: 228, lineRule: AUTO } })));
    if (f.gameLine) box.push(P([run('Flow-safe wording. ', { bold: true, size: 15, color: TEAL }), run('If you keep this take, tell me and I will change the game\'s line to match. The game now says: "' + f.gameLine + '"', { size: 15, color: INK })], { spacing: { after: 30 } }));
  }
  rows.push(new TableRow({ cantSplit: true, children: [cell(box, W, { columnSpan: 2, shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F6F2EA' } })] }));
  out.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [L, R], layout: TableLayoutType.FIXED, rows }));
  return out;
}

async function main() {
  const screens = await captureScreens();
  let n = 0;
  const panels = [];
  const add = (pn) => { pn.no = ++n; panels.push(pn); return pn; };
  const frameFile = (no) => path.join(tmp, 'panel-' + String(no).padStart(2, '0') + '.jpg');
  const scenes = []; /* every scene page, in order, for the shot list */
  const used = new Set(); /* pictures used as first frames */
  const firstUse = {}; /* the first scene that uses each picture still to come */
  const clipName = (key) => (key === 'look' ? D.lookClip || scen + '-look' : scen + '-' + key.replace(/\./g, '-'));

  const sceneData = (key, p, title, sub, image, pic, opts) => {
    const x = D.scenes[key];
    if (!x) throw new Error('No director notes for scene ' + key);
    const at = D.places[x.at];
    const first = pic === sc.look ? pic + '-16x9.jpg' : pic + '.jpg';
    const missing = !has(pic);
    used.add(pic);
    if (missing && !firstUse[pic]) firstUse[pic] = { p, x, no: opts.no, uses: [] };
    if (missing) firstUse[pic].uses.push(opts.no);
    const notes = [
      ['Setting', x.setting],
      ['In the background', fill(x.bg, p)],
      [p ? 'What ' + p.pr[0] + ' feels' : 'The feeling', x.inner],
      ['What we see', fill(x.act, p)],
      ['Camera', x.camera],
      ['Light', x.light || at.light],
      ['Sound', cap(BED) + (x.sfx ? ', with ' + fill(x.sfx, p) : '') + '. No music.'],
      ['Keep the same', x.keep]
    ];
    const pr = flowPrompt(x, p);
    const settings = 'Frames to Video  ·  16:9  ·  ' + LEN + ' seconds  ·  ' + (x.mode === 'loop' ? 'Loop: ' + first + ' as the first and the last frame' : 'Plays once: ' + first + ' as the first frame, no last frame') + (missing ? ' (picture still to come)' : '') + '  ·  Save as ' + clipName(key) + '.mp4';
    const sd = { key, no: opts.no, title, sub, image, notes, replies: opts.replies, silent: opts.silent, person: p, mode: x.mode, first, missing, clip: clipName(key) + '.mp4',
      flow: { settings, prompt: pr } };
    if (opts.say) {
      sd.lines = { en: '"' + opts.say.en + '"', tl: '"' + opts.say.tl + '"', voice: 'Voice line ' + opts.voiceId + ': about ' + fmt(secsEn(opts.say.en)) + ' in English, ' + fmt(secsTl(opts.say.tl)) + ' in Taglish' };
      sd.delivery = { en: x.en, tl: x.tl };
      const sayTl = fx(x, 'say') || opts.say.tl;
      sd.flow.takes = speakingTakes(x, p, sayTl);
      sd.flow.tlSecs = secsTl(sayTl);
      if (sayTl !== opts.say.tl) sd.flow.gameLine = opts.say.tl;
    }
    scenes.push(sd);
    return sd;
  };
  const replyRuns = (items) => {
    const r = [run('REPLIES    ', { bold: true, size: 14, color: SOFT, characterSpacing: 20 })];
    items.forEach((it, i) => {
      if (i) r.push(run('     ', { size: 16 }));
      r.push(run(it.tag + ' ', { bold: true, size: 16, color: it.tone === 'good' ? GREEN : it.tone === 'bad' ? CORAL : GOLD }));
      r.push(run(it.text, { size: 16, color: INK }));
    });
    return r;
  };
  const whenRuns = (a, b) => [run('WHEN IT PLAYS    ', { bold: true, size: 14, color: SOFT, characterSpacing: 20 }), run(a, { size: 16, color: INK }), run('     THEN    ', { bold: true, size: 14, color: SOFT, characterSpacing: 20 }), run(b, { size: 16, color: INK })];

  const seq = [];
  const screenPanel = async (list, shot, title, sub, notes) => { const pn = add({ title, sub, notes, ratio: 600 / 960 }); pn.image = frameFile(pn.no); await screenFrame(pn.image, screens[shot], pn.no); list.push(pn); return pn; };

  /* sequence 1: opening and brief (screens) */
  const s1 = [];
  await screenPanel(s1, 'home', 'Home', 'Screen: home', [['What happens', 'The player sees the selected scenario over its photo and taps Start training, or reads the brief first.']]);
  await screenPanel(s1, 'brief1', 'What happened', 'Screen: incident brief, card 1 of 4', [['Words', sc.briefing.situation], ['What happens', 'The player reads the facts, then taps Next.']]);
  await screenPanel(s1, 'brief2', 'Your role', 'Screen: incident brief, card 2 of 4', [['What happens', 'Shows the role picked in Responder settings, where the player was, and how they will introduce themself.']]);
  await screenPanel(s1, 'brief3', 'Who you noticed', 'Screen: incident brief, card 3 of 4', [['Words', sc.briefing.noticed], ['What happens', cap(num(g.people.length)) + ' first-look pictures, names hidden until the player makes a call.']]);
  await screenPanel(s1, 'brief4', 'Your task', 'Screen: incident brief, card 4 of 4', [['What happens', 'Look, Listen, Link, and how the player will be assessed. Then the player goes to Look.']]);
  seq.push({ title: 'Sequence 1 · Opening and the incident brief', text: 'The player starts at home and reads the four-card brief. These are game screens, so they need no clip.', grid: s1 });

  /* sequence 2: Look, with the wide establishing clip */
  const lookPn = add({});
  lookPn.image = frameFile(lookPn.no);
  await beatFrame(lookPn.image, sc.look, 50, 50, null, lookPn.no, null, 1);
  const lookScene = sceneData('look', null, 'Look: the ' + sc.spot, 'Look screen  ·  the whole ' + sc.place + '  ·  optional clip behind the Look screen', lookPn.image, sc.look,
    { no: lookPn.no, silent: 'The player scans the ' + sc.spot + ' and taps a person to look closer.',
      replies: whenRuns('As the Look screen opens, behind the ' + num(g.people.length) + ' markers.', 'The player looks closer at each person (panels ' + (lookPn.no + 1) + ' to ' + (lookPn.no + g.people.length) + '), makes a call and walks over.') });
  const s2 = [];
  for (const pg of g.people) {
    const p = pg.p;
    await screenPanel(s2, 'look-' + p.id, 'Look closer: ' + p.name, 'Screen: Look, ' + p.tag.toLowerCase(), [['See', p.cues.join(' ')], ['Best call', S.triage[p.triage]]]);
  }
  const talkPanel = add({ title: 'How a beat looks on screen', sub: 'Screen: Listen', ratio: 600 / 960, notes: [['What happens', 'The scene clip plays at the top and the conversation runs below it. The player picks a reply; the coach note follows.'], ['Camera', 'The game leans in on the face while the person speaks and eases back while the player decides.']] });
  talkPanel.image = frameFile(talkPanel.no);
  await screenFrame(talkPanel.image, screens.talk, talkPanel.no);
  s2.push(talkPanel);
  seq.push({ title: 'Sequence 2 · Look', text: 'The player scans the court, looks closer at each person and makes a call before walking over. People can be chosen in any order.', scenes: [lookScene], grid: s2 });

  /* sequences 3 to 6: the conversations, one page per scene */
  const shotOf = (p, key, loc) => { const k = typeof key === 'object' ? key[loc] || Object.values(key)[0] : key; return p.shots[k]; };
  for (const pg of g.people) {
    const p = pg.p;
    if (!pg.beats.length) {
      /* look and link only: one scene, the moment the player reaches them */
      const sh = p.shots.main || Object.values(p.shots)[0], face = p.faces[0];
      const pn = add({});
      pn.image = frameFile(pn.no);
      await beatFrame(pn.image, sh.img, sh.fx, sh.fy, 'p-' + p.id + '-' + face, pn.no, face, 1, p);
      const one = sceneData(p.id + '.approach', p, 'Up close: ' + p.name, p.name + '  ·  look and link, no conversation  ·  mood: ' + face + '  ·  ' + (sh.place || p.place), pn.image, sh.img,
        { no: pn.no, silent: 'On screen, the game says: "' + p.approach + '"',
          replies: whenRuns('After the player makes a call on ' + p.short + ' in Look and walks over.', (p.link.ideal === 'none' ? 'A short check-in' : 'Link (best: ' + st(p.link.ideal).toLowerCase() + ')') + ', then the debrief.') });
      seq.push({ title: 'Sequence ' + (seq.length + 1) + ' · ' + p.name, person: pg, lookOnly: true, scenes: [one],
        text: p.name + ', ' + lc(p.role) + '. Best call: ' + S.triage[p.triage].toLowerCase() + '. There is no conversation: the player looks, makes a call, reads what happens up close, then ' + (p.link.ideal === 'none' ? 'checks in and moves on.' : 'links ' + p.pr[1] + ' to help.') });
      continue;
    }
    const order = pg.beats.map((b) => b.beat.node);
    const endKey = Object.keys(p.nodes).find((k) => p.nodes[k].end);
    const loc = {}; order.forEach((k) => { loc[k] = p.loc; });
    order.forEach((k) => p.nodes[k].choices.forEach((c) => { if (c.good && c.setLoc) loc[c.next] = c.setLoc; }));
    const panelOf = {};
    const beatPanels = [];
    for (const k of order) { const pn = add({}); panelOf[k] = pn.no; beatPanels.push([k, pn]); }
    const endPanels = endKey ? p.nodes[endKey].variants.map((v, vi) => [vi, v, add({})]) : [];
    const walkOn = maps.walkFrom(p);
    const walkPanel = walkOn.length ? add({}) : null;
    const list = [];
    const moods = [];
    const mood = (m) => { if (m && !moods.includes(m)) moods.push(m); };
    let pathSecs = 0;
    for (const [k, pn] of beatPanels) {
      const nd = p.nodes[k], sh = shotOf(p, nd.shot, loc[k]);
      mood(nd.face);
      const letters = {}; pg.beats.find((b) => b.beat.node === k).choices.forEach((c) => { letters[c.choice] = c.letter; });
      const items = nd.choices.map((c) => {
        const to = c.next;
        const target = p.nodes[to].end ? endPanels.map(([, , ep]) => ep.no).join(' or ') : to === k ? 'this scene again' : String(panelOf[to]);
        return { tone: c.good ? 'good' : 'bad', tag: letters[c.id] + (c.good ? ' ✓' : ' ✗'), text: c.label + ': ' + target };
      });
      if (walkOn.includes(k) && walkPanel) items.push({ tone: 'bad', tag: '!', text: 'If distress hits the top: ' + walkPanel.no });
      pn.image = frameFile(pn.no);
      await beatFrame(pn.image, sh.img, sh.fx, sh.fy, 'p-' + p.id + '-' + nd.face, pn.no, nd.face, 1, p);
      if (nd.choices.some((c) => c.good)) pathSecs += secsEn(nd.say.en);
      const where = sh.place || p.place;
      list.push(sceneData(p.id + '.' + k, p, nd.title || k,
        p.name + '  ·  beat ' + k + '  ·  mood: ' + nd.face + '  ·  ' + where + (k === p.start ? '  ·  first beat' : '') + (p.late && p.late.node === k ? '  ·  also the first beat if the player arrives late' : ''),
        pn.image, sh.img, { no: pn.no, say: nd.say, voiceId: p.id + '.' + k, replies: replyRuns(items) }));
    }
    for (const [vi, v, pn] of endPanels) {
      const sh = p.shots[v.shot];
      mood(v.face);
      pn.image = frameFile(pn.no);
      await beatFrame(pn.image, sh.img, sh.fx, sh.fy, 'p-' + p.id + '-' + v.face, pn.no, v.face, 1, p);
      if (vi === 0) pathSecs += secsEn(v.say.en);
      const nv = endPanels.length, ver = nv > 1 ? ', version ' + (vi + 1) : '';
      const when = nv === 1 ? 'Every time the talk reaches its close.' : v.maxD != null ? 'Distress is ' + v.maxD + ' or less at the end.' : v.minT != null ? 'Trust is ' + v.minT + ' or more at the end.' : 'The first version does not fit.';
      list.push(sceneData(p.id + '.' + endKey + '.' + (vi + 1), p, (p.nodes[endKey].title || 'Closing') + ver,
        p.name + '  ·  closing beat ' + endKey + ver + '  ·  mood: ' + v.face + '  ·  ' + (sh.place || p.place),
        pn.image, sh.img, { no: pn.no, say: v.say, voiceId: p.id + '.' + endKey + '.' + (vi + 1), replies: whenRuns(when, 'Link (best: ' + st(p.link.ideal).toLowerCase() + '), then the debrief.') }));
    }
    if (walkPanel) {
      const sh = shotOf(p, p.esc.shot, p.loc);
      walkPanel.image = frameFile(walkPanel.no);
      await beatFrame(walkPanel.image, sh.img, sh.fx, sh.fy, 'p-' + p.id + '-' + p.esc.face, walkPanel.no, p.esc.face, 1, p);
      list.push(sceneData(p.id + '.walk', p, 'Walk-away: ' + p.esc.title, p.name + '  ·  ends the talk early  ·  mood: ' + p.esc.face + '  ·  ' + (sh.place || p.place),
        walkPanel.image, sh.img, { no: walkPanel.no, silent: 'On screen, the game says: "' + p.esc.text + '"',
          replies: whenRuns('Distress reaches the top at scene ' + walkOn.map((k) => panelOf[k]).join(' or ') + '.', 'No link. The player can try the conversation again.') }));
    }
    const mapFile = path.join(tmp, 'map-' + p.id + '.png');
    maps.render(maps.personDot(pg, S), mapFile, 150);
    const stripFile = path.join(tmp, 'moods-' + p.id + '.png');
    await faceStrip(stripFile, p, moods);
    seq.push({ title: 'Sequence ' + (seq.length + 1) + ' · ' + p.name, person: pg, map: mapFile, strip: stripFile, moodCount: moods.length, pathSecs, scenes: list,
      text: p.name + ', ' + lc(p.role) + '. Best call: ' + S.triage[p.triage].toLowerCase() + '. Starts at distress ' + p.stats.d + ' and trust ' + p.stats.t + '. On the helpful path, ' + p.pr[2] + ' lines run about ' + Math.round(pathSecs) + ' seconds in English.' });
  }

  /* closing sequence (screens) */
  const s7 = [];
  const f0 = FIRST_TALK;
  await screenPanel(s7, 'link', 'Link', 'Screen: Link, ' + f0.short, [['What happens', 'After the closing beat, the player picks where to connect the person: first aid, the info desk, the quiet corner, the counselor, or no referral.']]);
  await screenPanel(s7, 'debrief', 'Debrief', 'Screen: debrief, ' + f0.short, [['What happens', 'What helped, what made it harder, how distress and trust moved, and whether the link fit.'], ['Then', 'Back to the court for the next person.']]);
  await screenPanel(s7, 'report', 'Scene report', 'Screen: scene report, after all ' + num(g.people.length) + ' people', [['Headline', '"' + sc.calm + '" when 3 or 4 people end settled and linked; "' + (sc.some || 'Some people are steadier.') + '" for 1 or 2; "' + sc.needs + '" for none.'], ['Also', 'Medals, what the scenario teaches, suggested lessons and a report to copy.']]);
  seq.push({ title: 'Sequence ' + (seq.length + 1) + ' · Link, debrief and the scene report', text: 'Each conversation ends with Link and a debrief. After all ' + num(g.people.length) + ' people, the scene report closes the scenario with one of three headlines. These are game screens, so they need no clip.', grid: s7 });

  /* ---------- the frames pack ---------- */
  const packDir = path.join(tmp, 'frames');
  fs.mkdirSync(packDir);
  const ready = [...used].filter(has);
  for (const pic of ready) {
    const src = path.join(root, 'img', pic + '.webp');
    if (pic === sc.look) {
      const m = await sharp(src).metadata();
      const h = Math.min(m.height, Math.round(m.width * 9 / 16));
      await sharp(src).extract({ left: 0, top: Math.round((m.height - h) / 2), width: m.width, height: h }).jpeg({ quality: 92 }).toFile(path.join(packDir, pic + '-16x9.jpg'));
    } else await sharp(src).jpeg({ quality: 92 }).toFile(path.join(packDir, pic + '.jpg'));
  }
  const packFile = 'SayKventures-FM-Flow-Frames-' + (NAMES[scen] || scen) + '.zip';
  const packPath = path.join(root, 'script', packFile);
  fs.mkdirSync(path.join(root, 'script'), { recursive: true });
  if (fs.existsSync(packPath)) fs.rmSync(packPath);
  const packName = ready.length ? packFile : null;
  if (packName) execFileSync('zip', ['-jqX', packPath].concat(fs.readdirSync(packDir).sort().map((f) => path.join(packDir, f))));
  const toMake = Object.keys(firstUse);

  /* ---------- the document ---------- */
  const kids = [];
  const date = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  const sceneCount = scenes.length;
  kids.push(new Paragraph({ heading: HeadingLevel.TITLE, children: [run("SayKventures FM · Director's Storyboard")] }));
  kids.push(new Paragraph({ spacing: { after: 200 }, children: [run('Scenario ' + cat.no + ' · ' + sc.title, { size: 30, bold: true, color: CORAL })] }));
  const multi = TALKERS.some((pg) => pg.endings.length > 1), hasWalk = scenes.some((x) => /\.walk$/.test(x.key));
  const closing = multi ? 'closing version' : 'closing beat';
  [
    'This is the shooting script for the ' + (NAMES[scen] || scen).toLowerCase() + ' scenario. Read it the way a director would: each scene page says where we are, what moves in the background, what the person feels and how it shows, how to frame and light it, and what we hear. Then it gives a prompt you can paste straight into Google Flow.' + (D.flow ? " The prompts say each moment in calm, non-graphic words so that Flow's safety check lets them through (see If Flow blocks a prompt); the director's notes keep the full story." : ''),
    'Every spoken line appears in English and in Taglish, with notes on how to say each one. The words come from the game, the same ones in the Word script. To change a line, edit the script and send it back; this storyboard is rebuilt from it.',
    sceneCount + ' scenes need a clip: the wide shot of the ' + sc.place + ', every beat' + (hasWalk ? ', ' + closing + ' and walk-away' : ' and ' + closing) + ' of the ' + num(TALKERS.length) + ' conversations' +
      (ONLY_LOOK.length ? ', and the moment the player reaches each of the ' + num(ONLY_LOOK.length) + ' people who are only looked at and linked' : '') + '. The game screens around them appear as small panels. Panel numbers run through the whole scenario.'
  ].concat(toMake.length ? ['The pictures for this scenario are not made yet, so labelled placeholders stand in for them. Pictures to make first lists each one with an image prompt, and every Flow prompt here is ready for when the pictures arrive.'] : [])
    .forEach((t) => kids.push(intro(t)));
  kids.push(new Paragraph({ spacing: { before: 120, after: 80 }, children: [run('What each scene page shows', { bold: true, size: 21, color: DEEP })] }));
  [
    ['The picture', 'the first frame of the clip, with the face and mood the game shows beside the line' + (toMake.length ? ', or a labelled placeholder until the picture is made.' : '.')],
    ['The line', 'what the person says in English and in Taglish, its voice line ID, and how to say it.'],
    ["Director's notes", 'setting, what moves in the background, what the person feels, what we see, camera, light, sound, and what must stay the same.'],
    ['Replies', 'where each reply leads: green for helpful, coral for unhelpful. For closing beats, walk-aways and look-and-link moments: when the scene plays and what comes next.'],
    ['Google Flow', 'the settings, the file name to save as, the prompt to paste, and an optional speaking take.']
  ].forEach(([a, b]) => kids.push(bullet(a, b)));
  kids.push(new Paragraph({ spacing: { before: 160, after: 60 }, children: [run(sceneCount + ' scenes and ' + (panels.length - sceneCount) + ' screen panels in ' + seq.length + ' sequences. Pictures and lines from the game, version ' + g.version + ', made ' + date + '.', { size: 17, color: SOFT })] }));
  kids.push(new Paragraph({ spacing: { after: 60 }, children: [run('Conceptualized and developed with AI assistance by Edward Andrew A. Dionido, Science Research Specialist II, UP Resilience Institute (UPRI). Prototype, subject for code and content validation. SayKventures is a working name; a name check is still pending. ' + (toMake.length ? 'The pictures, once made, will be AI-generated, and every character is fictional.' : 'The pictures are AI-generated and every character is fictional.'), { size: 17, color: SOFT })] }));

  /* how to shoot */
  kids.push(heading('How to make the clips in Google Flow'));
  kids.push(intro('Every scene page has its own prompt. One clip per scene gives each moment its own acting' + (scen === 'quake' ? ', so these prompts replace the shared clips in SHOTLIST.md' : '') + '. Start with two or three scenes to test the look, then do the rest.'));
  const loopTail = ' For a Loop scene, add the same picture as the last frame too, so the clip can repeat while the player reads. For a Plays once scene, leave the last frame empty; the game holds the final frame.';
  const step3 = !packName ? 'The pictures for this scenario are still to come, so each scene page shows a labelled placeholder. Make each picture first (Pictures to make first has an image prompt for each), save it under the file name shown, then upload it as the first frame.' + loopTail
    : 'Upload the scene picture from the frames pack (' + packName + ') as the first frame' + (toMake.length ? '; make the pictures still to come first (see Pictures to make first)' : '') + '.' + loopTail;
  [
    'Open Google Flow in a browser on a computer. Frames to Video is not in the phone app.',
    'Choose Frames to Video, then set 16:9 and ' + LEN + ' seconds.',
    step3,
    'Copy the prompt from the gray box. It is one paragraph, so it pastes cleanly. Generate two to four takes.',
    'Pick the take that best matches the notes on the page, using the checks below.',
    'Download it as MP4 and rename it to the file name on the scene page, for example ' + scenes[1].clip + '. Put the clips in one Google Drive folder and send me the link; I will connect each one to its scene in the game.'
  ].forEach((t, i) => kids.push(step(i + 1, t)));
  kids.push(new Paragraph({ spacing: { before: 140, after: 60 }, children: [run('Check each take', { bold: true, size: 21, color: DEEP })] }));
  [
    'Same face, hair, clothes and props as the picture, on the same side' + (D.check ? ' (' + D.check + ')' : '') + '.',
    'Hands look natural, and nothing in the background warps or melts.',
    'Background people move gently, as in the notes, and nobody runs.',
    'A loop ends where it started, with no jump when it repeats.',
    'Mouths stay closed in silent takes, and there are no captions, logos or text on screen.',
    'Nothing graphic: no open wounds, and no readable names on phones.'
  ].forEach((t) => kids.push(bullet(t)));
  kids.push(new Paragraph({ spacing: { before: 140, after: 60 }, children: [run('Silent clips first, speaking takes as tests', { bold: true, size: 21, color: DEEP })] }));
  kids.push(intro('The game is set up to play a silent clip behind each line, with the voice added separately, so one clip serves both English and Taglish. Each scene also offers an optional speaking take: swap the last sentence of the prompt for the one given, and Flow will try to say the Taglish line with lip sync. Lip sync tends to drift after six or seven seconds of one person talking, so longer lines are split into shorter takes. Treat speaking takes as tests of how Flow handles Taglish.'));
  if (D.flow) {
    kids.push(new Paragraph({ spacing: { before: 140, after: 60 }, keepNext: true, children: [run('If Flow blocks a prompt', { bold: true, size: 21, color: DEEP })] }));
    kids.push(intro(BLOCK_INTRO));
    BLOCK_TIPS.forEach((t) => kids.push(bullet(t)));
  }

  /* the visual bible */
  kids.push(heading('The visual bible'));
  kids.push(intro('Set these once and keep them the same in every clip. Each scene prompt already carries the parts it needs, so this is for checking takes and for anyone who joins the work later.'));
  kids.push(heading2('The world'));
  kids.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [2300, W - 2300], layout: TableLayoutType.FIXED,
    rows: D.world.map(([a, b]) => new TableRow({ cantSplit: true, children: [
      cell([P([run(a, { bold: true, size: 18, color: DEEP })])], 2300, { shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'EEF3F4' } }),
      cell([P([run(b, { size: 18 })], { spacing: { after: 0, line: 252, lineRule: AUTO } })], W - 2300)] })) }));
  kids.push(heading2('The people', true));
  const peopleRows = [];
  for (const pg of g.people) {
    const p = pg.p, c = D.people[p.id];
    if (!c) continue;
    const ff = path.join(tmp, 'face-' + p.id + '.jpg');
    await thumb(ff, c.face, 300, 1);
    peopleRows.push(new TableRow({ cantSplit: true, children: [
      cell([new Paragraph({ alignment: AlignmentType.CENTER, children: [imageRun(ff, 118, 1)] })], 1900),
      cell([P([run(c.name, { bold: true, size: 20, color: DEEP })], { spacing: { after: 10 } }), P([run(c.role, { size: 16, color: SOFT })], { spacing: { after: 60 } }),
        noteRow('Looks', c.look, 1000, 16), noteRow('Wears', c.wear, 1000, 16), noteRow('Carries', c.props, 1000, 16)], 5900),
      cell([noteRow('Voice', c.voice, 1150, 16), noteRow('Acting key', c.key, 1150, 16), noteRow('Keep', c.keep, 1150, 16)], W - 1900 - 5900)] }));
  }
  kids.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [1900, 5900, W - 7800], layout: TableLayoutType.FIXED, rows: peopleRows }));
  kids.push(new Paragraph({ spacing: { before: 140, after: 60 }, keepNext: true, children: [run('Also on screen', { bold: true, size: 20, color: DEEP })] }));
  D.extras.forEach(([a, b]) => kids.push(bullet(a, b)));
  kids.push(heading2('The places', true));
  const placeRows = [];
  for (const [id, pl] of Object.entries(D.places)) {
    const tf = path.join(tmp, 'place-' + id + '.jpg');
    await thumb(tf, pl.pic, 480, 9 / 16);
    placeRows.push(new TableRow({ cantSplit: true, children: [
      cell([new Paragraph({ children: [imageRun(tf, 210, 9 / 16)] })], 3500),
      cell([P([run(pl.name, { bold: true, size: 19, color: DEEP })], { spacing: { after: 40 } }), P([run(pl.desc, { size: 17 })], { spacing: { after: 50, line: 245, lineRule: AUTO } }), noteRow('Light', pl.light, 700, 16)], W - 3500)] }));
  }
  kids.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [3500, W - 3500], layout: TableLayoutType.FIXED, rows: placeRows }));
  kids.push(new Paragraph({ spacing: { before: 140, after: 60 }, keepNext: true, children: [run('Props and set dressing', { bold: true, size: 20, color: DEEP })] }));
  kids.push(intro(D.props));

  /* pictures to make first */
  if (toMake.length) {
    kids.push(heading('Pictures to make first'));
    kids.push(intro('Flow starts each clip from a picture, and these ' + num(toMake.length) + ' are not made yet. Make each one with its image prompt, check it against the visual bible, and save it under the file name shown. Send them to me and I will add them to the game; the placeholders in this storyboard show where each one goes.'));
    const moodOf = (pic) => { const m = String(DESC[pic] || '').match(/,\s*([a-z][a-z ]*)\.\s*Setting:/); return m ? m[1] : ''; };
    const stillPrompt = (pic) => {
      if (pic === sc.look) {
        const L0 = D.scenes.look;
        return fx(L0, 'body') + ' ' + fx(L0, 'act') + ' Everyone is small in the frame, at their own spot, and easy to find. ' + STYLE + ' Still photograph, 4:3, about 1200 by 896, camera at standing eye level. No text, no watermark.';
      }
      const u = firstUse[pic], p = u.p, c = D.people[p.id], mood = moodOf(pic);
      return (c.prompt + ' ' + fill(D.places[u.x.at].prompt, p) + (mood ? ' ' + cap(p.pr[0]) + ' looks ' + mood + '.' : '') + ' In this moment: ' + fill(fx(u.x, 'act'), p) + ' ' + STYLE +
        ' Still photograph, 16:9, camera at eye level, the person in the middle third of the frame. No text, no watermark.').replace(/the lens/g, 'the camera');
    };
    const ids = g.people.map((pg) => pg.p.id);
    const faces = Object.keys(DESC).filter((k) => ids.some((id) => k.startsWith('p-' + id + '-')) && !has(k)).length;
    const seen = Object.keys(DESC).filter((k) => ids.some((id) => k === 'seen-' + id) && !has(k)).length;
    if (faces || seen) kids.push(new Paragraph({ spacing: { before: 0, after: 120, line: 252, lineRule: AUTO }, children: [run('The game also needs ' + (faces ? num(faces) + ' close-up faces' : '') + (faces && seen ? ' and ' : '') + (seen ? num(seen) + ' first-look pictures' : '') + ' for this scenario, which Flow does not use. IMAGES.md lists them; make them in the same session as the scene pictures so the faces match.', { size: 17, color: SOFT })] }));
    const makeRows = [];
    for (const pic of toMake.sort((a, b) => firstUse[a].no - firstUse[b].no)) {
      const ratio = pic === sc.look ? 0.75 : 9 / 16;
      const tf = path.join(tmp, 'make-' + pic + '.jpg');
      await thumb(tf, pic, 480, ratio);
      const uses = [...new Set(firstUse[pic].uses)];
      makeRows.push(new TableRow({ cantSplit: true, children: [
        cell([new Paragraph({ children: [imageRun(tf, 200, ratio)] })], 3300),
        cell([P([run(pic + '.jpg', { bold: true, size: 19, color: DEEP, font: MONO }), run('    used in scene' + (uses.length > 1 ? 's ' : ' ') + uses.join(', '), { size: 15, color: SOFT })], { spacing: { after: 40 } }),
          noteRow('What it shows', shows(pic) || '', 1500, 16),
          P([run('IMAGE PROMPT', { bold: true, size: 14, color: SOFT, characterSpacing: 20 })], { spacing: { before: 40, after: 20 } }),
          P([run(stillPrompt(pic), { font: MONO, size: 15 })], { spacing: { after: 0, line: 228, lineRule: AUTO } })], W - 3300)] }));
    }
    kids.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [3300, W - 3300], layout: TableLayoutType.FIXED, rows: makeRows }));
  }

  /* the shot list */
  kids.push(heading('Shot list'));
  kids.push(intro('Every clip in the order of the story. Tick each one when its take is downloaded and renamed.'));
  const SL = [700, 800, 3300, 1400, 3300, 1200, 2500, 1200];
  const hd = ['Done', 'Scene', 'Title', 'Who', 'Save as', 'Type', 'First frame', 'Speaking takes'];
  const slRows = [new TableRow({ tableHeader: true, children: hd.map((h, i) => cell([P([run(h, { bold: true, size: 15, color: 'FFFFFF' })], { spacing: { after: 0 } })], SL[i], { shading: { type: ShadingType.CLEAR, color: 'auto', fill: DEEP }, margins: { top: 50, bottom: 50, left: 90, right: 90 } })) })];
  scenes.forEach((x, ri) => {
    const vals = ['☐', String(x.no), x.title, x.person ? x.person.short : 'Everyone', x.clip, x.mode === 'loop' ? 'Loop' : 'Plays once', x.first, x.flow.takes ? String(x.flow.takes.length) : 'none'];
    slRows.push(new TableRow({ cantSplit: true, children: vals.map((v, i) => cell([P([run(v, { size: i === 0 ? 20 : 15, font: i === 4 || i === 6 ? MONO : FONT })], { spacing: { after: 0 } })], SL[i], { margins: { top: 40, bottom: 40, left: 90, right: 90 }, shading: ri % 2 ? { type: ShadingType.CLEAR, color: 'auto', fill: 'F4F6F7' } : undefined })) }));
  });
  kids.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: SL, layout: TableLayoutType.FIXED, rows: slRows }));

  /* the sequences */
  for (const s of seq) {
    kids.push(heading(s.title));
    if (s.map) {
      const c = D.people[s.person.p.id] || {};
      const mb = fs.readFileSync(s.map), mr = mb.readUInt32BE(20) / mb.readUInt32BE(16);
      const mw = Math.round(Math.min(470, 600 / mr));
      const rightKids = [intro(s.text),
        noteRow('Arc', c.arc || '', 1100, 18), noteRow('Feeling', c.feel || '', 1100, 18),
        new Paragraph({ spacing: { before: 120, after: 50 }, children: [run('Moods in this sequence', { bold: true, size: 18, color: DEEP })] }),
        new Paragraph({ spacing: { after: 60 }, children: [imageRun(s.strip, Math.min(430, s.moodCount * 105))] }),
        new Paragraph({ spacing: { before: 120, after: 50 }, children: [run('Scenes in this sequence', { bold: true, size: 18, color: DEEP })] })]
        .concat(s.scenes.map((x) => noteRow(String(x.no), x.title + '  ·  ' + (x.mode === 'loop' ? 'loop' : 'plays once') + '  ·  ' + x.clip, 600, 17)))
        .concat([new Paragraph({ spacing: { before: 120, after: 0, line: 252, lineRule: AUTO }, children: [run('The map shows the same beats. Follow the arrows to see where each reply goes' + (s.scenes.some((x) => /\.walk$/.test(x.key)) ? '; the dashed line is the walk-away.' : '.'), { size: 17, color: SOFT })] })]);
      kids.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [7300, W - 7300], layout: TableLayoutType.FIXED, rows: [new TableRow({ cantSplit: true, children: [
        new TableCell({ width: { size: 7300, type: WidthType.DXA }, borders: noBorders, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [imageRun(s.map, mw)] })] }),
        new TableCell({ width: { size: W - 7300, type: WidthType.DXA }, borders: noBorders, margins: { left: 300 }, verticalAlign: VerticalAlign.TOP, children: rightKids })
      ] })] }));
    } else {
      kids.push(intro(s.text));
      if (s.lookOnly) { const c = D.people[s.person.p.id] || {}; kids.push(noteRow('Arc', c.arc || '', 1100, 18)); kids.push(noteRow('Feeling', c.feel || '', 1100, 18)); }
    }
    /* a sequence without a map page starts its first scene on the same page */
    (s.scenes || []).forEach((x, i) => kids.push(...scenePage(x, !s.map && i === 0)));
    if (s.grid) {
      if (s.scenes && s.scenes.length) kids.push(new Paragraph({ pageBreakBefore: true, spacing: { after: 100 }, children: [run('Screens in this sequence', { bold: true, size: 22, color: DEEP })] }));
      kids.push(grid(s.grid));
    }
  }

  const doc = new Document({
    creator: 'Edward Andrew A. Dionido', title: "SayKventures FM Director's Storyboard: " + sc.title,
    numbering: { config: [{ reference: 'dots', levels: [{ level: 0, format: LevelFormat.BULLET, text: '\u2022', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 560, hanging: 280 } } } }] }] },
    styles: { default: {
      document: { run: { font: FONT, size: 18, color: INK }, paragraph: { spacing: { after: 60, line: 252, lineRule: AUTO } } },
      title: { run: { font: FONT, size: 48, bold: true, color: DEEP }, paragraph: { spacing: { before: 400, after: 120 }, keepNext: true } },
      heading1: { run: { font: FONT, size: 30, bold: true, color: DEEP }, paragraph: { spacing: { before: 0, after: 160 }, keepNext: true } },
      heading2: { run: { font: FONT, size: 24, bold: true, color: DEEP }, paragraph: { spacing: { before: 120, after: 80 }, keepNext: true } }
    } },
    sections: [{
      properties: { page: { size: { width: 12240, height: 15840, orientation: PageOrientation.LANDSCAPE }, margin: { top: 720, bottom: 760, left: 720, right: 720, footer: 340 } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ font: FONT, size: 15, color: '7A848A', children: ["SayKventures FM · Director's Storyboard · " + sc.title + ' · page ', PageNumber.CURRENT] })] })] }) },
      children: kids
    }]
  });
  const name = 'SayKventures-FM-Storyboard-' + (NAMES[scen] || scen) + '.docx';
  fs.writeFileSync(path.join(root, 'script', name), await Packer.toBuffer(doc));
  /* Word can refuse a file with folder entries when it is opened through cloud co-editing, so drop them */
  try { execFileSync('zip', ['-dq', path.join(root, 'script', name), '*/'], { stdio: 'ignore' }); } catch (e) { /* zip not installed, or nothing to drop */ }
  /* the same prompts as plain text, for copying into Flow */
  const md = ['# SayKventures FM · Google Flow prompts · ' + sc.title, '',
    'Scenario ' + cat.no + ', ' + (NAMES[scen] || scen).toLowerCase() + '. Pictures and lines from the game, version ' + g.version + ', made ' + date + '. Copy each gray block into Google Flow: Frames to Video, 16:9, ' + LEN + ' seconds. The storyboard has the director\'s notes and the first frame for every scene.', ''];
  if (D.flow) { md.push('## If Flow blocks a prompt', '', BLOCK_INTRO, ''); BLOCK_TIPS.forEach((t) => md.push('- ' + t)); md.push(''); }
  scenes.forEach((x) => {
    md.push('## Scene ' + x.no + ' · ' + x.title, '', x.flow.settings, '', '```text', x.flow.prompt, '```', '');
    if (x.flow.takes && x.flow.takes.length) {
      md.push(x.flow.takes.length > 1 ? 'Speaking takes (optional). Swap the last sentence of the prompt for one of these:' : 'Speaking take (optional). Swap the last sentence of the prompt for this one:', '');
      x.flow.takes.forEach((t) => md.push('```text', t, '```', ''));
      if (x.flow.gameLine) md.push('Flow-safe wording. If you keep this take, tell me and I will change the game\'s line to match. The game now says: "' + x.flow.gameLine + '"', '');
    }
  });
  md.push('Conceptualized and developed with AI assistance by Edward Andrew A. Dionido, Science Research Specialist II, UP Resilience Institute (UPRI). Prototype, subject for code and content validation. SayKventures is a working name. Everyone in these scenes is fictional.', '');
  const mdName = 'SayKventures-FM-Flow-Prompts-' + (NAMES[scen] || scen) + '.md';
  fs.writeFileSync(path.join(root, 'script', mdName), md.join('\n'));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('Wrote script/' + mdName + ' and script/' + name + ' (' + sceneCount + ' scenes, ' + panels.length + ' panels, ' + seq.length + ' sequences)' + (packName ? ' and script/' + packName + ' (' + ready.length + ' pictures)' : '') + (toMake.length ? '; ' + toMake.length + ' pictures still to come' : ''));
}
main().catch((e) => { console.error(e); process.exit(1); });
