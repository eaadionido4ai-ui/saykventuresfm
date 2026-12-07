/* SayKventures FM engine: Look, Listen, Link, Debrief with living-still motion.
   Reads window.SKV from story.js. Vanilla JS, no build step, no network calls. */
{
  'use strict';
  const S = window.SKV;
  const LSN = window.SKV_LESSONS || { lessons: [], guide: null };
  const TEST = !!window.SKV_TEST;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const IMG = (n) => 'img/' + n + '.webp';
  const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
  const P = (id) => S.people.find((p) => p.id === id);
  const later = (fn, ms) => setTimeout(fn, TEST ? 0 : ms);
  const sv = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const ICON = {
    eye: sv('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    water: sv('<path d="M6 4h12l-1.5 15a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2zM7 9h10"/>'),
    quiet_spot: sv('<path d="M7 3v9h10M7 12v9M17 12v9M7 16h10"/>'),
    breathing: sv('<path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>'),
    grounding: sv('<path d="M12 21c-4-3-7-6.5-7-10a7 7 0 0 1 14 0c0 3.5-3 7-7 10z"/><circle cx="12" cy="11" r="2.5"/>'),
    silence: sv('<path d="M4 10v4h4l5 4V6L8 10zM17 9l4 6M21 9l-4 6"/>'),
    x: sv('<path d="M6 6l12 12M18 6L6 18"/>')
  };

  /* settings, kept only in this browser */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('skvfm.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('skvfm.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const cfg = { role: store.get('role', 'guard'), lang: store.get('lang', 'en'), meters: store.get('meters', true), motion: store.get('motion', !reduced) };
  const roleOf = () => S.roles.find((r) => r.id === cfg.role) || S.roles[0];
  const lessonsDone = new Set(store.get('lessons', []));
  const saveLessons = () => store.set('lessons', Array.from(lessonsDone));
  const L = (v) => {
    if (v == null) return '';
    const s = typeof v === 'string' ? v : (v[cfg.lang] || v.en || '');
    const intro = roleOf().intro;
    return s.replace('{ROLE_INTRO}', intro[cfg.lang] || intro.en);
  };
  const fill = (s, p) => {
    const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
    const [he, him, his] = p.pr;
    return s.replace(/\{Name\}/g, p.short).replace(/\{He\}/g, cap(he)).replace(/\{His\}/g, cap(his))
      .replace(/\{he\}/g, he).replace(/\{him\}/g, him).replace(/\{his\}/g, his);
  };
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sign = (n) => (n > 0 ? 'up ' + n : n < 0 ? 'down ' + Math.abs(n) : 'no change');
  const narrow = () => window.innerWidth < 900;
  const toTop = () => { try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) { /* jsdom */ } };
  const reveal = (el) => { if (el && narrow() && el.scrollIntoView) el.scrollIntoView({ behavior: cfg.motion ? 'smooth' : 'auto', block: 'nearest' }); };

  /* game state */
  let G = null; // whole scenario
  let T = null; // current conversation
  let sel = null; // person selected in Look
  let cur = 'start';
  const newGame = () => { G = { min: 0, triage: {}, res: {}, started: [], trans: [] }; T = null; sel = null; lastPlay = 'look'; save(); };
  let lastPlay = 'look';
  /* progress is saved in this browser so a player can continue after leaving */
  function save() {
    if (!G) return;
    const t = T && !T.done ? { pid: T.p.id, node: T.node, d: T.d, t: T.t, d0: T.d0, t0: T.t0, loc: T.loc, used: T.used, path: T.path, tools: T.tools, hist: T.hist,
      esc: T.esc, late: T.late, tries: T.tries, shot: T.shot, face: T.face, picked: T.picked ? T.picked.id : null, link: T.link, linkV: T.linkV || null } : null;
    store.set('save', { v: 1, at: Date.now(), view: lastPlay, G, T: t });
  }
  let pending = null;
  { const s = store.get('save', null); if (s && s.v === 1 && s.G && s.G.triage) { G = s.G; pending = s; } }
  const clockText = () => {
    const [h, m] = S.scenario.clock;
    const t = h * 60 + m + (G ? G.min : 0);
    const hh = Math.floor(t / 60) % 24, mm = t % 60;
    return ((hh + 11) % 12 + 1) + ':' + String(mm).padStart(2, '0') + (hh >= 12 ? ' PM' : ' AM');
  };
  const tick = (n) => { G.min += n; $('#clock').textContent = clockText(); };
  const prog = (step) => ['Look', 'Listen', 'Link', 'Debrief'].map((n, i) => '<div class="' + (i < step ? 'done' : i === step ? 'on' : '') + '"><i></i>' + n + '</div>').join('');
  const label = (p) => (G && G.triage[p.id] ? p.short : p.tag);
  const AI = '<span class="ai">AI-generated</span>';

  function show(v) {
    cur = v;
    ['start', 'learn', 'lesson', 'brief', 'look', 'talk', 'link', 'debrief', 'summary', 'about', 'credits'].forEach((x) => { $('#v-' + x).hidden = x !== v; });
    const playing = ['look', 'talk', 'link', 'debrief'].includes(v);
    $('#b-guide').hidden = !playing;
    $('#home-bg').hidden = v !== 'start';
    $('#clock').hidden = !playing;
    if (G) $('#clock').textContent = clockText();
    $('#b-trans').hidden = !(G && G.trans.length && playing);
    if (v !== 'talk' && typing) typing.fin();
    $('#b-home').hidden = v === 'start';
    if (playing || v === 'summary') { lastPlay = v; save(); }
    if (v === 'start') renderSetSum();
    const el = $('#v-' + v); el.classList.remove('view'); void el.offsetWidth; el.classList.add('view');
    toTop();
  }

  function applyCfg() {
    document.documentElement.classList.toggle('nomo', !cfg.motion);
    document.body.classList.toggle('nometer', !cfg.meters);
    renderSetSum();
  }
  let restartArmed = false;
  function renderSetSum() {
    $('#setsum').innerHTML = [roleOf().label, cfg.lang === 'tl' ? 'Taglish' : 'English', cfg.meters ? 'Training mode' : 'Field mode', cfg.motion ? 'Full motion' : 'Reduced motion']
      .map((x) => '<span>' + esc(x) + '</span>').join('') + '<button class="lnk" data-open="setup">Change setup</button>';
    const inProgress = G && Object.keys(G.triage).length > 0;
    $('#b-begin b').textContent = inProgress ? 'Continue training' : 'Start training';
    $('#b-begin span').textContent = inProgress ? 'Pick up where you left off' : 'Earthquake at the Covered Court';
    $('#b-restart').hidden = !inProgress; $('#b-restart').textContent = 'Start the training over'; restartArmed = false;
    const done = LSN.lessons.filter((l) => lessonsDone.has(l.id)).length;
    $('#b-learn span').textContent = 'Four short lessons' + (done ? ' · ' + done + ' of ' + LSN.lessons.length + ' done' : '');
    $('#b-brief span').textContent = store.get('briefSeen', false) ? 'Read · open it again any time' : 'What happened, your role, who you noticed';
  }

  /* LEARN: the four PFA lessons and the pocket guide */
  let curLesson = null, qPick = null;
  const lcard = (l) => '<button class="lcard' + (lessonsDone.has(l.id) ? ' done' : '') + '" data-lesson="' + l.id + '"><span class="lnum">' + esc(l.number) + '</span><span><b>' + esc(L(l.title)) + '</b><em>' + esc(L(l.subtitle)) + '</em></span><span class="ltime">' + (lessonsDone.has(l.id) ? 'Done' : esc(l.duration)) + '</span></button>';
  function renderLearn() {
    const n = LSN.lessons.length, d = LSN.lessons.filter((l) => lessonsDone.has(l.id)).length;
    $('#v-learn').innerHTML = '<div class="learn"><div class="lhead"><h1>Learning module</h1><p class="lead">Four short lessons for mental wellness-centered campus response, drawn from the principles of psychological first aid (PFA). Each one ends with a quick check.</p><p class="hint">These lessons introduce the basics. They are not formal PFA training or a certification.</p>' +
      '<div class="meter-row"><span class="bar5" style="flex:1"><i style="width:' + (n ? d / n * 100 : 0) + '%"></i></span><b>' + d + ' of ' + n + ' done</b></div></div>' +
      '<div class="lessons">' + LSN.lessons.map(lcard).join('') + '</div>' +
      '<div class="row"><button class="btn" data-act="tobrief">Next: incident brief</button><button class="btn sec" id="b-guide2">Pocket guide</button></div></div>';
  }
  function openLesson(id) { curLesson = id; qPick = null; renderLesson(); show('lesson'); }
  function renderLesson() {
    const ls = LSN.lessons, i = ls.findIndex((x) => x.id === curLesson), l = ls[i];
    if (!l) return;
    const q = l.check, picked = qPick == null ? null : q.options[qPick], solved = !!(picked && picked.ok), next = ls[i + 1];
    $('#v-lesson').innerHTML = '<div class="lesson"><div class="row"><button class="lnk" data-go="learn">All lessons</button></div>' +
      '<div class="lhead"><p class="lbl">Lesson ' + esc(l.number) + ' of ' + ls.length + ' · ' + esc(l.duration) + (lessonsDone.has(l.id) ? ' · Done' : '') + '</p><h1>' + esc(L(l.title)) + '</h1><p class="lead">' + esc(L(l.subtitle)) + '</p></div>' +
      '<div class="box"><p>' + esc(L(l.summary)) + '</p></div>' +
      (l.points.length ? '<div class="points">' + l.points.map((p) => '<div class="point"><span class="ptag">' + esc(L(p.tag)) + '</span><h3>' + esc(L(p.heading)) + '</h3><p>' + esc(L(p.body)) + '</p></div>').join('') + '</div>' : '') +
      (l.compare.length ? '<div class="cmps">' + l.compare.map((c) => '<div class="cmp"><div class="no"><span class="lbl">Avoid</span><p>' + esc(L(c.avoid)) + '</p></div><div class="yes"><span class="lbl">Try instead</span><p>' + esc(L(c.use)) + '</p></div><p class="hint">' + esc(L(c.why)) + '</p></div>').join('') + '</div>' : '') +
      '<div class="box"><h2>Quick check</h2><p>' + esc(L(q.q)) + '</p><div class="chs" role="group" aria-label="Quick check">' +
      q.options.map((o, k) => '<button class="ch" data-q="' + k + '" aria-pressed="' + (qPick === k) + '"' + (solved ? ' disabled' : '') + '><span class="key">' + 'ABC'[k] + '</span><span>' + esc(L(o.text)) + '</span></button>').join('') + '</div>' +
      (picked ? '<div class="fb ' + (picked.ok ? 'good' : 'bad') + '"><h3>' + (picked.ok ? 'Correct' : 'Not quite') + '</h3><p>' + esc(L(picked.why)) + '</p>' + (picked.ok ? '<p class="hint">Lesson complete.</p>' : '<p class="hint">Try the other answer.</p>') + '</div>' : '') + '</div>' +
      '<div class="row">' + (next ? '<button class="btn" data-lesson="' + next.id + '">Next lesson</button><button class="lnk" data-go="learn">All lessons</button>' : '<button class="btn" data-act="tobrief">Next: incident brief</button><button class="lnk" data-go="learn">All lessons</button>') + '</div></div>';
  }
  function answer(k) {
    const l = LSN.lessons.find((x) => x.id === curLesson); if (!l) return;
    qPick = k;
    if (l.check.options[k] && l.check.options[k].ok) { lessonsDone.add(l.id); saveLessons(); renderSetSum(); }
    renderLesson();
  }
  function openGuide() {
    const g = LSN.guide; if (!g) return;
    layer('<div class="scrim"><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="gd-t">' + sheetHead('gd-t', 'Pocket guide') +
      '<ol class="tsteps">' + g.steps.map((x) => '<li><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></li>').join('') + '</ol>' +
      '<div class="fb good"><h3>Helpful habits</h3><ul class="clean">' + g.helpful.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' +
      '<div class="fb bad"><h3>Trigger risks to avoid</h3><ul class="clean">' + g.avoid.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' +
      '<button class="btn" data-close>Back</button></section></div>');
  }
  function recommend() {
    const ids = new Set();
    const urgent = S.people.find((p) => p.triage === 'medical');
    if (urgent && ((G.started[0] && G.started[0] !== urgent.id) || (G.triage[urgent.id] && G.triage[urgent.id] !== 'medical'))) ids.add('pfa_foundations');
    if (S.people.some((p) => G.triage[p.id] && G.triage[p.id] !== p.triage)) ids.add('reading_cues');
    if (S.people.some((p) => G.res[p.id] && G.res[p.id].path.some((x) => !x.good))) ids.add('trigger_watch');
    if (S.people.reduce((n, p) => n + (G.res[p.id] ? G.res[p.id].tools.filter((t) => !t.notNeeded).length : 0), 0) < 2) ids.add('grounding_care');
    return LSN.lessons.filter((l) => ids.has(l.id));
  }

  /* BRIEF: what happened, your role, who you noticed, your task */
  let bstep = 0;
  const BN = 4;
  function renderBrief() {
    const B = S.scenario.briefing, r = roleOf();
    const intro = r.intro[cfg.lang] || r.intro.en;
    const cards = [
      () => '<section class="bcard split"><div class="stage court" aria-hidden="true"><div class="cam" style="--z:1.06;--fx:45%;--fy:55%"><div class="sway" style="--sd:13s;--sa:.25%"><img class="shot on" src="img/look-court.webp" alt=""></div></div><div class="vig"></div>' + AI + '</div>' +
        '<div style="display:grid;gap:10px"><h2>What happened</h2><p>' + esc(B.situation) + '</p><dl class="facts">' + B.facts.map((f) => '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('') + '</dl></div></section>',
      () => '<section class="bcard"><h2>Your role</h2><p class="you-are">' + esc(r.you) + '</p><p>' + esc(r.desc) + ' ' + esc(r.strength) + '</p>' +
        '<div class="say"><span class="lbl">When you approach someone, you introduce yourself:</span><p>"' + esc(intro) + '"</p></div>' +
        '<div class="row"><button class="lnk" data-open="setup">Change your role or language</button></div></section>',
      () => '<section class="bcard"><h2>Who you have noticed</h2><p>' + esc(B.noticed) + '</p><div class="seen">' +
        S.people.map((p) => '<figure><div class="ph"><img src="img/seen-' + p.id + '.webp" alt="' + esc(p.tag) + '"></div><figcaption><b>' + esc(p.tag) + '</b>' + esc(p.seen) + '</figcaption></figure>').join('') +
        '</div><div class="callout">' + ICON.eye + '<p>' + esc(B.discreet) + '</p></div><p class="ainote">' + esc(B.aiNote) + '</p></section>',
      () => '<section class="bcard"><h2>Your task</h2><ol class="tsteps">' + B.steps.map((x) => '<li><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></li>').join('') + '</ol>' +
        '<div><p class="lbl">Help on site</p><ul class="res">' + S.stations.filter((x) => x.id !== 'none').map((x) => '<li>' + esc(x.name) + '</li>').join('') + '</ul></div>' +
        '<div><p class="lbl">How you will be assessed</p><ul class="clean">' + B.assessed.map((a) => '<li>' + esc(a) + '</li>').join('') + '</ul></div>' +
        '<p class="hint">New to this? <button class="lnk" data-go="learn">Open the learning module first</button></p></section>'
    ];
    const last = bstep === BN - 1;
    if (last) store.set('briefSeen', true);
    const going = G && Object.keys(G.triage).length > 0;
    $('#v-brief').innerHTML = '<div class="brief"><div class="bhead"><h1>Incident brief</h1><span class="lbl">' + (bstep + 1) + ' of ' + BN + '</span></div>' +
      cards[bstep]() + '<div class="bnav"><button class="btn sec" data-bstep="-1"' + (bstep === 0 ? ' disabled' : '') + '>Back</button><span class="dots" aria-hidden="true">' +
      Array.from({ length: BN }, (_, i) => '<i class="' + (i === bstep ? 'on' : '') + '"></i>').join('') + '</span>' +
      (last ? '<button class="btn" data-act="observe">' + (going ? 'Back to training' : 'Start training') + '</button>' : '<button class="btn" data-bstep="1">Next</button>') + '</div></div>';
  }
  function openBrief(step) { bstep = step || 0; renderBrief(); show('brief'); }

  /* LOOK */
  function renderLook() {
    const v = $('#v-look');
    v.innerHTML = '<div class="prog">' + prog(0) + '</div><div class="grid2"><div class="stcol"><div class="stage court" id="court">' +
      '<div class="cam" id="lcam"><div class="sway" style="--sd:12s;--sa:.22%"><img class="shot on" src="img/look-court.webp" alt="The Covered Court ten minutes after the earthquake">' +
      S.people.map((p, i) => '<button class="pin' + (p.pin.x > 70 ? ' r' : '') + '" style="--x:' + p.pin.x + '%;--y:' + p.pin.y + '%" data-sel="' + p.id + '"><b>' + (i + 1) + '</b><span></span></button>').join('') +
      '</div></div><div class="vig"></div>' + AI + '<div class="chip tl"><span><small id="lclock">' + clockText() + '</small>Covered Court</span></div></div></div>' +
      '<div class="panel" id="lpanel"></div></div>';
    updPins(); renderLookPanel(); applyLookCam();
  }
  function updPins() {
    $$('#court .pin').forEach((b) => {
      const p = P(b.dataset.sel);
      b.classList.toggle('sel', sel === p.id);
      b.classList.toggle('done', !!G.res[p.id]);
      b.setAttribute('aria-label', label(p));
      b.querySelector('span').textContent = label(p);
    });
  }
  function applyLookCam() {
    const c = $('#lcam'); if (!c) return;
    const p = sel && P(sel);
    if (p) { c.style.setProperty('--fx', p.zoom.x + '%'); c.style.setProperty('--fy', p.zoom.y + '%'); c.style.setProperty('--z', narrow() ? 2.2 : 2); }
    else c.style.setProperty('--z', 1);
  }
  function status(p) {
    const r = G.res[p.id];
    if (r) return 'Done: ' + outcome(r).label;
    if (G.triage[p.id]) return 'Your call: ' + S.triage[G.triage[p.id]];
    return 'Not yet observed';
  }
  function renderLookPanel() {
    const el = $('#lpanel'); const p = sel && P(sel);
    const allDone = S.people.every((q) => G.res[q.id]);
    if (!p) {
      el.innerHTML = '<div class="box"><h2>Look</h2><p>' + esc(S.scenario.briefing.lookHint) + '</p><div class="row"><button class="lnk" data-act="brief">Read the incident brief</button></div></div>' +
        '<div class="plist">' + S.people.map((q, i) => '<button class="pbtn' + (G.res[q.id] ? ' done' : '') + '" data-sel="' + q.id + '"><span class="n">' + (i + 1) + '</span><span>' + esc(label(q)) + '<em>' + esc(status(q)) + '</em></span></button>').join('') + '</div>' +
        (allDone ? '<div class="row"><button class="btn" data-act="summary">See your scenario debrief</button></div>' : '');
      return;
    }
    const call = G.triage[p.id], done = G.res[p.id];
    let foot = '';
    if (call && done) foot = '<p class="hint">Done: ' + esc(outcome(done).label) + '.</p><div class="row"><button class="btn sec" data-deb="' + p.id + '">See debrief</button><button class="lnk" data-talk="' + p.id + '">Talk again</button></div>';
    else if (call) foot = '<div class="row"><button class="btn" data-talk="' + p.id + '">Go to ' + esc(p.short) + '</button></div>';
    el.innerHTML = '<div class="box"><div class="row" style="justify-content:space-between"><h2>' + esc(call ? p.name : p.tag) + '</h2><button class="lnk" data-sel="">Back to the court</button></div>' +
      (call ? '<p class="hint">' + esc(p.role) + '</p>' : '') +
      '<p class="lbl">What you notice</p><ul class="cues">' + p.cues.map((c, i) => '<li style="animation-delay:' + (call ? 0 : 0.5 + i * 0.45) + 's">' + ICON.eye + '<span>' + esc(c) + '</span></li>').join('') + '</ul>' +
      '<p class="lbl">Your call</p><div class="tri" role="group" aria-label="Your call">' + Object.keys(S.triage).map((k) => '<button data-tri="' + k + '" aria-pressed="' + (call === k) + '"' + (call ? ' disabled' : '') + '>' + esc(S.triage[k]) + '</button>').join('') + '</div>' +
      (call ? triFb(p, call) : '') + foot + '</div>';
  }
  function triFb(p, call) {
    const ok = call === p.triage;
    return '<div class="fb ' + (ok ? 'good' : 'bad') + '"><h3>' + (ok ? 'Good read' : 'Look again') + '</h3><p>' + esc(p.triageFb[call]) + '</p>' +
      (ok ? '' : '<p class="hint">Best call: ' + esc(S.triage[p.triage]) + '</p>') + '</div>';
  }
  function selectPerson(id) {
    sel = id || null; updPins(); renderLookPanel(); applyLookCam();
    if (sel && narrow()) toTop();
  }

  /* LISTEN: the living still */
  let typing = null;
  function stopTyping() { if (typing) { clearInterval(typing.timer); typing = null; } }
  function typeLine(text, done) {
    stopTyping();
    const el = $('#t-line');
    $('#t-live').textContent = text;
    if (!cfg.motion || TEST) { el.textContent = text; done(); return; }
    let i = 0, finished = false;
    const fin = () => { if (finished) return; finished = true; stopTyping(); el.textContent = text; done(); };
    el.textContent = '';
    typing = { fin, timer: setInterval(() => { i += 2; if (i >= text.length) { fin(); return; } el.innerHTML = esc(text.slice(0, i)) + '<span class="caret"></span>'; }, 32) };
  }
  function setCam(fx, fy, z, instant) {
    const c = $('#cam');
    if (instant) c.style.transition = 'none';
    c.style.setProperty('--fx', fx + '%'); c.style.setProperty('--fy', fy + '%'); c.style.setProperty('--z', z);
    if (instant) { void c.offsetWidth; c.style.transition = ''; }
  }
  const zIn = () => (cfg.motion ? 1.42 : 1.15);
  const zMid = () => (cfg.motion ? 1.14 : 1.1);
  const shotKey = (n) => (n.shot && typeof n.shot === 'object' ? n.shot[T.loc] : n.shot);
  const focus = () => T.p.shots[T.shot];
  function setShot(k) {
    const sh = T.p.shots[k]; if (!sh) return;
    T.shot = k;
    const a = $('#shA'), b = $('#shB');
    const now = a.classList.contains('on') ? a : (b.classList.contains('on') ? b : null);
    const src = IMG(sh.img);
    if (now && now.getAttribute('src') === src) return;
    const nxt = now === a ? b : a;
    let swapped = false;
    const swap = () => { if (swapped) return; swapped = true; nxt.classList.add('on'); if (now) now.classList.remove('on'); };
    nxt.onload = swap; nxt.onerror = swap;
    nxt.setAttribute('src', src);
    nxt.alt = T.p.name + ', ' + (sh.place || T.p.place);
    if (nxt.complete && nxt.naturalWidth) swap();
    later(swap, 2500);
    $('#vn').style.setProperty('--tail', sh.fx + '%');
  }
  function setFace(f) {
    if (!f) return;
    T.face = f;
    const a = $('#poA'), b = $('#poB');
    const src = IMG('p-' + T.p.id + '-' + f);
    const now = a.classList.contains('on') ? a : (b.classList.contains('on') ? b : null);
    if (now && now.getAttribute('src') === src) return;
    const nxt = now === a ? b : a;
    nxt.setAttribute('src', src); nxt.alt = T.p.short + ' looks ' + f;
    nxt.classList.add('on'); if (now) now.classList.remove('on');
  }
  function setPlace() {
    const sh = focus();
    $('#t-place').innerHTML = '<span><small>' + clockText() + '</small>' + esc((sh && sh.place) || T.p.place) + '</span>';
  }
  const bars = (n, col) => [5, 7.5, 10, 12.5, 15].map((h, i) => '<i style="height:' + h + 'px;background:' + (i < n ? col : 'var(--line)') + '"></i>').join('');
  function updMeters() {
    const lv = Math.max(1, Math.ceil(T.d / 20)), tl = Math.round(T.t / 20);
    $('#t-meters').innerHTML = '<div><div class="meter-row"><span class="bars">' + bars(lv, '#B4533A') + '</span><span>Distress<em> ' + lv + ' of 5</em></span></div>' +
      '<div class="meter-row"><span class="bars">' + bars(tl, '#2C6E7F') + '</span><span>Trust<em> ' + tl + ' of 5</em></span></div></div>';
    const k = T.d / 100; /* tension drives the handheld sway, the vignette and the breathing of the portrait */
    $('#sway').style.setProperty('--sd', (9.5 - 6.5 * k).toFixed(2) + 's');
    $('#sway').style.setProperty('--sa', (0.22 + 0.7 * k).toFixed(2) + '%');
    $('#vig').style.setProperty('--vo', (0.22 + 0.38 * k).toFixed(2));
    $('#por').style.setProperty('--bd', (5.2 - 3.4 * k).toFixed(2) + 's');
  }
  function note(txt) {
    const n = $('#t-note');
    n.querySelector('span').textContent = txt || '';
    n.classList.toggle('on', !!txt);
  }
  function preload(p) {
    Object.values(p.shots).forEach((s) => { const i = new Image(); i.src = IMG(s.img); });
    p.faces.forEach((f) => { const i = new Image(); i.src = IMG('p-' + p.id + '-' + f); });
  }

  function startTalk(id) {
    const p = P(id);
    if (!G.started.includes(id)) G.started.push(id);
    const before = Object.keys(G.res).filter((k) => k !== id).length;
    const late = p.late && before > 0 && !G.res[id] ? before : 0;
    T = { p, d: clamp(p.stats.d + (late ? p.late.addD * late : 0)), t: p.stats.t, loc: p.loc || null, used: [], path: [], tools: [], hist: [], esc: false, late, tries: 0, shot: null, face: null, order: null, picked: null, link: null };
    T.d0 = T.d; T.t0 = T.t; T.hist.push([T.d, T.t]);
    G.trans.push({ k: 'sep', text: p.name + ' · ' + clockText() });
    setupTalk(p);
    enterNode(late ? p.late.node : p.start, late ? p.late.note : '');
  }
  function setupTalk(p) {
    show('talk');
    $('#b-trans').hidden = false;
    $('#t-prog').innerHTML = prog(1);
    $('#t-name').textContent = p.name; $('#t-name').style.setProperty('--nc', p.color);
    $('#t-role').textContent = p.role;
    $('#t-cover').hidden = true;
    preload(p);
    setCam(50, 50, 1, true);
  }
  /* continue training: in the same visit, or after leaving and coming back */
  function continueTraining() {
    const s = pending; pending = null;
    if (s) {
      const st = s.T, p = st && P(st.pid);
      if (st && p && p.nodes[st.node] && (s.view === 'talk' || s.view === 'link')) {
        T = Object.assign({}, st, { p, cur: null, order: null, picked: null, snap: null, shot: null, face: null });
        if (s.view === 'link') { T.shot = st.shot; if (T.link) finish(); else renderLink(); return; }
        setupTalk(p); setShot(st.shot); setFace(st.face);
        if (T.esc) { escalate(true); return; }
        const ch = st.picked && (p.nodes[st.node].choices || []).find((c) => c.id === st.picked);
        if (ch) { if (T.d >= 98) escalate(); else enterNode(ch.next); return; }
        enterNode(st.node, '', true);
        return;
      }
      sel = null; renderLook(); show('look'); return;
    }
    if (T && !T.done && (lastPlay === 'talk' || lastPlay === 'link')) { show(lastPlay); return; }
    if (lastPlay === 'debrief' || lastPlay === 'summary') { show(lastPlay); return; }
    sel = null; renderLook(); show('look');
  }
  function enterNode(id, extra, resume) {
    const p = T.p;
    let n = p.nodes[id];
    T.node = id; T.picked = null; T.order = null;
    if (n.end) n = Object.assign({ end: true }, n.variants.find((v) => (v.maxD == null || T.d <= v.maxD) && (v.minT == null || T.t >= v.minT)) || n.variants[n.variants.length - 1]);
    T.cur = n;
    setShot(shotKey(n) || T.shot);
    setFace(n.face);
    setPlace(); updMeters(); note('');
    $('#t-acts').innerHTML = '';
    const line = L(n.say);
    if (!resume) G.trans.push({ k: 'npc', who: p.short, text: line });
    save();
    const sh = focus();
    setCam(sh.fx, sh.fy, zIn()); /* the camera leans in while they speak */
    $('#por').classList.add('talk');
    typeLine(line, () => {
      $('#por').classList.remove('talk');
      note(extra ? n.note + ' ' + extra : n.note);
      later(() => { if (T && T.cur === n && !T.picked && !T.esc) setCam(focus().fx, focus().fy, zMid()); }, 900);
      renderActs();
    });
  }
  function renderActs() {
    const p = T.p, n = T.cur, A = $('#t-acts');
    if (n.end) {
      A.innerHTML = '<div class="box"><p class="hint">The conversation has settled. Choose where to link ' + esc(p.short) + ' next.</p><div class="row"><button class="btn" data-act="tolink">Link ' + esc(p.short) + ' to help</button></div></div>';
      reveal(A); return;
    }
    if (!T.order) T.order = shuffle(n.choices.map((c, i) => i));
    const tools = (n.tools || []).map((id) => {
      const used = T.used.includes(id);
      return '<button class="tool" data-tool="' + id + '"' + (used ? ' disabled' : '') + '>' + (ICON[id] || '') + '<span>' + esc(fill(S.tools[id].label, p)) + (used ? ' (done)' : '') + '</span></button>';
    }).join('');
    A.innerHTML = '<div class="box">' + (tools ? '<p class="lbl">Without words, any time</p><div class="tools">' + tools + '</div>' : '') +
      '<p class="lbl">What do you say?</p><div class="chs" role="group" aria-label="What do you say?">' +
      T.order.map((ci, k) => '<button class="ch" data-ch="' + ci + '" style="animation-delay:' + (k * 0.12) + 's"><span class="key">' + 'ABC'[k] + '</span><span>' + esc(L(n.choices[ci].say)) + '</span></button>').join('') +
      '</div></div>';
  }
  function pick(ci) {
    if (!T || T.picked || typing) return;
    const c = T.cur.choices[ci]; if (!c) return;
    T.snap = { d: T.d, t: T.t, loc: T.loc, hist: T.hist.length, trans: G.trans.length, shot: T.shot, face: T.face };
    T.picked = c;
    T.d = clamp(T.d + c.d); T.t = clamp(T.t + c.t);
    if (c.setLoc) T.loc = c.setLoc;
    T.hist.push([T.d, T.t]);
    T.path.push({ node: T.node, id: c.id, good: !!c.good, label: c.label });
    G.trans.push({ k: 'me', text: L(c.say) });
    setCam(50, 45, 1); /* pull back: you are speaking */
    updMeters();
    const nx = T.p.nodes[c.next]; /* their face reacts before they answer */
    later(() => {
      if (!T || T.picked !== c) return;
      let f = nx && nx.face;
      if (nx && nx.end) { const v = nx.variants.find((x) => (x.maxD == null || T.d <= x.maxD) && (x.minT == null || T.t >= x.minT)) || nx.variants[nx.variants.length - 1]; f = v.face; }
      if (T.d >= 98) f = T.p.esc.face;
      setFace(f);
    }, 700);
    $('#t-acts').innerHTML = '<div class="box"><div class="you"><b>You</b>' + esc(L(c.say)) + '</div>' +
      '<div class="fb ' + (c.good ? 'good' : 'bad') + '"><h3>' + esc(c.label) + '</h3><div class="deltas"><span>Distress ' + sign(c.d) + '</span><span>Trust ' + sign(c.t) + '</span></div><p>' + esc(c.fb) + '</p>' +
      '<div class="row"><button class="btn" data-act="next">Continue</button>' + (!c.good && cfg.meters ? '<button class="lnk" data-act="retry">Try another response</button>' : '') + '</div></div></div>';
    reveal($('#t-acts .fb'));
    save();
  }
  function nextStep() {
    const c = T.picked; if (!c) return;
    tick(1);
    if (T.d >= 98) { escalate(); return; }
    enterNode(c.next);
    if (narrow()) toTop();
  }
  function retry() {
    const s = T.snap; if (!s || !T.picked) return;
    T.d = s.d; T.t = s.t; T.loc = s.loc; T.hist.length = s.hist; G.trans.length = s.trans;
    T.path[T.path.length - 1].undone = true; T.tries++;
    T.picked = null;
    setShot(s.shot); setFace(s.face); updMeters();
    setCam(focus().fx, focus().fy, zMid());
    renderActs();
    save();
  }
  function useTool(id, btn) {
    if (!T || T.used.includes(id) || T.picked || typing) return;
    const fx = Object.assign({}, S.tools[id], (T.p.toolFx || {})[id] || {});
    const go = () => applyTool(id, fx);
    if (id === 'breathing' && !fx.notNeeded) { openBreathing(go); return; }
    if (id === 'grounding') { openGrounding(go); return; }
    if (id === 'silence') { quiet(btn, go); return; }
    go();
  }
  function applyTool(id, fx) {
    const p = T.p;
    if (T.used.includes(id)) return;
    T.used.push(id); T.tools.push({ id, node: T.node, notNeeded: !!fx.notNeeded });
    T.d = clamp(T.d + fx.d); T.t = clamp(T.t + fx.t); T.hist.push([T.d, T.t]);
    const txt = fill(fx.react, p);
    G.trans.push({ k: 'act', text: fill(S.tools[id].label, p) + '. ' + txt });
    if (p.toolLoc && p.toolLoc[id] && T.loc !== p.toolLoc[id]) { T.loc = p.toolLoc[id]; setShot(shotKey(T.cur) || T.shot); setPlace(); }
    if (p.calmer && T.d < 62 && p.calmer[T.face]) setFace(p.calmer[T.face]);
    note(txt); updMeters();
    setCam(focus().fx, focus().fy, zIn());
    later(() => { if (T && !T.picked && !T.esc) setCam(focus().fx, focus().fy, zMid()); }, 1800);
    renderActs();
    save();
  }
  function quiet(btn, done) {
    let n = TEST ? 0 : 4;
    btn.disabled = true;
    const span = btn.querySelector('span');
    const step = () => {
      if (!T || cur !== 'talk') return;
      if (n <= 0) { done(); return; }
      span.textContent = 'Staying quietly... ' + n; n -= 1;
      setTimeout(step, 1000);
    };
    step();
  }
  function escalate(resume) {
    const p = T.p, e = p.esc;
    T.esc = true;
    setShot(typeof e.shot === 'object' ? e.shot[T.loc] : e.shot); setFace(e.face);
    setCam(focus().fx, focus().fy, 1.08);
    $('#t-cover').innerHTML = '<h3>' + esc(e.title) + '</h3><p>' + esc(e.text) + '</p>';
    $('#t-cover').hidden = false;
    $('#t-line').textContent = ''; note('');
    if (!resume) G.trans.push({ k: 'act', text: e.title + '. ' + e.text });
    save();
    $('#t-acts').innerHTML = '<div class="box"><h2>' + esc(e.title) + '</h2><p>' + esc(e.text) + '</p><p class="hint">Distress rose past the point where ' + esc(p.short) + ' could keep talking with you. Check what pushed it up, then try a calmer approach.</p>' +
      '<div class="row"><button class="btn" data-act="restart">Try this conversation again</button><button class="lnk" data-act="finish">See debrief</button></div></div>';
  }

  /* LINK */
  function renderLink() {
    const p = T.p, sh = focus();
    show('link');
    $('#v-link').innerHTML = '<div class="prog">' + prog(2) + '</div><div class="grid2"><div class="stcol"><div class="stage" aria-hidden="true">' +
      '<div class="cam" style="--z:1.08;--fx:' + sh.fx + '%;--fy:' + sh.fy + '%"><div class="sway" style="--sd:10s;--sa:.2%"><img class="shot on" src="' + IMG(sh.img) + '" alt=""></div></div><div class="vig"></div>' + AI +
      '<div class="chip tl"><span><small>' + clockText() + '</small>' + esc(p.short) + '</span></div></div></div>' +
      '<div class="panel"><div class="box"><h2>Link ' + esc(p.short) + '</h2><p>Where will you connect ' + esc(p.pr[1]) + ' next?</p>' +
      '<div class="cards" role="group" aria-label="Where to link">' + S.stations.map((s) => '<button class="card" data-link="' + s.id + '" aria-pressed="false"><b>' + esc(s.name) + '</b><span>' + esc(s.desc) + '</span></button>').join('') + '</div>' +
      '<div id="linkfb"></div></div></div></div>';
  }
  function pickLink(id) {
    if (!T || T.link) return;
    const lk = T.p.link;
    T.link = id; T.linkV = id === lk.ideal ? 'ideal' : (lk.ok.includes(id) ? 'ok' : 'no');
    tick(2);
    $$('#v-link .card').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.link === id)); b.disabled = true; });
    const best = S.stations.find((s) => s.id === lk.ideal);
    const head = T.linkV === 'ideal' ? 'Best link' : T.linkV === 'ok' ? 'That works' : 'Not the best link';
    $('#linkfb').innerHTML = '<div class="fb ' + (T.linkV === 'no' ? 'bad' : 'good') + '"><h3>' + head + '</h3><p>' + esc(lk.why) + '</p>' +
      (T.linkV === 'ideal' ? '' : '<p class="hint">Best choice: ' + esc(best.name) + '</p>') +
      '<div class="row"><button class="btn" data-act="finish">See debrief</button></div></div>';
    G.trans.push({ k: 'act', text: 'Linked to: ' + S.stations.find((s) => s.id === id).name });
    reveal($('#linkfb'));
    save();
  }

  /* DEBRIEF */
  function outcome(r) {
    if (r.esc) return { k: 'bad', label: 'Pulled away' };
    if (r.d <= 40 && r.linkV === 'ideal') return { k: 'good', label: 'Settled and linked' };
    if (r.d <= 60 && r.linkV !== 'no') return { k: 'mid', label: 'Partly settled' };
    return { k: 'bad', label: 'Still distressed' };
  }
  function finish() {
    const p = T.p;
    G.res[p.id] = { d0: T.d0, t0: T.t0, d: T.d, t: T.t, hist: T.hist.slice(), path: T.path.slice(), tools: T.tools.slice(), link: T.link, linkV: T.linkV || null, esc: T.esc, late: T.late, tries: T.tries, face: T.face };
    T.done = true;
    renderDebrief(p.id);
  }
  function spark(hist) {
    const h = hist.length > 1 ? hist : [hist[0], hist[0]];
    const pts = (k) => h.map((v, i) => (i / (h.length - 1) * 300).toFixed(1) + ',' + (86 - v[k] * 0.8).toFixed(1)).join(' ');
    return '<svg class="spark" viewBox="0 0 300 90" preserveAspectRatio="none" role="img" aria-label="Distress and trust over the conversation">' +
      '<path d="M0 86H300" stroke="#CFC8BD" stroke-width="1" vector-effect="non-scaling-stroke"/>' +
      '<polyline points="' + pts(0) + '" fill="none" stroke="#B4533A" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>' +
      '<polyline points="' + pts(1) + '" fill="none" stroke="#2C6E7F" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
  }
  const list = (a, empty) => (a.length ? '<ul class="clean">' + a.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '<p class="hint">' + esc(empty) + '</p>');
  function renderDebrief(id) {
    const p = P(id), r = G.res[id], o = outcome(r), call = G.triage[id];
    show('debrief');
    const helped = r.path.filter((x) => x.good && !x.undone).map((x) => x.label)
      .concat(r.tools.filter((x) => !x.notNeeded).map((x) => fill(S.tools[x.id].label, p)));
    const harder = r.path.filter((x) => !x.good).map((x) => x.label + (x.undone ? ' (you tried another response)' : ''))
      .concat(r.tools.filter((x) => x.notNeeded).map((x) => fill(S.tools[x.id].label, p) + ' (not needed)'));
    const st = r.link && S.stations.find((s) => s.id === r.link);
    const allDone = S.people.every((q) => G.res[q.id]);
    $('#v-debrief').innerHTML = '<div class="prog">' + prog(3) + '</div><div class="grid2"><div class="panel">' +
      '<div class="box"><div class="head"><div class="por"><img class="on" src="' + IMG('p-' + id + '-' + r.face) + '" alt=""></div><div><h2>' + esc(p.name) + '</h2><span class="tag ' + o.k + '">' + esc(o.label) + '</span></div></div>' +
      (r.late ? '<div class="fb bad"><p>You reached ' + esc(p.short) + ' after ' + r.late + ' other conversation' + (r.late > 1 ? 's' : '') + '. Bleeding and dizziness should come first.</p></div>' : '') +
      '<p><b>Your call in Look:</b> ' + (call ? esc(S.triage[call]) + (call === p.triage ? ' (right call)' : ' (best: ' + esc(S.triage[p.triage]) + ')') : 'none') + '</p></div>' +
      '<div class="box"><p class="lbl">Distress and trust, step by step</p>' + spark(r.hist) +
      '<div class="legend"><span><i style="background:#B4533A"></i>Distress ' + r.d0 + ' to ' + r.d + '</span><span><i style="background:#2C6E7F"></i>Trust ' + r.t0 + ' to ' + r.t + '</span></div></div>' +
      '</div><div class="panel"><div class="box"><p class="lbl">What helped</p>' + list(helped, 'Nothing yet. Replay to try a calmer approach.') +
      '<p class="lbl">What made it harder</p>' + list(harder, 'Nothing. Well done.') + '</div>' +
      '<div class="box"><p class="lbl">Link</p>' + (st ? '<p><b>' + esc(st.name) + '</b> (' + (r.linkV === 'ideal' ? 'best choice' : r.linkV === 'ok' ? 'acceptable' : 'not the best') + ')</p>' : '<p>Not linked: the conversation ended early.</p>') + '<p class="hint">' + esc(p.link.why) + '</p></div>' +
      '<div class="row">' + (allDone ? '<button class="btn" data-act="summary">See your scenario debrief</button><button class="lnk" data-act="court">Back to the court</button>' : '<button class="btn" data-act="court">Back to the court</button>') +
      '<button class="lnk" data-talk="' + id + '">Replay this conversation</button></div></div></div>';
  }

  /* SUMMARY */
  function report() {
    const urgent = S.people.find((p) => p.triage === 'medical');
    const first = G.started[0] ? P(G.started[0]) : null;
    const all = S.people.flatMap((p) => (G.res[p.id] ? G.res[p.id].path.filter((x) => !x.undone) : []));
    const out = ['SayKventures FM · ' + S.scenario.title, 'Date: ' + new Date().toLocaleDateString() + ' · Role: ' + roleOf().label + ' · ' + (cfg.lang === 'tl' ? 'Taglish' : 'English') + ' · ' + (cfg.meters ? 'Training mode' : 'Field mode'),
      'Triage calls right: ' + S.people.filter((p) => G.triage[p.id] === p.triage).length + ' of ' + S.people.length,
      'First person approached: ' + (first ? first.short : 'none') + (first && urgent && first.id !== urgent.id ? ' (' + urgent.short + ' should come first)' : ''),
      'Helpful responses: ' + all.filter((x) => x.good).length + ' of ' + all.length,
      'Lessons completed: ' + LSN.lessons.filter((l) => lessonsDone.has(l.id)).length + ' of ' + LSN.lessons.length, ''];
    S.people.forEach((p) => {
      const r = G.res[p.id];
      if (!r) { out.push(p.name + ': not reached'); return; }
      const st = r.link && S.stations.find((s) => s.id === r.link);
      out.push(p.name + ': ' + outcome(r).label + '. Distress ' + r.d0 + ' to ' + r.d + ', trust ' + r.t0 + ' to ' + r.t + '. Link: ' + (st ? st.name : 'none') + '.');
    });
    return out.join('\n');
  }
  function renderSummary() {
    show('summary');
    const urgent = S.people.find((p) => p.triage === 'medical');
    const first = G.started[0] ? P(G.started[0]) : null;
    const all = S.people.flatMap((p) => (G.res[p.id] ? G.res[p.id].path.filter((x) => !x.undone) : []));
    const tri = S.people.filter((p) => G.triage[p.id] === p.triage).length;
    const escN = S.people.filter((p) => G.res[p.id] && G.res[p.id].esc).length;
    $('#v-summary').innerHTML = '<div style="display:grid;gap:16px">' +
      '<div><p class="lbl">' + esc(S.scenario.sub) + '</p><h1 style="font-size:clamp(30px,5vw,44px)">Scenario debrief</h1></div>' +
      '<div class="tiles"><div class="tile"><b>' + tri + ' of ' + S.people.length + '</b><span>Triage calls right</span></div>' +
      '<div class="tile"><b>' + esc(first ? first.short : 'None') + '</b><span>' + (first && urgent && first.id === urgent.id ? 'First person you reached. Right priority.' : 'First person you reached. ' + esc(urgent.short) + ' should come first.') + '</span></div>' +
      '<div class="tile"><b>' + all.filter((x) => x.good).length + ' of ' + all.length + '</b><span>Helpful responses</span></div>' +
      '<div class="tile"><b>' + escN + '</b><span>Conversations where someone pulled away</span></div></div>' +
      '<div class="cards">' + S.people.map((p) => {
        const r = G.res[p.id]; const o = r ? outcome(r) : { k: 'mid', label: 'Not reached' };
        const st = r && r.link && S.stations.find((s) => s.id === r.link);
        return '<button class="card" data-deb="' + p.id + '"' + (r ? '' : ' disabled') + '><b>' + esc(p.name) + '</b><span><span class="tag ' + o.k + '">' + esc(o.label) + '</span> ' + (st ? 'Linked to ' + esc(st.name) : '') + '</span></button>';
      }).join('') + '</div>' +
      '<div class="box"><h2>What this scenario teaches</h2><ul class="clean">' +
      '<li>Safety and urgent medical needs come first. A wound that keeps bleeding cannot wait.</li>' +
      '<li>Not everyone needs PFA. A short, respectful check-in is enough for people who are coping.</li>' +
      '<li>Calm, honest and unhurried works. No orders to calm down, no promises you cannot keep, no pushing for details.</li>' +
      '<li>Link, do not take over. Walk people to the help they need, and know the limits of your role.</li></ul></div>' +
      (function () { const rec = recommend(); return '<div class="box"><h2>Keep learning</h2>' + (rec.length ? '<p class="hint">Based on this run, these lessons will help most.</p><div class="lessons">' + rec.map(lcard).join('') + '</div>' : '<p>You handled the key points well. Revisit any lesson at any time.</p>') + '<div class="row"><button class="lnk" data-go="learn">All lessons</button></div></div>'; })() +
      '<div class="box"><h2>Your report</h2><p class="hint">Stays on this device unless you copy it. No names are included.</p><textarea class="rep" id="rep" readonly>' + esc(report()) + '</textarea>' +
      '<div class="row"><button class="btn sec" data-act="copy">Copy report</button></div></div>' +
      '<div class="row"><button class="btn" data-act="again">Play again</button><button class="lnk" data-go="start">Back to home</button></div></div>';
  }
  async function copyReport(btn) {
    const ta = $('#rep');
    try { await navigator.clipboard.writeText(ta.value); btn.textContent = 'Copied'; }
    catch (e) { ta.focus(); ta.select(); btn.textContent = 'Selected. Press copy on your device.'; }
  }

  /* sheets and modals */
  let onClose = null;
  function layer(html, cb) { $('#layer').innerHTML = html; onClose = cb || null; const f = $('#layer .sheet button'); if (f) f.focus(); }
  function closeLayer() { if (!$('#layer').innerHTML) return; $('#layer').innerHTML = ''; const cb = onClose; onClose = null; if (cb) cb(); }
  const opt = (k, v, lab) => '<button class="opt" role="radio" aria-checked="' + (cfg[k] === v) + '" data-cfg="' + k + '" data-val=\'' + JSON.stringify(v) + '\'>' + esc(lab) + '</button>';
  const sheetHead = (id, title) => '<span class="grab"></span><div class="row" style="justify-content:space-between"><h2 id="' + id + '">' + esc(title) + '</h2><button class="ico" data-close aria-label="Close">' + ICON.x + '</button></div>';
  function openSetup() {
    layer('<div class="scrim"><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="su-t">' + sheetHead('su-t', 'Your setup') +
      '<div><p class="lbl" id="l-role">Your responder role</p><div class="opts" role="radiogroup" aria-labelledby="l-role">' + S.roles.map((r) => opt('role', r.id, r.label)).join('') + '</div><p class="hint" id="roledesc" style="margin-top:8px">' + esc(roleOf().you + ' ' + roleOf().desc) + '</p></div>' +
      '<div><p class="lbl" id="l-lang">Spoken lines</p><div class="opts" role="radiogroup" aria-labelledby="l-lang">' + opt('lang', 'en', 'English') + opt('lang', 'tl', 'Taglish') + '</div></div>' +
      '<div><p class="lbl" id="l-met">Meters</p><div class="opts" role="radiogroup" aria-labelledby="l-met">' + opt('meters', true, 'Training mode: show') + opt('meters', false, 'Field mode: hide') + '</div></div>' +
      '<div><p class="lbl" id="l-mo">Motion</p><div class="opts" role="radiogroup" aria-labelledby="l-mo">' + opt('motion', true, 'Full motion') + opt('motion', false, 'Reduced motion') + '</div></div>' +
      '<button class="btn" data-close>Done</button></section></div>');
  }
  function setCfg(k, v) {
    cfg[k] = v; store.set(k, v); applyCfg();
    $$('#layer .opt').forEach((b) => { if (b.dataset.cfg === k) b.setAttribute('aria-checked', String(JSON.parse(b.dataset.val) === v)); });
    const rd = $('#roledesc'); if (rd) rd.textContent = roleOf().you + ' ' + roleOf().desc;
    if (cur === 'brief') renderBrief();
    if (cur === 'talk' && T && !T.picked && !T.esc && !typing) renderActs();
    if (cur === 'look' && G) renderLookPanel();
    if (cur === 'learn') renderLearn();
    if (cur === 'lesson') renderLesson();
  }
  function openBreathing(done) {
    const p = T.p; const timers = []; let stopped = false;
    layer('<div class="scrim"><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="br-t">' + sheetHead('br-t', 'Breathe together with ' + p.short) +
      '<p class="hint">Breathe slowly with the circle: in for 4, hold for 2, out for 4. Your calm pace helps ' + esc(p.pr[1]) + ' match it.</p>' +
      '<div class="breath" id="br" aria-hidden="true"></div><p class="bigtxt" id="brt" aria-live="polite">Get ready...</p>' +
      '<div class="row" style="justify-content:center"><button class="btn" id="br-done" disabled>Done</button><button class="lnk" data-close>Cancel</button></div></section></div>',
    () => { stopped = true; timers.forEach(clearTimeout); });
    const c = $('#br'), t = $('#brt'), b = $('#br-done'); let n = 0;
    const cycle = () => {
      if (stopped) return;
      c.style.transitionDuration = '4s'; c.classList.add('in'); t.textContent = 'Breathe in...';
      timers.push(setTimeout(() => {
        if (stopped) return;
        t.textContent = 'Hold...';
        timers.push(setTimeout(() => {
          if (stopped) return;
          c.style.transitionDuration = '4s'; c.classList.remove('in'); t.textContent = 'And out, slowly...';
          timers.push(setTimeout(() => { n += 1; b.disabled = false; if (n >= 3) { t.textContent = 'Well done. Notice the slower breaths.'; return; } cycle(); }, 4000));
        }, 2000));
      }, 4000));
    };
    if (!cfg.motion || TEST) { t.textContent = 'Breathe in for 4, hold for 2, out for 4. Repeat three times.'; b.disabled = false; }
    else timers.push(setTimeout(cycle, 600));
    b.addEventListener('click', () => { closeLayer(); done(); });
  }
  function openGrounding(done) {
    const p = T.p, steps = S.grounding; let i = 0;
    layer('<div class="scrim"><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="gr-t">' + sheetHead('gr-t', 'Grounding with ' + p.short) +
      '<p class="hint">Gently guide ' + esc(p.pr[1]) + ' back to the here and now, one sense at a time.</p><div id="gr-body" style="display:grid;gap:10px"></div>' +
      '<div class="row"><button class="btn" id="gr-next">Next</button><button class="lnk" data-close>Cancel</button></div></section></div>');
    const draw = () => {
      const s = steps[i];
      $('#gr-body').innerHTML = '<p class="lbl">Step ' + (i + 1) + ' of ' + steps.length + '</p><div class="you"><b>You</b>' + esc(L(s.ask)) + '</div><p class="desc on" style="font-style:normal"><span><b>' + esc(p.short) + ':</b> ' + esc(L(s.reply)) + '</span></p>';
      $('#gr-next').textContent = i < steps.length - 1 ? 'Next' : 'Done';
    };
    draw();
    $('#gr-next').addEventListener('click', () => { if (i < steps.length - 1) { i += 1; draw(); } else { closeLayer(); done(); } });
  }
  function openTranscript() {
    const rows = G.trans.map((x) => {
      if (x.k === 'sep') return '<li class="act"><b>' + esc(x.text) + '</b></li>';
      if (x.k === 'npc') return '<li><b>' + esc(x.who) + '</b>' + esc(x.text) + '</li>';
      if (x.k === 'me') return '<li class="me"><b>You</b>' + esc(x.text) + '</li>';
      return '<li class="act">' + esc(x.text) + '</li>';
    }).join('');
    layer('<div class="scrim"><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="tr-t">' + sheetHead('tr-t', 'Transcript') + '<ul class="tr-list">' + rows + '</ul></section></div>');
  }

  /* events */
  document.addEventListener('click', (e) => {
    if (e.target.classList && e.target.classList.contains('scrim')) { closeLayer(); return; }
    const t = e.target.closest('[data-go],[data-open],[data-sel],[data-tri],[data-talk],[data-deb],[data-act],[data-tool],[data-ch],[data-link],[data-cfg],[data-close],[data-bstep],[data-lesson],[data-q],#b-begin,#b-brief,#b-restart,#b-trans,#b-guide,#b-guide2,#vn');
    if (!t) return;
    const d = t.dataset;
    if (t.id === 'b-begin') { if (G && Object.keys(G.triage).length) { continueTraining(); return; } if (!G) newGame(); pending = null; sel = null; renderLook(); show('look'); return; }
    if (t.id === 'b-restart') { if (!restartArmed) { restartArmed = true; t.textContent = 'Tap again to clear your training progress'; return; } newGame(); pending = null; renderSetSum(); return; }
    if (t.id === 'b-brief') { openBrief(0); return; }
    if (t.id === 'b-trans') { if (G) openTranscript(); return; }
    if (t.id === 'b-guide' || t.id === 'b-guide2') { openGuide(); return; }
    if (d.lesson) { openLesson(d.lesson); return; }
    if (d.q !== undefined) { answer(Number(d.q)); return; }
    if (t.id === 'vn') { if (typing) typing.fin(); return; }
    if (d.close !== undefined) { closeLayer(); return; }
    if (d.cfg) { setCfg(d.cfg, JSON.parse(d.val)); return; }
    if (d.bstep) { if (!t.disabled) { bstep = Math.max(0, Math.min(BN - 1, bstep + Number(d.bstep))); renderBrief(); toTop(); } return; }
    if (d.go) { closeLayer(); if (d.go === 'start' && cur === 'talk') stopTyping(); if (d.go === 'learn') renderLearn(); show(d.go); return; }
    if (d.open === 'setup') { openSetup(); return; }
    if (d.sel !== undefined) { selectPerson(d.sel); return; }
    if (d.tri) { if (sel && !G.triage[sel]) { G.triage[sel] = d.tri; tick(1); $('#lclock').textContent = clockText(); updPins(); renderLookPanel(); save(); } return; }
    if (d.talk) { startTalk(d.talk); return; }
    if (d.deb) { renderDebrief(d.deb); return; }
    if (d.ch !== undefined) { pick(Number(d.ch)); return; }
    if (d.tool) { useTool(d.tool, t); return; }
    if (d.link) { pickLink(d.link); return; }
    switch (d.act) {
      case 'next': nextStep(); break;
      case 'retry': retry(); break;
      case 'tolink': renderLink(); break;
      case 'finish': finish(); break;
      case 'restart': { const tr = T.tries + 1; startTalk(T.p.id); T.tries = tr; break; }
      case 'court': sel = null; renderLook(); show('look'); break;
      case 'observe': if (G && Object.keys(G.triage).length) { continueTraining(); break; } if (!G) newGame(); sel = null; renderLook(); show('look'); break;
      case 'tobrief': openBrief(0); break;
      case 'brief': openBrief(0); break;
      case 'summary': renderSummary(); break;
      case 'copy': copyReport(t); break;
      case 'again': newGame(); pending = null; renderLook(); show('look'); break;
      default: break;
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#layer').innerHTML) { closeLayer(); return; }
    if (cur !== 'talk' || $('#layer').innerHTML || e.ctrlKey || e.metaKey || e.altKey) return;
    if (typing && (e.key === ' ' || e.key === 'Enter') && document.activeElement === $('#vn')) { e.preventDefault(); typing.fin(); return; }
    const idx = { a: 0, b: 1, c: 2, 1: 0, 2: 1, 3: 2 }[e.key.toLowerCase()];
    if (idx != null && T && !T.picked && !typing) { const b = $$('#t-acts .ch')[idx]; if (b) b.click(); }
  });

  $('#ver').textContent = S.version;
  applyCfg();
  window.SKVFM = { get state() { return { G, T, cfg, cur }; } }; /* read-only hook for tests */
}
