/* SayKventures FM engine: Look, Listen, Link, Debrief with living-still motion and, where they exist, video clips.
   Reads window.SKV from story.js and window.SKV_CLIPS from clips.js. Vanilla JS, no build step, no network calls
   beyond the game's own files. */
{
  'use strict';
  /* story data: the earthquake in story.js, other incidents in story-<id>.js; S is the incident being played */
  const BASE = window.SKV;
  const PACKS = Object.assign({ quake: { scenario: BASE.scenario, people: BASE.people } }, BASE.scenarios || {});
  let S = BASE;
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
    water: sv('<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>'),
    quiet_spot: sv('<path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H7v-2a2 2 0 0 0-4 0z"/><path d="M5 18v2M19 18v2"/>'),
    breathing: sv('<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>'),
    grounding: sv('<path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-6-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>'),
    silence: sv('<path d="M5 22h14M5 2h14M17 22v-4.17a2 2 0 0 0-.59-1.42L12 12l-4.41 4.41A2 2 0 0 0 7 17.83V22M7 2v4.17a2 2 0 0 0 .59 1.42L12 12l4.41-4.41A2 2 0 0 0 17 6.17V2"/>'),
    x: sv('<path d="M6 6l12 12M18 6L6 18"/>'),
    check: sv('<path d="M20 6 9 17l-5-5"/>'),
    alert: sv('<path d="M12 7v6M12 17h.01"/>'),
    arrow: sv('<path d="M5 12h14M12 5l7 7-7 7"/>'),
    chev: sv('<path d="M9 6l6 6-6 6"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>'),
    heart: sv('<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'),
    shield: sv('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
    cap: sv('<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>'),
    clip: sv('<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h6"/>'),
    wrench: sv('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'),
    link: sv('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'),
    sun: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
    lock: sv('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    sndOn: sv('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>'),
    sndOff: sv('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>')
  };
  const ART = {
    typhoon: '<svg class="art" viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" rx="14" fill="#1C3A5E"/><g fill="#2F5A8A"><circle cx="34" cy="30" r="14"/><circle cx="52" cy="26" r="16"/><circle cx="68" cy="32" r="12"/><rect x="22" y="30" width="56" height="14" rx="7"/></g><path d="M30 52l-6 12M44 52l-6 12M58 52l-6 12M72 52l-6 12" stroke="#9CC3F0" stroke-width="3" stroke-linecap="round"/><path d="M8 80c8-6 16-6 24 0s16 6 24 0 16-6 24 0" fill="none" stroke="#CFE3FF" stroke-width="3" stroke-linecap="round"/></svg>',
    fire: '<svg class="art" viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" rx="14" fill="#3A1F1A"/><g fill="rgba(255,246,233,.16)"><circle cx="30" cy="24" r="10"/><circle cx="44" cy="18" r="12"/><circle cx="60" cy="22" r="9"/></g><path d="M48 82c-14 0-22-9-22-20 0-10 7-16 11-24 2 6 5 9 9 11-1-9 3-17 10-22 0 10 14 18 14 33 0 13-9 22-22 22z" fill="#FF7A59"/><path d="M48 82c-7 0-11-5-11-11 0-5 4-9 6-13 2 4 4 6 7 7 0-5 3-9 6-11 1 6 6 10 6 17 0 7-6 11-14 11z" fill="#FFC55C"/></svg>'
  };
  const TRI_ICON = { medical: 'plus', pfa: 'heart', coping: 'eye' };
  const ROLE_ICON = { guard: 'shield', faculty: 'cap', admin: 'clip', facilities: 'wrench' };
  const TSHORT = { quiet_spot: 'Quiet spot', water: 'Water', breathing: 'Breathe', grounding: 'Grounding', silence: 'Sit nearby' };

  /* settings, kept only in this browser */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('skvfm.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('skvfm.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const cfg = { role: store.get('role', 'guard'), lang: store.get('lang', 'en'), meters: store.get('meters', true), motion: store.get('motion', !reduced), sound: store.get('sound', true) };
  const roleOf = () => {
    const r = S.roles.find((x) => x.id === cfg.role) || S.roles[0];
    const d = S.roleDesc && S.roleDesc[r.id];
    return d ? Object.assign({}, r, { desc: d }) : r;
  };
  /* incidents: the one picked in the brief or on the training page carries over to the other */
  const CAT = BASE.catalog || [{ id: 'quake', no: '01', kind: 'Earthquake', title: BASE.scenario.title, meta: BASE.scenario.sub, status: 'ready', img: 'look-court' }];
  const isReady = (id) => !!PACKS[id] && CAT.some((c) => c.id === id && c.status === 'ready');
  cfg.scen = isReady(store.get('scen', '')) ? store.get('scen', '') : (CAT.find((c) => isReady(c.id)) || CAT[0]).id;
  const scenOf = () => CAT.find((c) => c.id === cfg.scen) || CAT[0];
  /* each incident brings its own people, places, help stations and grounding lines, and keeps its own saved progress */
  function useScenario(id) {
    const pk = PACKS[id] || PACKS.quake, q = BASE.scenario;
    const sc = Object.assign({ look: 'look-court', place: 'Covered Court', spot: 'court', calm: 'The court is calmer.', needs: 'The court still needs you.', teaches: q.teaches || [] }, pk.scenario);
    sc.briefing = Object.assign({}, q.briefing, pk.scenario.briefing);
    const tools = {};
    Object.keys(BASE.tools).forEach((k) => { tools[k] = Object.assign({}, BASE.tools[k], (pk.tools || {})[k]); });
    S = Object.assign({}, BASE, { scenario: sc, people: pk.people, tools, grounding: pk.grounding || BASE.grounding, roleDesc: pk.roleDesc || null,
      stations: BASE.stations.map((x) => Object.assign({}, x, (pk.stations || {})[x.id])) });
  }
  useScenario(cfg.scen);
  const pickScen = (id) => {
    if (!isReady(id)) return false;
    if (id !== cfg.scen) { save(); stopTyping(); cfg.scen = id; useScenario(id); loadSave(); }
    store.set('scen', id);
    return true;
  };
  const briefs = new Set(store.get('briefs', store.get('briefSeen', false) ? ['quake'] : []));
  const markBrief = () => { if (!briefs.has(cfg.scen)) { briefs.add(cfg.scen); store.set('briefs', Array.from(briefs)); } };

  /* pictures not made yet: a labelled stand-in is drawn here until the file is added to img/ */
  const PHC = { quake: ['#2A3A42', '#0E1B22'], typhoon: ['#1F4068', '#0E1B22'], fire: ['#4A2A20', '#0E1B22'] };
  const PH = {};
  Object.keys(PACKS).forEach((sid) => {
    const pk = PACKS[sid];
    PH[pk.scenario.look || 'look-court'] = { scen: sid, kind: 'look', label: '' };
    pk.people.forEach((p) => {
      PH['seen-' + p.id] = { scen: sid, kind: 'seen', label: p.name };
      Object.keys(p.shots).forEach((k) => { PH[p.shots[k].img] = { scen: sid, kind: 'shot', label: p.name + (k === 'main' ? '' : ' · ' + k) }; });
      p.faces.forEach((f) => { PH['p-' + p.id + '-' + f] = { scen: sid, kind: 'face', label: f }; });
    });
  });
  function placeholder(name, map) {
    const m = PH[name] || { scen: cfg.scen, kind: /^p-/.test(name) ? 'face' : /^seen-/.test(name) ? 'seen' : 'shot', label: '' };
    const c = PHC[m.scen] || PHC.quake;
    const [W, H] = { look: [1200, 896], shot: [1600, 900], seen: [600, 800], face: [400, 400] }[m.kind];
    const ink = (o) => 'rgba(255,246,233,' + o + ')';
    const txt = (x, y, size, o, str, bold) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Atkinson Hyperlegible, Arial, sans-serif" font-size="' + size + '"' + (bold ? ' font-weight="700"' : '') + ' fill="' + ink(o) + '">' + esc(str) + '</text>';
    const who = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + ink(0.22) + '"/><path d="M' + (x - 1.8 * r) + ' ' + (y + 3 * r) + 'C' + (x - 1.8 * r) + ' ' + (y + 1.6 * r) + ' ' + (x - r) + ' ' + (y + 1.2 * r) + ' ' + x + ' ' + (y + 1.2 * r) +
      'C' + (x + r) + ' ' + (y + 1.2 * r) + ' ' + (x + 1.8 * r) + ' ' + (y + 1.6 * r) + ' ' + (x + 1.8 * r) + ' ' + (y + 3 * r) + 'Z" fill="' + ink(0.22) + '"/>';
    const file = 'img/' + name + '.webp';
    let body = '';
    if (m.kind === 'face') body = who(200, 128, 62) + txt(200, 318, 40, 0.92, m.label, true);
    else if (m.kind === 'seen') body = who(300, 240, 80) + txt(300, 590, 34, 0.75, 'Picture to come', true) + txt(300, 634, 22, 0.5, file); /* no name: names show only after your call */
    else if (m.kind === 'shot') body = who(800, 200, 72) + txt(800, 520, 46, 0.92, m.label, true) + txt(800, 574, 34, 0.7, 'Picture to come') + txt(800, 620, 26, 0.5, file);
    else {
      const art = (CAT.find((x) => x.id === m.scen) || {}).art;
      const glyph = (x, y, z) => (art && ART[art] ? '<svg x="' + x + '" y="' + y + '" width="' + z + '" height="' + z + '" viewBox="0 0 96 96">' + ART[art].replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</svg>' : '');
      if (map) { /* the Look scene: a faint grid, with the label low so the people markers stay clear */
        let grid = '';
        for (let x = 100; x < W; x += 100) grid += '<path d="M' + x + ' 18V' + (H - 18) + '" stroke="' + ink(0.05) + '" stroke-width="2"/>';
        for (let y = 96; y < H; y += 100) grid += '<path d="M18 ' + y + 'H' + (W - 18) + '" stroke="' + ink(0.05) + '" stroke-width="2"/>';
        body = grid + glyph(418, 776, 72) + '<text x="508" y="812" font-family="Atkinson Hyperlegible, Arial, sans-serif" font-size="30" font-weight="700" fill="' + ink(0.85) + '">Picture to come</text>' +
          '<text x="508" y="846" font-family="Atkinson Hyperlegible, Arial, sans-serif" font-size="21" fill="' + ink(0.5) + '">' + esc(file) + '</text>';
      } else body = (glyph(520, 250, 160) || who(600, 270, 60)) + txt(600, 486, 38, 0.85, 'Picture to come', true) + txt(600, 530, 26, 0.5, file);
    }
    const frame = m.kind === 'face' ? '' : '<rect x="18" y="18" width="' + (W - 36) + '" height="' + (H - 36) + '" rx="22" fill="none" stroke="' + ink(0.2) + '" stroke-width="3" stroke-dasharray="14 12"/>';
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#g)"/>' + frame + body + '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  const srcOf = (im) => (im.dataset.ph ? IMG(im.dataset.ph) : im.getAttribute('src'));
  const setSrc = (im, src) => { if (srcOf(im) === src) return false; delete im.dataset.ph; im.setAttribute('src', src); return true; };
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
  const ring = (n, of, col) => '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,246,233,.15)" stroke-width="4"/>' +
    '<circle cx="20" cy="20" r="16" fill="none" stroke="' + col + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + (of ? (n / of * 100.5).toFixed(1) : 0) + ' 101" transform="rotate(-90 20 20)"/></svg><em>' + n + '/' + of + '</em>';

  /* game state */
  let G = null; // whole scenario
  let T = null; // current conversation
  let sel = null; // person selected in Look
  let cur = 'start';
  let lastPlay = 'look';
  const newGame = () => { G = { min: 0, triage: {}, res: {}, started: [], trans: [] }; T = null; sel = null; lastPlay = 'look'; save(); };
  /* progress is saved in this browser so a player can continue after leaving */
  /* the earthquake keeps the original save slot; every other incident has its own */
  const saveKey = (id) => { const k = id || cfg.scen; return k === 'quake' ? 'save' : 'save.' + k; };
  function save() {
    if (!G) return;
    const t = T && !T.done ? { pid: T.p.id, node: T.node, d: T.d, t: T.t, d0: T.d0, t0: T.t0, loc: T.loc, used: T.used, path: T.path, tools: T.tools, hist: T.hist,
      esc: T.esc, late: T.late, tries: T.tries, shot: T.shot, face: T.face, picked: T.picked ? T.picked.id : null, link: T.link, linkV: T.linkV || null, notalk: !!T.notalk } : null;
    store.set(saveKey(), { v: 1, at: Date.now(), view: lastPlay, G, T: t });
  }
  let pending = null;
  function loadSave() {
    G = null; T = null; sel = null; pending = null; lastPlay = 'look';
    const s = store.get(saveKey(), null);
    if (s && s.v === 1 && s.G && s.G.triage) { G = s.G; pending = s; }
  }
  loadSave();
  /* progress for any incident, for the incident cards */
  function progOf(id) {
    const pk = PACKS[id], total = pk ? pk.people.length : 0;
    let g = id === cfg.scen ? G : null;
    if (id !== cfg.scen) { const s = store.get(saveKey(id), null); if (s && s.v === 1 && s.G && s.G.triage) g = s.G; }
    return { started: !!(g && Object.keys(g.triage).length), done: g && pk ? pk.people.filter((p) => g.res[p.id]).length : 0, total };
  }
  const clockText = () => {
    const [h, m] = S.scenario.clock;
    const t = h * 60 + m + (G ? G.min : 0);
    const hh = Math.floor(t / 60) % 24, mm = t % 60;
    return ((hh + 11) % 12 + 1) + ':' + String(mm).padStart(2, '0') + (hh >= 12 ? ' PM' : ' AM');
  };
  const tick = (n) => { G.min += n; $('#clock').textContent = clockText(); };
  /* skip marks Listen as not needed, for people you only look at and link */
  const prog = (step, skip) => ['Look', 'Listen', 'Link', 'Debrief'].map((n, i) => '<div class="' + (skip && i === 1 ? 'skip' : i < step ? 'done' : i === step ? 'on' : '') + '"><i></i>' + n + '</div>').join('');
  const label = (p) => (G && G.triage[p.id] ? p.short : p.tag);
  const AI = '<span class="ai">AI-generated</span>';
  const VIEWS = ['start', 'scen', 'learn', 'lesson', 'brief', 'look', 'talk', 'link', 'debrief', 'summary', 'about', 'credits'];

  function show(v) {
    cur = v;
    VIEWS.forEach((x) => { $('#v-' + x).hidden = x !== v; });
    const playing = ['look', 'talk', 'link', 'debrief'].includes(v);
    $('#b-guide').hidden = !playing;
    $('#home-bg').hidden = v !== 'start';
    document.body.classList.toggle('home-on', v === 'start');
    $('#clock').hidden = !playing;
    if (G) $('#clock').textContent = clockText();
    $('#b-trans').hidden = !(G && G.trans.length && playing);
    if (v !== 'talk' && typing) typing.fin();
    if (v !== 'talk') talkReel.pause();
    if (lookReel) { if (v === 'look') lookReel.resume(); else lookReel.pause(); }
    $('#b-home').hidden = v === 'start';
    if (playing || v === 'summary') { lastPlay = v; save(); }
    if (v === 'start') renderSetSum();
    if (v === 'scen') renderScen();
    const el = $('#v-' + v); el.classList.remove('view'); void el.offsetWidth; el.classList.add('view');
    toTop();
  }

  function applyCfg() {
    document.documentElement.classList.toggle('nomo', !cfg.motion);
    document.body.classList.toggle('nometer', !cfg.meters);
    renderSetSum();
  }
  /* where the continue card picks up */
  function contWhere() {
    let pid = null, view = lastPlay, face = null;
    if (pending) { view = pending.view; if (pending.T) { pid = pending.T.pid; face = pending.T.face; } }
    else if (T && !T.done) { pid = T.p.id; face = T.face; }
    const p = pid && P(pid);
    if (p && view === 'talk') return { title: 'Talking with ' + p.short, img: IMG('p-' + p.id + '-' + (face || p.faces[0])) };
    if (p && view === 'link') return { title: (p.talk === false && p.triage === 'coping' ? 'Checking in with ' : 'Linking ') + p.short + (p.talk === false && p.triage === 'coping' ? '' : ' to help'), img: IMG('seen-' + p.id) };
    if (view === 'debrief' || view === 'summary') return { title: 'Your debrief is ready', img: 'img/logo-emblem.webp' };
    return { title: 'Scanning the scene', img: IMG(S.scenario.look) };
  }
  /* the home photo and its two pulsing markers follow the selected incident */
  function homeBg() {
    const hb = $('#home-bg'), im = $('#home-bg .hb-photo img');
    if (setSrc(im, IMG(S.scenario.look))) hb.classList.remove('nophoto');
    hb.style.setProperty('--glow', (PHC[cfg.scen] || PHC.quake)[0]);
    const pg = S.scenario.pings || [];
    $$('#home-bg .ping').forEach((el, i) => { el.hidden = !pg[i]; if (pg[i]) { el.style.left = pg[i][0] + '%'; el.style.top = pg[i][1] + '%'; } });
  }
  let restartArmed = false;
  function renderSetSum() {
    $('#setsum').innerHTML = [roleOf().label, cfg.lang === 'tl' ? 'Taglish' : 'English', cfg.meters ? 'Training mode' : 'Field mode', cfg.motion ? 'Full motion' : 'Reduced motion']
      .map((x) => '<span>' + esc(x) + '</span>').join('');
    const inProgress = !!(G && Object.keys(G.triage).length > 0);
    const total = S.people.length, doneN = G ? S.people.filter((p) => G.res[p.id]).length : 0;
    const sc = scenOf();
    $('#hero-k').textContent = 'Scenario ' + sc.no + ' · ' + sc.kind;
    $('#hero-t').textContent = sc.title;
    const w = inProgress ? contWhere() : { title: sc.title, img: IMG(sc.img || S.scenario.look) };
    $('#b-begin b').textContent = inProgress ? 'Continue training' : 'Start training';
    $('#cont-t').textContent = w.title;
    $('#cont-m').textContent = inProgress ? 'Pick up where you left off · ' + doneN + ' of ' + total + ' people checked' : sc.kind + ' at the ' + S.scenario.place + ' · ' + total + ' people to check';
    setSrc($('#cont-img'), w.img);
    homeBg();
    $('#cont-ring').style.setProperty('--cd', (doneN / total * 220).toFixed(1));
    $('#b-restart').hidden = !inProgress; $('#b-restart').textContent = 'Start the training over'; restartArmed = false;
    const n = LSN.lessons.length, done = LSN.lessons.filter((l) => lessonsDone.has(l.id)).length;
    $('#b-learn span').textContent = 'Four short lessons' + (done ? ' · ' + done + ' of ' + n + ' done' : '');
    $('#learn-ring').innerHTML = ring(done, n, '#FFC55C');
    const seen = briefs.has(cfg.scen);
    $('#b-brief span').textContent = sc.kind + (seen ? ' brief read · open it again any time' : ' · what happened, your role, who you noticed');
    $('#b-train span').textContent = 'Selected: ' + sc.kind + ' · ' + CAT.filter((c) => isReady(c.id)).length + ' of ' + CAT.length + ' ready';
    const bm = $('#brief-mark'); bm.className = 'mr' + (seen ? ' ok' : ''); bm.innerHTML = seen ? ICON.check : ICON.chev;
  }
  /* the incident list, shared by the training page and the incident brief */
  function scenCards(mode) {
    const card = (c) => {
      const on = c.id === cfg.scen, pr = progOf(c.id);
      const prog = mode === 'train'
        ? '<span class="sprog"><i class="bar"><i style="width:' + (pr.total ? pr.done / pr.total * 100 : 0).toFixed(0) + '%"></i></i><span>' + (pr.started ? pr.done + ' of ' + pr.total + ' people checked' : 'Not started yet') + '</span></span>'
        : '<span class="sprog"><span>' + (briefs.has(c.id) ? 'Brief read' : 'Four short cards') + '</span></span>';
      const cta = mode === 'train' ? (pr.started ? 'Continue' : 'Start') : 'Read the brief';
      return '<button class="scard ready' + (on ? ' sel' : '') + '" data-scen="' + c.id + '" data-mode="' + mode + '" aria-pressed="' + on + '">' +
        '<span class="sph"><img src="' + IMG(c.img || 'look-court') + '" alt=""><span class="schips"><i class="chip-ready">Ready</i>' + (on ? '<i class="chip-sel">Selected</i>' : '') + '</span>' + (c.people ? '<i class="chip-n">' + esc(c.people) + '</i>' : '') +
        '<span class="sti"><i class="kick">Scenario ' + esc(c.no) + ' · ' + esc(c.kind) + '</i><b>' + esc(c.title) + '</b></span></span>' +
        '<span class="sbody"><span class="smeta">' + esc(c.meta) + '</span>' + (c.note ? '<span class="snote">' + ICON.eye + esc(c.note) + '</span>' : '') + prog + '<i class="scta"><span>' + cta + '</span>' + ICON.arrow + '</i></span></button>';
    };
    const soon = (c) => '<div class="scard soon" aria-disabled="true">' + (ART[c.art] || '') + '<span class="stx"><i class="soonchip">Coming soon</i><b>' + esc(c.title) + '</b><span>' + esc(c.meta) + '</span></span><span class="lock">' + ICON.lock + '</span></div>';
    const soonList = CAT.filter((c) => !isReady(c.id));
    return CAT.filter((c) => isReady(c.id)).map(card).join('') +
      (soonList.length ? '<div class="sect"><span>Coming soon</span><span>' + soonList.length + ' in development</span></div>' + soonList.map(soon).join('') : '');
  }
  function renderScen() {
    $('#v-scen').innerHTML = '<div class="scen"><div class="shead"><p class="kick">Training</p><h1>Choose a scenario</h1><p class="lead">Three campus emergencies, each built on the same Look, Listen and Link steps. Pick any one; each keeps its own progress.</p></div>' +
      scenCards('train') + '<p class="fine center">Your progress is saved on this device. The incident you pick here or in the incident brief carries over to the other.</p></div>';
  }

  /* LEARN: the four PFA lessons and the pocket guide */
  let curLesson = null, qPick = null;
  const lcard = (l) => '<button class="lcard' + (lessonsDone.has(l.id) ? ' done' : '') + '" data-lesson="' + l.id + '"><span class="lnum">' + esc(l.number) + '</span><span><b>' + esc(L(l.title)) + '</b><em>' + esc(L(l.subtitle)) + '</em></span><span class="ltime">' + (lessonsDone.has(l.id) ? 'Done' : esc(l.duration)) + '</span></button>';
  function renderLearn() {
    const n = LSN.lessons.length, d = LSN.lessons.filter((l) => lessonsDone.has(l.id)).length;
    $('#v-learn').innerHTML = '<div class="learn"><div class="lhead"><p class="kick">Part one</p><h1>Learning module</h1><p class="lead">Four short lessons for mental wellness-centered campus response, drawn from the principles of psychological first aid (PFA). Each one ends with a quick check.</p><p class="hint">These lessons introduce the basics. They are not formal PFA training or a certification.</p>' +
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
    if (bstep < 0) {
      $('#v-brief').innerHTML = '<div class="brief pick"><div class="bhead"><div><p class="kick">Incident brief</p><h1>Choose an incident</h1></div></div>' +
        '<p class="lead">Pick the incident to read about. Your choice carries over to Training, so you practice the same scenario you read.</p>' +
        '<div class="scen">' + scenCards('brief') + '</div></div>';
      return;
    }
    const B = S.scenario.briefing, r = roleOf(), sc = scenOf();
    const intro = r.intro[cfg.lang] || r.intro.en;
    const cards = [
      () => '<section class="bcard split"><div class="stage court" aria-hidden="true"><div class="cam" style="--z:1.06;--fx:45%;--fy:55%"><div class="sway" style="--sd:13s;--sa:.25%"><img class="shot on" src="' + IMG(S.scenario.look) + '" alt=""></div></div><div class="vig"></div>' + AI + '</div>' +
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
    if (last) markBrief();
    const going = G && Object.keys(G.triage).length > 0;
    $('#v-brief').innerHTML = '<div class="brief"><div class="bhead"><div><p class="kick">Scenario ' + esc(sc.no) + ' · ' + esc(sc.kind) + '</p><h1>Incident brief</h1></div><span class="lbl">' + (bstep + 1) + ' of ' + BN + '</span></div>' +
      cards[bstep]() + '<div class="bnav"><button class="btn sec" data-bstep="-1">' + (bstep === 0 ? 'All incidents' : 'Back') + '</button><span class="dots" aria-hidden="true">' +
      Array.from({ length: BN }, (_, i) => '<i class="' + (i === bstep ? 'on' : '') + '"></i>').join('') + '</span>' +
      (last ? '<button class="btn" data-act="observe">' + (going ? 'Back to training' : 'Start training') + '</button>' : '<button class="btn" data-bstep="1">Next</button>') + '</div></div>';
  }
  function openBrief(step) { bstep = step == null ? -1 : step; renderBrief(); show('brief'); }

  /* FULL MOTION: video clips made from the storyboard (clips.js, prepared by tools/clip-prep.py) play over the stills.
     A speaking clip says its line once, then holds its last frame under the living-still motion, so nobody repeats
     a line while you choose. A silent loop (the Look scene) repeats, with a short dissolve at the seam. Each new clip
     dissolves in over the one before it, so the beats flow into each other with no cut. With no clip for a moment,
     or with reduced motion, the living still plays on its own. */
  const CLIPS = window.SKV_CLIPS || {};
  const canVideo = (() => { try { return !!document.createElement('video').canPlayType('video/mp4; codecs="avc1.64001F, mp4a.40.2"'); } catch (e) { return false; } })();
  const clipOf = (key) => (canVideo && cfg.motion && key && (CLIPS[cfg.scen] || {})[key]) || null;
  const clipsOf = (pid) => Object.keys(CLIPS[cfg.scen] || {}).filter((k) => k.indexOf(pid + '.') === 0);
  const FADE = 600;
  const halt = (v) => { if (v.getAttribute('src')) { try { v.pause(); } catch (e) { /* not loaded */ } } };
  function reel(box, before) {
    const V = [0, 1].map(() => {
      const v = document.createElement('video');
      v.className = 'shot clip'; v.muted = true; v.preload = 'auto'; v.playsInline = true;
      v.setAttribute('playsinline', ''); v.setAttribute('disablepictureinpicture', ''); v.setAttribute('aria-hidden', 'true');
      box.insertBefore(v, before || null);
      return v;
    });
    const R = { key: null, clip: null, v: null, sound: true, blocked: false, onChange: null };
    let gen = 0, seam = null, rest = null, ramp = null, next = null;
    const file = (c) => c.src + '.mp4';
    const load = (v, c) => { if (v.getAttribute('src') !== file(c)) v.setAttribute('src', file(c)); };
    const other = (v) => (v === V[0] ? V[1] : V[0]);
    const stop = () => { clearInterval(seam); seam = null; clearInterval(ramp); ramp = null; next = null; };
    const told = () => { if (R.onChange) R.onChange(); };
    /* the new layer dissolves in on top; the old one rests underneath once it is covered */
    function lift(v, g) {
      if (g !== gen) return;
      const old = R.v && R.v !== v ? R.v : null;
      V.forEach((x) => x.classList.toggle('top', x === v));
      v.classList.add('on');
      R.v = v; next = null;
      if (old) { clearTimeout(rest); rest = later(() => { if (R.v === old) return; old.classList.remove('on'); halt(old); }, FADE + 80); }
    }
    function start(v, c, g) {
      load(v, c);
      try { v.currentTime = 0; } catch (e) { /* not loaded yet */ }
      v.volume = c.vol == null ? 1 : c.vol;
      v.muted = !R.sound;
      v.onplaying = () => { v.onplaying = null; lift(v, g); };
      const p = v.play();
      if (p && p.then) p.then(() => { if (g === gen && !v.muted && R.blocked) { R.blocked = false; told(); } }, (e) => {
        if (g !== gen || !e || e.name !== 'NotAllowedError' || v.muted) return;
        /* the browser wants a tap before it plays sound: carry on muted and offer the tap */
        R.blocked = true; v.muted = true;
        const q = v.play(); if (q && q.catch) q.catch(() => {});
        told();
      });
      if (TEST) lift(v, g);
    }
    function loopIt(c, g) {
      let warm = false;
      seam = setInterval(() => {
        const v = R.v;
        if (g !== gen || next || !v || v.paused) return;
        const d = v.duration || c.dur;
        if (!warm && v.currentTime > 2 && !other(v).classList.contains('on')) { load(other(v), c); warm = true; }
        if (d && v.currentTime >= d - 0.75) { next = other(v); start(next, c, g); warm = false; }
      }, 100);
    }
    R.play = (key, c, o) => {
      o = o || {};
      stop();
      const g = ++gen;
      if (R.v) R.v.muted = true;
      const v = R.v ? other(R.v) : V[0];
      R.key = key; R.clip = c; R.sound = !!o.sound;
      v.onended = () => { if (g === gen && R.v === v && o.onEnd) o.onEnd(); };
      v.onerror = () => { if (g === gen) { R.clear(); if (o.onEnd) o.onEnd(); } };
      start(v, c, g);
      if (c.loop) loopIt(c, g);
      return v;
    };
    /* fade the voice out and hold the frame where it is */
    R.hush = (ms) => {
      const v = R.v; if (!v || v.paused || v.ended) return;
      clearInterval(ramp);
      if (v.muted || TEST || !ms) { halt(v); return; }
      const v0 = v.volume; let i = 0;
      ramp = setInterval(() => {
        i += 1;
        try { v.volume = Math.max(0, v0 * (1 - i / 8)); } catch (e) { /* the volume is fixed on some phones */ }
        if (i >= 8) { clearInterval(ramp); ramp = null; halt(v); v.volume = v0; }
      }, ms / 8);
    };
    /* back to the living still */
    R.clear = (instant) => {
      stop(); clearTimeout(rest); gen += 1;
      R.key = null; R.clip = null; R.v = null;
      V.forEach((v) => { v.muted = true; v.classList.remove('top'); if (instant) v.classList.add('cut'); v.classList.remove('on'); });
      if (instant) { void box.offsetWidth; V.forEach((v) => { v.classList.remove('cut'); halt(v); }); return; }
      const g = gen;
      later(() => { if (g === gen) V.forEach(halt); }, FADE + 80);
    };
    R.pause = () => { stop(); V.forEach(halt); };
    R.resume = () => { if (!R.clip || !R.clip.loop || !R.v) return; const p = R.v.play(); if (p && p.catch) p.catch(() => {}); loopIt(R.clip, gen); };
    R.setSound = (on) => { R.sound = on; if (R.v) R.v.muted = !on; if (on && R.blocked) { R.blocked = false; told(); } };
    R.destroy = () => { R.clear(true); V.forEach((v) => { if (v.getAttribute('src')) { v.removeAttribute('src'); try { v.load(); } catch (e) { /* gone */ } } v.remove(); }); };
    return R;
  }
  const talkReel = reel($('#kbw'));
  let lookReel = null;
  /* the next clips are fetched while the player reads, so each one is ready when it is needed */
  const warmed = new Map();
  function warm(keys) {
    keys.forEach((k) => {
      const c = clipOf(k); if (!c || warmed.has(c.src)) return;
      const v = document.createElement('video');
      v.muted = true; v.preload = 'auto'; v.setAttribute('src', c.src + '.mp4');
      warmed.set(c.src, v);
    });
    while (warmed.size > 6) { const k = warmed.keys().next().value; warmed.get(k).removeAttribute('src'); warmed.delete(k); }
  }
  /* clip names follow the storyboard: <person>.<beat>, <person>.<closing beat>.<version>, <person>.walk */
  const keysAt = (p, id) => { const n = p.nodes[id]; if (!n) return []; return n.end ? n.variants.map((x, i) => p.id + '.' + id + '.' + (i + 1)) : [p.id + '.' + id]; };
  const nextKeys = (p, id) => { const n = p.nodes[id] || {}; return n.choices ? [].concat(...n.choices.map((c) => keysAt(p, c.next)), [p.id + '.walk']) : []; };
  function updSound() {
    const b = $('#b-sound');
    b.hidden = !(canVideo && cfg.motion && T && T.p && clipsOf(T.p.id).length);
    const ask = talkReel.blocked && cfg.sound;
    b.classList.toggle('ask', ask);
    b.setAttribute('aria-pressed', String(cfg.sound && !ask));
    b.setAttribute('aria-label', ask ? 'Tap to hear the voices' : cfg.sound ? 'Sound on. Tap to mute' : 'Sound off. Tap to turn on');
    b.title = b.getAttribute('aria-label');
    b.innerHTML = cfg.sound && !ask ? ICON.sndOn : ICON.sndOff;
  }
  talkReel.onChange = updSound;

  /* LOOK: with a clip, the stage takes the clip's 16:9 band of the picture and the markers move into it */
  let band = null;
  const yb = (y) => (band ? (y - band[0]) / band[1] * 100 : y);
  function renderLook() {
    if (lookReel) { lookReel.destroy(); lookReel = null; }
    const lc = clipOf('look');
    band = lc && lc.band ? lc.band : null;
    const v = $('#v-look');
    v.innerHTML = '<div class="prog">' + prog(0) + '</div><div class="grid2"><div class="stcol"><div class="stage court' + (lc ? ' vid' : '') + '" id="court">' +
      '<div class="cam" id="lcam"><div class="sway" style="--sd:12s;--sa:.22%"><div class="kbw"><img class="shot on" src="' + IMG(S.scenario.look) + '" alt="' + esc(S.scenario.lookAlt || S.scenario.place) + '">' +
      S.people.map((p, i) => '<button class="pin' + (p.pin.x > 70 ? ' r' : p.pin.x < 20 ? ' l' : '') + '" style="--x:' + p.pin.x + '%;--y:' + +yb(p.pin.y).toFixed(1) + '%" data-sel="' + p.id + '"><i class="rt" aria-hidden="true"></i><b>' + (i + 1) + '</b><span></span></button>').join('') +
      '</div></div></div><div class="vig"></div><i class="scanline" aria-hidden="true"></i>' + AI + '<div class="chip tl"><span><small id="lclock">' + clockText() + '</small>' + esc(S.scenario.place) + '</span></div></div></div>' +
      '<div class="panel" id="lpanel"></div></div>';
    if (lc) { lookReel = reel($('#court .kbw'), $('#court .pin')); lookReel.play('look', lc, { sound: cfg.sound }); }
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
    if (p) { c.style.setProperty('--fx', p.zoom.x + '%'); c.style.setProperty('--fy', +yb(p.zoom.y).toFixed(1) + '%'); c.style.setProperty('--z', narrow() ? 2.2 : 2); }
    else c.style.setProperty('--z', 1);
    $('#court').classList.toggle('zoomed', !!p);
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
    const doneN = S.people.filter((q) => G.res[q.id]).length;
    if (!p) {
      el.innerHTML = '<div class="box"><p class="kick">Look · ' + doneN + ' of ' + S.people.length + ' checked</p><h2>Scan the scene</h2><p>' + esc(S.scenario.briefing.lookHint) + '</p><div class="row"><button class="lnk" data-act="brief">Read the incident brief</button></div></div>' +
        '<div class="plist">' + S.people.map((q, i) => '<button class="pbtn' + (G.res[q.id] ? ' done' : '') + '" data-sel="' + q.id + '"><span class="n">' + (G.res[q.id] ? ICON.check : (i + 1)) + '</span><span>' + esc(label(q)) + '<em>' + esc(status(q)) + '</em></span>' + ICON.chev + '</button>').join('') + '</div>' +
        (allDone ? '<div class="row"><button class="btn" data-act="summary">See your scene report</button></div>' : '');
      return;
    }
    const idx = S.people.indexOf(p);
    const call = G.triage[p.id], done = G.res[p.id];
    let foot = '';
    const only = p.talk === false; /* look and link only: no conversation for this person */
    if (call && done) foot = '<p class="hint">Done: ' + esc(outcome(done).label) + '.</p><div class="row"><button class="btn sec" data-deb="' + p.id + '">See debrief</button>' +
      (only ? '<button class="lnk" data-linkonly="' + p.id + '">Do this again</button>' : '<button class="lnk" data-talk="' + p.id + '">Talk again</button>') + '</div>';
    else if (call) foot = only ? '<button class="btn wide" data-linkonly="' + p.id + '">' + (p.triage === 'coping' ? 'Check in with ' : 'Get help for ') + esc(p.short) + ICON.arrow + '</button>'
      : '<button class="btn wide" data-talk="' + p.id + '">Talk to ' + esc(p.short) + ICON.arrow + '</button>';
    el.innerHTML = '<div class="box"><div class="lsh"><img class="seenth" src="img/seen-' + p.id + '.webp" alt=""><div><p class="kick">Person ' + (idx + 1) + ' of ' + S.people.length + '</p><h2>' + esc(call ? p.name : p.tag) + '</h2><p class="hint">' + esc(call ? p.role : p.seen) + '</p></div><button class="lnk back" data-sel="">Back to the ' + esc(S.scenario.spot) + '</button></div>' +
      '<p class="lbl">What you notice</p><ul class="cues">' + p.cues.map((c, i) => '<li style="animation-delay:' + (call ? 0 : 0.5 + i * 0.45) + 's">' + ICON.eye + '<span>' + esc(c) + '</span></li>').join('') + '</ul>' +
      '<p class="lbl">Your call</p><div class="tri" role="group" aria-label="Your call">' + Object.keys(S.triage).map((k) => '<button class="t-' + k + '" data-tri="' + k + '" aria-pressed="' + (call === k) + '"' + (call ? ' disabled' : '') + '><i>' + ICON[TRI_ICON[k]] + '</i><span>' + esc(S.triage[k]) + '</span></button>').join('') + '</div>' +
      (call ? triFb(p, call) : '') + foot + '</div>';
  }
  function triFb(p, call) {
    const ok = call === p.triage;
    return '<div class="fb ' + (ok ? 'good' : 'bad') + '"><h3>' + (ok ? 'Good read' : 'Look again') + '</h3><p>' + esc(p.triageFb[call]) + '</p>' +
      (ok ? '' : '<p class="hint">Best call: ' + esc(S.triage[p.triage]) + '</p>') + '</div>';
  }
  function selectPerson(id) {
    sel = id || null; updPins(); renderLookPanel(); applyLookCam();
    if (sel && P(sel).talk !== false) warm(keysAt(P(sel), P(sel).start));
    if (sel && narrow()) toTop();
  }

  /* LISTEN: the living still above, the conversation below */
  let typing = null;
  function stopTyping() { if (typing) { clearInterval(typing.timer); typing = null; } }
  const scrollThread = () => {
    const v = $('#vn'); if (!v) return;
    v.scrollTop = v.scrollHeight;
    if (window.requestAnimationFrame) requestAnimationFrame(() => { v.scrollTop = v.scrollHeight; });
  };
  /* with a speaking clip (sync: the video and when the speech starts and ends), the words keep pace with the voice;
     if the clip stalls or cannot play, the typing carries on by itself */
  function typeLine(text, done, sync) {
    stopTyping();
    const el = $('#t-line'), bar = $('#t-beat');
    $('#t-live').textContent = text;
    if (!cfg.motion || TEST) { el.textContent = text; bar.style.width = '100%'; scrollThread(); done(); return; }
    let i = 0, finished = false, own = !sync;
    const t0 = Date.now(), N = text.length;
    const fin = () => { if (finished) return; finished = true; stopTyping(); el.textContent = text; bar.style.width = '100%'; scrollThread(); done(); };
    el.textContent = ''; bar.style.width = '0%';
    typing = { fin, timer: setInterval(() => {
      if (!own) {
        const v = sync.v, ct = v.currentTime || 0, wait = Date.now() - t0;
        if (v.error || v.ended || (v.paused && wait > 600) || (ct === 0 && wait > 2500)) own = true;
        else i = Math.max(i, Math.floor(N * Math.min(1, Math.max(0, (ct - sync.a) / Math.max(0.5, sync.b - sync.a)))));
      }
      if (own) i += 2;
      if (i >= N) { fin(); return; }
      el.innerHTML = esc(text.slice(0, i)) + '<span class="caret"></span>'; bar.style.width = (i / N * 100).toFixed(1) + '%';
    }, 32) };
  }
  function addEl(cls, html, turn) {
    const el = document.createElement('div');
    el.className = cls + ' msg'; el.innerHTML = html;
    if (turn != null) el.dataset.turn = String(turn);
    $('#t-thread').appendChild(el); scrollThread();
    return el;
  }
  function addNpc(text, face) {
    const old = $('#t-line'); if (old) old.removeAttribute('id');
    const p = T.p;
    const el = addEl('npc speaking', '<img src="' + IMG('p-' + p.id + '-' + (face || T.face || p.faces[0])) + '" alt=""><div class="bub"><span class="who2">' + esc(p.short) + '<i class="wv" aria-hidden="true"><i></i><i></i><i></i></i></span><p class="line"></p></div>');
    const ln = el.querySelector('.line'); ln.id = 't-line'; ln.textContent = text || '';
    return el;
  }
  const addYou = (text, turn) => addEl('you', '<b>You · ' + esc(roleOf().label) + '</b>' + esc(text), turn);
  function addNarr(text) {
    const old = $('#t-note'); if (old) old.removeAttribute('id');
    const el = addEl('narr', ICON.eye + '<span>' + esc(text) + '</span>');
    el.id = 't-note';
    return el;
  }
  function addCoach(c, turn) {
    addEl('fb coach ' + (c.good ? 'good' : 'bad'), '<div class="chd"><span class="cic">' + (c.good ? ICON.check : ICON.alert) + '</span><div><p class="kick2">Coach · ' + (c.good ? 'That helped' : 'That made it harder') + '</p><h3>' + esc(c.label) + '</h3></div><button class="why" data-why aria-expanded="false">Why?</button></div>' +
      '<div class="deltas"><span>Distress ' + sign(c.d) + '</span><span>Trust ' + sign(c.t) + '</span></div><p class="whyt">' + esc(c.fb) + '</p>', turn);
  }
  /* the conversation so far, rebuilt from the transcript after a reload */
  function rebuildThread(skipLastNpc) {
    $('#t-thread').innerHTML = '';
    const tr = G.trans; let s = 0;
    for (let i = tr.length - 1; i >= 0; i--) if (tr[i].k === 'sep') { s = i + 1; break; }
    let items = tr.slice(s);
    if (skipLastNpc) for (let i = items.length - 1; i >= 0; i--) if (items[i].k === 'npc') { items = items.slice(0, i).concat(items.slice(i + 1)); break; }
    items.forEach((x) => {
      if (x.k === 'npc') addNpc(x.text).classList.remove('speaking');
      else if (x.k === 'me') addYou(x.text);
      else addNarr(x.text);
    });
  }
  function setCam(fx, fy, z, instant) {
    const c = $('#cam');
    if (instant) c.style.transition = 'none';
    c.style.setProperty('--fx', fx + '%'); c.style.setProperty('--fy', fy + '%'); c.style.setProperty('--z', z);
    if (instant) { void c.offsetWidth; c.style.transition = ''; }
  }
  /* the camera leans in less on a clip, which already moves */
  const zIn = () => (cfg.motion ? (talkReel.clip ? 1.2 : 1.42) : 1.15);
  const zMid = () => (cfg.motion ? (talkReel.clip ? 1.06 : 1.14) : 1.1);
  const shotKey = (n) => (n.shot && typeof n.shot === 'object' ? n.shot[T.loc] : n.shot);
  const focus = () => T.p.shots[T.shot];
  function setShot(k) {
    const sh = T.p.shots[k]; if (!sh) return;
    T.shot = k;
    const a = $('#shA'), b = $('#shB');
    const now = a.classList.contains('on') ? a : (b.classList.contains('on') ? b : null);
    const src = IMG(sh.img);
    if (now && srcOf(now) === src) return;
    const nxt = now === a ? b : a;
    let swapped = false;
    const swap = () => { if (swapped) return; swapped = true; nxt.classList.add('on'); if (now) now.classList.remove('on'); };
    nxt.onload = swap; nxt.onerror = swap;
    delete nxt.dataset.ph; nxt.setAttribute('src', src);
    nxt.alt = T.p.name + ', ' + (sh.place || T.p.place);
    if (nxt.complete && nxt.naturalWidth) swap();
    later(swap, 2500);
  }
  function setFace(f) {
    if (!f) return;
    T.face = f;
    const a = $('#poA'), b = $('#poB');
    const src = IMG('p-' + T.p.id + '-' + f);
    const now = a.classList.contains('on') ? a : (b.classList.contains('on') ? b : null);
    if (now && srcOf(now) === src) return;
    const nxt = now === a ? b : a;
    delete nxt.dataset.ph; nxt.setAttribute('src', src); nxt.alt = T.p.short + ' looks ' + f;
    nxt.classList.add('on'); if (now) now.classList.remove('on');
  }
  function setPlace() {
    const sh = focus();
    $('#t-place').innerHTML = '<span><small>' + clockText() + '</small>' + esc((sh && sh.place) || T.p.place) + '</span>';
  }
  function updMeters() {
    const d = T.d, t = T.t, col = d >= 70 ? '#7C9BE0' : '#FFC55C';
    $('#m-d').textContent = d; $('#m-t').textContent = t;
    $('#m-db').style.width = d + '%'; $('#m-db').style.background = col; $('#m-tb').style.width = t + '%';
    const r = $('#t-ring'); r.style.setProperty('--rd', (175.9 * d / 100).toFixed(1)); r.style.setProperty('--rc', col);
    /* the scene runs cool and stormy while someone is distressed, and warms as they settle */
    $('#tint').style.setProperty('--tint', d >= 85 ? 'rgba(30,50,120,.42)' : d >= 70 ? 'rgba(46,78,150,.26)' : d >= 50 ? 'rgba(255,170,90,.08)' : 'rgba(255,180,90,.18)');
    const k = d / 100; /* tension drives the handheld sway, the vignette and the breathing of the portrait */
    $('#sway').style.setProperty('--sd', (9.5 - 6.5 * k).toFixed(2) + 's');
    $('#sway').style.setProperty('--sa', (0.22 + 0.7 * k).toFixed(2) + '%');
    $('#vig').style.setProperty('--vo', (0.22 + 0.38 * k).toFixed(2));
    $('#por').style.setProperty('--bd', (5.2 - 3.4 * k).toFixed(2) + 's');
  }
  function note(txt) { if (txt) addNarr(txt); }
  function preload(p) {
    Object.values(p.shots).forEach((s) => { const i = new Image(); i.src = IMG(s.img); });
    p.faces.forEach((f) => { const i = new Image(); i.src = IMG('p-' + p.id + '-' + f); });
  }

  /* distress at the top ends the talk; people with escFrom only walk away if it happens again at that moment */
  const mustEsc = () => T.d >= 98 && (!T.p.escFrom || T.p.escFrom.includes(T.node));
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
  /* people with no conversation in this incident: you look, make your call, then link them to help */
  function startLinkOnly(id) {
    const p = P(id);
    if (!G.started.includes(id)) G.started.push(id);
    const late = p.triage === 'medical' && !G.res[id] ? Object.keys(G.res).filter((k) => k !== id).length : 0;
    T = { p, notalk: true, d: p.stats.d, t: p.stats.t, d0: p.stats.d, t0: p.stats.t, loc: null, used: [], path: [], tools: [], hist: [[p.stats.d, p.stats.t]],
      esc: false, late, tries: 0, shot: 'main', face: p.faces[0], order: null, picked: null, link: null, node: null };
    G.trans.push({ k: 'sep', text: p.name + ' · ' + clockText() });
    if (p.approach) G.trans.push({ k: 'act', text: p.approach });
    renderLink();
  }
  function setupTalk(p, skipLastNpc) {
    show('talk');
    $('#b-trans').hidden = false;
    $('#t-prog').innerHTML = prog(1);
    $('#t-name').textContent = p.name;
    $('#t-role').textContent = p.role;
    $('#t-cover').hidden = true;
    $('#t-meters').innerHTML = '<div class="mt"><span>Distress</span><b id="m-d"></b><i><i id="m-db"></i></i></div><div class="mt"><span>Trust</span><b id="m-t"></b><i><i id="m-tb"></i></i></div>';
    $('#t-beat').style.width = '0%';
    rebuildThread(skipLastNpc);
    preload(p);
    talkReel.clear(true); updSound();
    setCam(50, 50, 1, true);
  }
  /* continue training: in the same visit, or after leaving and coming back */
  function continueTraining() {
    const s = pending; pending = null;
    if (s) {
      const st = s.T, p = st && P(st.pid);
      if (st && p && (st.notalk || p.nodes[st.node]) && (s.view === 'talk' || s.view === 'link')) {
        T = Object.assign({}, st, { p, cur: null, order: null, picked: null, snap: null, shot: null, face: null });
        if (s.view === 'link' || st.notalk) { T.shot = st.shot; T.face = st.face; if (T.link) finish(); else renderLink(); return; }
        const ch = st.picked && (p.nodes[st.node].choices || []).find((c) => c.id === st.picked);
        setupTalk(p, !st.esc && !ch); setShot(st.shot); setFace(st.face);
        if (T.esc) { escalate(true); return; }
        if (ch) { if (mustEsc()) escalate(); else enterNode(ch.next); return; }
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
    if (n.end) {
      const vs = n.variants;
      let vi = vs.findIndex((v) => (v.maxD == null || T.d <= v.maxD) && (v.minT == null || T.t >= v.minT));
      if (vi < 0) vi = vs.length - 1;
      n = Object.assign({ end: true, vi }, vs[vi]);
    }
    T.cur = n;
    T.ckey = p.id + '.' + id + (n.end ? '.' + (n.vi + 1) : '');
    setShot(shotKey(n) || T.shot);
    setFace(n.face);
    setPlace(); updMeters();
    $('#t-acts').innerHTML = '';
    const line = L(n.say);
    if (!resume) G.trans.push({ k: 'npc', who: p.short, text: line });
    save();
    const sync = playBeat();
    warm(nextKeys(p, id));
    const sh = focus();
    setCam(sh.fx, sh.fy, zIn()); /* the camera leans in while they speak */
    $('#por').classList.add('talk');
    const bub = addNpc('', n.face);
    typeLine(line, () => {
      $('#por').classList.remove('talk'); bub.classList.remove('speaking');
      note(extra ? n.note + ' ' + extra : n.note);
      later(() => { if (T && T.cur === n && !T.picked && !T.esc) setCam(focus().fx, focus().fy, zMid()); }, 900);
      renderActs();
    }, sync);
  }
  /* the moment's clip, when there is one: it dissolves in over the last moment and says the line */
  function playBeat() {
    const c = clipOf(T.ckey);
    updSound();
    if (!c) { talkReel.clear(); return null; }
    const v = talkReel.play(T.ckey, c, { sound: cfg.sound });
    return c.talk ? { v, a: c.talk[0], b: c.talk[1] } : null;
  }
  /* replay the moment: the clip plays again with the line, the camera leans in again */
  function replayBeat() {
    if (!T || !T.cur || typing || T.esc || cur !== 'talk' || !$('#t-line')) return;
    const sync = playBeat();
    const sh = focus();
    setCam(sh.fx, sh.fy, zIn());
    $('#por').classList.add('talk');
    const b = $('#t-line').closest('.npc'); if (b) b.classList.add('speaking');
    typeLine(L(T.cur.say), () => {
      $('#por').classList.remove('talk'); if (b) b.classList.remove('speaking');
      later(() => { if (T && !T.esc) setCam(focus().fx, focus().fy, T.picked ? 1 : zMid()); }, 900);
    }, sync);
  }
  function renderActs() {
    const p = T.p, n = T.cur, A = $('#t-acts');
    if (n.end) {
      A.innerHTML = '<p class="hint">The conversation has settled. Choose where to link ' + esc(p.short) + ' next.</p><div class="row"><button class="btn" data-act="tolink">Link ' + esc(p.short) + ' to help' + ICON.arrow + '</button></div>';
      scrollThread(); reveal(A); return;
    }
    if (!T.order) T.order = shuffle(n.choices.map((c, i) => i));
    const tools = (n.tools || []).map((id) => {
      const used = T.used.includes(id), full = fill(S.tools[id].label, p);
      return '<button class="tool" data-tool="' + id + '" title="' + esc(full) + '" aria-label="' + esc(full) + (used ? ' (done)' : '') + '"' + (used ? ' disabled' : '') + '><i>' + (used ? ICON.check : (ICON[id] || '')) + '</i><span>' + esc(TSHORT[id] || full) + '</span></button>';
    }).join('');
    A.innerHTML = '<div class="ctop"><span class="yt"><i></i>Your turn</span>' + (tools ? '<div class="tools" role="group" aria-label="Without words, any time">' + tools + '</div>' : '') + '</div>' +
      '<div class="chs" role="group" aria-label="What do you say?">' +
      T.order.map((ci, k) => '<div class="chw"><button class="ch" data-ch="' + ci + '" aria-expanded="false" style="animation-delay:' + (k * 0.12) + 's"><span class="key">' + 'ABC'[k] + '</span><span class="cht">' + esc(L(n.choices[ci].say)) + '</span></button>' +
        '<button class="btn sayit" data-say="' + ci + '" hidden>Say it' + ICON.arrow + '</button></div>').join('') + '</div>';
    scrollThread(); reveal(A);
  }
  /* on phones a long line is shortened, so the first tap opens it in full and a second step says it */
  function selectChoice(ci) {
    if (!T || T.picked || typing) return;
    $$('#t-acts .chw').forEach((w) => {
      const b = w.querySelector('.ch'), open = Number(b.dataset.ch) === ci && b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(open));
      w.querySelector('.sayit').hidden = !open;
    });
    scrollThread(); reveal($('#t-acts .sayit:not([hidden])'));
  }
  function pick(ci) {
    if (!T || T.picked || typing) return;
    const c = T.cur.choices[ci]; if (!c) return;
    talkReel.hush(400); /* if they are still talking, their voice fades as you speak */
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
      if (mustEsc()) f = T.p.esc.face;
      setFace(f);
    }, 700);
    const turn = T.path.length;
    $$('#t-thread .coach').forEach((x) => x.classList.add('old'));
    addYou(L(c.say), turn);
    addCoach(c, turn);
    $('#t-acts').innerHTML = '<div class="row"><button class="btn" data-act="next">Continue' + ICON.arrow + '</button>' + (!c.good && cfg.meters ? '<button class="lnk" data-act="retry">Try another response</button>' : '') + '</div>';
    scrollThread(); reveal($('#t-acts'));
    save();
  }
  function nextStep() {
    const c = T.picked; if (!c) return;
    tick(1);
    if (mustEsc()) { escalate(); return; }
    enterNode(c.next);
  }
  function retry() {
    const s = T.snap; if (!s || !T.picked) return;
    $$('#t-thread [data-turn="' + T.path.length + '"]').forEach((x) => x.remove());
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
      span.textContent = 'Quiet ' + n; n -= 1;
      setTimeout(step, 1000);
    };
    step();
  }
  function escalate(resume) {
    const p = T.p, e = p.esc;
    T.esc = true;
    setShot(typeof e.shot === 'object' ? e.shot[T.loc] : e.shot); setFace(e.face);
    setCam(focus().fx, focus().fy, 1.08);
    const t0 = T;
    const cover = () => { if (T !== t0 || !T.esc) return; $('#t-cover').innerHTML = '<h3>' + esc(e.title) + '</h3><p>' + esc(e.text) + '</p>'; $('#t-cover').hidden = false; };
    /* the walk-away clip plays once and holds its last frame; the caption comes up when it ends */
    const wk = p.id + '.walk', wc = resume ? null : clipOf(wk);
    if (wc) { talkReel.play(wk, wc, { sound: cfg.sound, onEnd: cover }); later(cover, Math.round((wc.dur || 8) * 1000) + 500); }
    else { talkReel.clear(); cover(); }
    if (!resume) { G.trans.push({ k: 'act', text: e.title + '. ' + e.text }); addNarr(e.title + '. ' + e.text); }
    save();
    $('#t-acts').innerHTML = '<div class="esc"><h2>' + esc(e.title) + '</h2><p>' + esc(e.text) + '</p><p class="hint">Distress rose past the point where ' + esc(p.short) + ' could keep talking with you. Check what pushed it up, then try a calmer approach.</p>' +
      '<div class="row"><button class="btn" data-act="restart">Try this conversation again</button><button class="lnk" data-act="finish">See debrief</button></div></div>';
    scrollThread(); reveal($('#t-acts'));
  }

  /* LINK */
  function renderLink() {
    const p = T.p, sh = focus(), only = !!T.notalk, chk = only && p.triage === 'coping';
    show('link');
    $('#v-link').innerHTML = '<div class="prog">' + prog(2, only) + '</div><div class="grid2"><div class="stcol"><div class="stage" aria-hidden="true">' +
      '<div class="cam" style="--z:1.08;--fx:' + sh.fx + '%;--fy:' + sh.fy + '%"><div class="sway" style="--sd:10s;--sa:.2%"><img class="shot on" src="' + IMG(sh.img) + '" alt=""></div></div><div class="vig"></div>' + AI +
      '<div class="chip tl"><span><small>' + clockText() + '</small>' + esc(only ? sh.place || p.place : p.short) + '</span></div></div></div>' +
      '<div class="panel"><div class="box"><p class="kick">' + (only ? (chk ? 'Check in' : 'Get help') : 'Link') + '</p><h2>' + (chk ? 'Check in with ' + esc(p.short) : 'Link ' + esc(p.short) + ' to help') + '</h2>' +
      (only && p.approach ? '<div class="callout">' + ICON.eye + '<p>' + esc(p.approach) + '</p></div>' : '') + '<p>Where will you connect ' + esc(p.pr[1]) + ' next?</p>' +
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
    if (r.notalk) {
      if (r.linkV === 'ideal') return r.late ? { k: 'mid', label: 'Got care, but late' } : { k: 'good', label: r.kind === 'coping' ? 'Checked in, coping well' : 'Got urgent care' };
      return r.linkV === 'ok' ? { k: 'mid', label: 'Linked, not the best fit' } : { k: 'bad', label: 'Not the right help' };
    }
    if (r.esc) return { k: 'bad', label: 'Pulled away' };
    if (r.d <= 40 && r.linkV === 'ideal') return { k: 'good', label: 'Settled and linked' };
    if (r.d <= 60 && r.linkV !== 'no') return { k: 'mid', label: 'Partly settled' };
    return { k: 'bad', label: 'Still distressed' };
  }
  function finish() {
    const p = T.p;
    G.res[p.id] = { d0: T.d0, t0: T.t0, d: T.d, t: T.t, hist: T.hist.slice(), path: T.path.slice(), tools: T.tools.slice(), link: T.link, linkV: T.linkV || null, esc: T.esc, late: T.late, tries: T.tries, face: T.face, notalk: !!T.notalk, kind: p.triage };
    T.done = true;
    renderDebrief(p.id);
  }
  function spark(hist) {
    const h = hist.length > 1 ? hist : [hist[0], hist[0]];
    const pts = (k) => h.map((v, i) => (i / (h.length - 1) * 300).toFixed(1) + ',' + (86 - v[k] * 0.8).toFixed(1)).join(' ');
    return '<svg class="spark" viewBox="0 0 300 90" preserveAspectRatio="none" role="img" aria-label="Distress and trust over the conversation">' +
      '<path d="M0 86H300" stroke="rgba(255,246,233,.22)" stroke-width="1" vector-effect="non-scaling-stroke"/>' +
      '<polyline points="' + pts(0) + '" fill="none" stroke="#7C9BE0" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>' +
      '<polyline points="' + pts(1) + '" fill="none" stroke="#8FD1A8" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
  }
  const list = (a, empty) => (a.length ? '<ul class="clean">' + a.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '<p class="hint">' + esc(empty) + '</p>');
  function renderDebrief(id) {
    const p = P(id), r = G.res[id], o = outcome(r), call = G.triage[id];
    show('debrief');
    const allDone = S.people.every((q) => G.res[q.id]);
    const late = r.late ? '<div class="fb bad"><p>You reached ' + esc(p.short) + ' after ' + r.late + ' other ' + (r.notalk ? 'person' : 'conversation') + (r.late > 1 ? 's' : '') + '. ' + esc(p.lateWhy || 'Urgent medical needs should come first.') + '</p></div>' : '';
    const head = '<div class="box"><div class="head"><span class="avatar ' + o.k + '"><img src="' + IMG('p-' + id + '-' + r.face) + '" alt=""></span><div><p class="kick">Debrief</p><h2>' + esc(p.name) + '</h2><span class="tag ' + o.k + '">' + esc(o.label) + '</span></div></div>' + late +
      '<p><b>Your call in Look:</b> ' + (call ? esc(S.triage[call]) + (call === p.triage ? ' (right call)' : ' (best: ' + esc(S.triage[p.triage]) + ')') : 'none') + '</p></div>';
    const st = r.link && S.stations.find((s) => s.id === r.link);
    const linkBox = '<div class="box"><p class="lbl">Link</p>' + (st ? '<p><b>' + esc(st.name) + '</b> (' + (r.linkV === 'ideal' ? 'best choice' : r.linkV === 'ok' ? 'acceptable' : 'not the best') + ')</p>' : '<p>Not linked: the conversation ended early.</p>') + '<p class="hint">' + esc(p.link.why) + '</p></div>';
    const nav = (again) => '<div class="row">' + (allDone ? '<button class="btn" data-act="summary">See your scene report</button>' : '') +
      '<button class="' + (allDone ? 'lnk' : 'btn') + '" data-act="court">Back to the ' + esc(S.scenario.spot) + '</button>' + again + '</div>';
    if (r.notalk) { /* looked and linked, no conversation */
      $('#v-debrief').innerHTML = '<div class="prog">' + prog(3, true) + '</div><div class="grid2"><div class="panel">' + head +
        '<div class="box"><p class="lbl">What you noticed</p>' + list(p.cues, '') + '<p class="hint">' + esc(p.triageFb[p.triage]) + '</p></div></div>' +
        '<div class="panel">' + linkBox + '<div class="box"><p class="lbl">No conversation needed</p><p>' + (p.triage === 'coping' ? 'A short, respectful check-in was enough. Save your time for the people who need more.' : 'Urgent medical needs come before talking. Staying calm and getting help fast is psychological first aid too.') + '</p></div>' +
        nav('<button class="lnk" data-linkonly="' + id + '">Do this again</button>') + '</div></div>';
      return;
    }
    const helped = r.path.filter((x) => x.good && !x.undone).map((x) => x.label)
      .concat(r.tools.filter((x) => !x.notNeeded).map((x) => fill(S.tools[x.id].label, p)));
    const harder = r.path.filter((x) => !x.good).map((x) => x.label + (x.undone ? ' (you tried another response)' : ''))
      .concat(r.tools.filter((x) => x.notNeeded).map((x) => fill(S.tools[x.id].label, p) + ' (not needed)'));
    $('#v-debrief').innerHTML = '<div class="prog">' + prog(3) + '</div><div class="grid2"><div class="panel">' + head +
      '<div class="box"><p class="lbl">Distress and trust, step by step</p>' + spark(r.hist) +
      '<div class="legend"><span><i style="background:#7C9BE0"></i>Distress ' + r.d0 + ' to ' + r.d + '</span><span><i style="background:#8FD1A8"></i>Trust ' + r.t0 + ' to ' + r.t + '</span></div></div>' +
      '</div><div class="panel"><div class="box"><p class="lbl">What helped</p>' + list(helped, 'Nothing yet. Replay to try a calmer approach.') +
      '<p class="lbl">What made it harder</p>' + list(harder, 'Nothing. Well done.') + '</div>' + linkBox +
      nav('<button class="lnk" data-talk="' + id + '">Replay this conversation</button>') + '</div></div>';
  }

  /* SUMMARY: the scene report */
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
      out.push(p.name + ': ' + outcome(r).label + '.' + (r.notalk ? '' : ' Distress ' + r.d0 + ' to ' + r.d + ', trust ' + r.t0 + ' to ' + r.t + '.') + ' Link: ' + (st ? st.name : 'none') + '.');
    });
    return out.join('\n');
  }
  const RAYS = 'M259.0 150.0L279.0 150.0M256.8 166.6L276.1 171.7M250.4 182.0L267.7 192.0M240.3 195.3L254.4 209.4M227.0 205.4L237.0 222.7M211.6 211.8L216.7 231.1M195.0 214.0L195.0 234.0M178.4 211.8L173.3 231.1M163.0 205.4L153.0 222.7M149.7 195.3L135.6 209.4M139.6 182.0L122.3 192.0M133.2 166.6L113.9 171.7M131.0 150.0L111.0 150.0M133.2 133.4L113.9 128.3M139.6 118.0L122.3 108.0M149.7 104.7L135.6 90.6M163.0 94.6L153.0 77.3M178.4 88.2L173.3 68.9M195.0 86.0L195.0 66.0M211.6 88.2L216.7 68.9M227.0 94.6L237.0 77.3M240.3 104.7L254.4 90.6M250.4 118.0L267.7 108.0M256.8 133.4L276.1 128.3';
  const sunrise = () => '<svg class="sunrise" viewBox="0 0 390 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><rect x="0" y="96" width="390" height="54" fill="#11252C"/><rect x="0" y="124" width="390" height="26" fill="#17363E"/>' +
    '<path class="rays" d="' + RAYS + '" fill="none" stroke="#FFC55C" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/><circle cx="195" cy="150" r="62" fill="#FF7A59" fill-opacity=".28"/><circle cx="195" cy="150" r="50" fill="#FF7A59"/><circle cx="195" cy="150" r="36" fill="#FFC55C"/>' +
    '<line x1="16" y1="149" x2="374" y2="149" stroke="#FFC55C" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/></svg>';
  function renderSummary() {
    show('summary');
    const urgent = S.people.find((p) => p.triage === 'medical');
    const first = G.started[0] ? P(G.started[0]) : null;
    const all = S.people.flatMap((p) => (G.res[p.id] ? G.res[p.id].path.filter((x) => !x.undone) : []));
    const goodN = all.filter((x) => x.good).length;
    const tri = S.people.filter((p) => G.triage[p.id] === p.triage).length;
    const escN = S.people.filter((p) => G.res[p.id] && G.res[p.id].esc).length;
    const reached = S.people.filter((p) => G.res[p.id]).length;
    const settled = S.people.filter((p) => G.res[p.id] && outcome(G.res[p.id]).k === 'good').length;
    const ideal = S.people.filter((p) => G.res[p.id] && G.res[p.id].linkV === 'ideal').length;
    const headline = settled >= 3 ? S.scenario.calm : settled >= 1 ? (S.scenario.some || 'Some people are steadier.') : S.scenario.needs;
    const medals = [
      { name: 'Safety first', on: !!(first && urgent && first.id === urgent.id), icon: 'shield' },
      { name: 'Right calls', on: tri >= 3, icon: 'eye' },
      { name: 'Calm presence', on: all.length > 0 && goodN / all.length >= 0.6 && escN === 0, icon: 'sun' },
      { name: 'Right links', on: ideal >= 3, icon: 'link' }
    ];
    $('#v-summary').innerHTML = '<div class="report">' +
      '<div class="rhero">' + sunrise() + '<p class="kick">Scene report · ' + esc(S.scenario.title) + '</p><h1>' + headline + '</h1><p class="lead">You reached ' + reached + ' of ' + S.people.length + ' people. ' + settled + ' of them ' + (settled === 1 ? 'is' : 'are') + ' settled and linked to the right help.</p></div>' +
      '<div class="tiles"><div class="tile"><b>' + tri + ' of ' + S.people.length + '</b><span>Triage calls right</span></div>' +
      '<div class="tile"><b>' + esc(first ? first.short : 'None') + '</b><span>' + (first && urgent && first.id === urgent.id ? 'First person you reached. Right priority.' : 'First person you reached. ' + esc(urgent.short) + ' should come first.') + '</span></div>' +
      '<div class="tile"><b>' + goodN + ' of ' + all.length + '</b><span>Helpful responses</span></div>' +
      '<div class="tile"><b>' + escN + '</b><span>Conversations where someone pulled away</span></div></div>' +
      '<div class="cards">' + S.people.map((p) => {
        const r = G.res[p.id]; const o = r ? outcome(r) : { k: 'mid', label: 'Not reached' };
        const st = r && r.link && S.stations.find((s) => s.id === r.link);
        return '<button class="card pcard" data-deb="' + p.id + '"' + (r ? '' : ' disabled') + '><span class="avatar ' + o.k + '"><img src="' + IMG(r ? 'p-' + p.id + '-' + r.face : 'seen-' + p.id) + '" alt=""></span><span class="pc"><b>' + esc(p.name) + '</b><span class="tag ' + o.k + '">' + esc(o.label) + '</span>' + (st ? '<span>' + (st.id === 'none' ? 'No referral needed' : 'Linked to ' + esc(st.name)) + '</span>' : '') + '</span></button>';
      }).join('') + '</div>' +
      '<div class="box"><p class="lbl">What you did well</p><div class="medals">' + medals.map((m) => '<div class="medal' + (m.on ? '' : ' off') + '"><i>' + ICON[m.icon] + '</i>' + esc(m.name) + (m.on ? '' : '<em>not yet</em>') + '</div>').join('') + '</div></div>' +
      '<div class="box"><h2>What this scenario teaches</h2><ul class="clean">' + S.scenario.teaches.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' +
      (function () { const rec = recommend(); return '<div class="box"><p class="kick">Try next</p><h2>Keep learning</h2>' + (rec.length ? '<p class="hint">Based on this run, these lessons will help most.</p><div class="lessons">' + rec.map(lcard).join('') + '</div>' : '<p>You handled the key points well. Revisit any lesson at any time.</p>') + '<div class="row"><button class="lnk" data-go="learn">All lessons</button></div></div>'; })() +
      '<div class="box"><h2>Your report</h2><p class="hint">Stays on this device unless you copy it. No names are included.</p><textarea class="rep" id="rep" readonly>' + esc(report()) + '</textarea>' +
      '<div class="row"><button class="btn sec" data-act="copy">Copy report</button></div></div>' +
      '<div class="row"><button class="btn" data-act="again">Play again</button><button class="lnk" data-go="scen">Try another scenario</button><button class="lnk" data-go="start">Back to home</button></div>' +
      '<p class="fine center">A learning and practice game, not a certification course.</p></div>';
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
  const optRole = (r) => '<button class="opt" role="radio" aria-checked="' + (cfg.role === r.id) + '" data-cfg="role" data-val=\'' + JSON.stringify(r.id) + '\'><i>' + (ICON[ROLE_ICON[r.id]] || '') + '</i><span>' + esc(r.label) + '</span></button>';
  const sheetHead = (id, title) => '<span class="grab"></span><div class="row" style="justify-content:space-between"><h2 id="' + id + '">' + esc(title) + '</h2><button class="ico" data-close aria-label="Close">' + ICON.x + '</button></div>';
  const introLine = () => { const r = roleOf(); return 'You will introduce yourself as: "' + (r.intro[cfg.lang] || r.intro.en) + '"'; };
  const modeHelp = () => (cfg.meters ? 'Training shows the distress and trust meters and lets you try another response.' : 'Field hides the meters so you read the person instead.');
  function openSetup() {
    const r = roleOf();
    layer('<div class="scrim"><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="su-t">' + sheetHead('su-t', 'Responder settings') +
      '<div><p class="lbl" id="l-role">Your role</p><div class="opts" role="radiogroup" aria-labelledby="l-role" style="margin-top:8px">' + S.roles.map(optRole).join('') + '</div></div>' +
      '<div class="scene-card"><p class="kick">On the scene</p><p id="roledesc">' + esc(r.you + ' ' + r.desc) + '</p><p id="roleintro">' + esc(introLine()) + '</p></div>' +
      '<div class="segrow"><span id="l-lang">Spoken lines</span><div class="seg" role="radiogroup" aria-labelledby="l-lang">' + opt('lang', 'en', 'English') + opt('lang', 'tl', 'Taglish') + '</div></div>' +
      '<div class="segrow"><span id="l-met">Mode</span><div class="seg" role="radiogroup" aria-labelledby="l-met">' + opt('meters', true, 'Training') + opt('meters', false, 'Field') + '</div></div>' +
      '<p class="hint" id="modehelp">' + esc(modeHelp()) + '</p>' +
      '<div class="segrow"><span id="l-mo">Motion</span><div class="seg" role="radiogroup" aria-labelledby="l-mo">' + opt('motion', true, 'Full') + opt('motion', false, 'Reduced') + '</div></div>' +
      '<div class="segrow"><span id="l-snd">Sound</span><div class="seg" role="radiogroup" aria-labelledby="l-snd">' + opt('sound', true, 'On') + opt('sound', false, 'Off') + '</div></div>' +
      '<p class="hint">Full motion plays the video clips where a scene has them; Reduced keeps still pictures. Sound covers the voices and the scene.</p>' +
      '<p class="fine lockn">' + ICON.lock + 'Saved only in this browser. No names are asked for or stored.</p>' +
      '<button class="btn" data-close>Done</button></section></div>');
  }
  function setCfg(k, v) {
    cfg[k] = v; store.set(k, v); applyCfg();
    $$('#layer .opt').forEach((b) => { if (b.dataset.cfg === k) b.setAttribute('aria-checked', String(JSON.parse(b.dataset.val) === v)); });
    const rd = $('#roledesc'); if (rd) rd.textContent = roleOf().you + ' ' + roleOf().desc;
    const ri = $('#roleintro'); if (ri) ri.textContent = introLine();
    const mh = $('#modehelp'); if (mh) mh.textContent = modeHelp();
    if (cur === 'brief') renderBrief();
    if (cur === 'talk' && T && !T.picked && !T.esc && !typing) renderActs();
    if (k === 'sound') { talkReel.setSound(v); if (lookReel) lookReel.setSound(v); }
    if (k === 'motion' && !v) talkReel.clear(true);
    if (k === 'motion' || k === 'sound') updSound();
    if (cur === 'look' && G && k === 'motion') renderLook();
    else if (cur === 'look' && G) renderLookPanel();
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
      $('#gr-body').innerHTML = '<p class="lbl">Step ' + (i + 1) + ' of ' + steps.length + '</p><div class="you"><b>You</b>' + esc(L(s.ask)) + '</div><p class="desc"><span><b>' + esc(p.short) + ':</b> ' + esc(L(s.reply)) + '</span></p>';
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
  function begin() { if (G && Object.keys(G.triage).length) { continueTraining(); return; } if (!G) newGame(); pending = null; sel = null; renderLook(); show('look'); }
  document.addEventListener('click', (e) => {
    if (e.target.classList && e.target.classList.contains('scrim')) { closeLayer(); return; }
    const t = e.target.closest('[data-go],[data-open],[data-sel],[data-tri],[data-talk],[data-deb],[data-act],[data-tool],[data-ch],[data-say],[data-why],[data-link],[data-cfg],[data-close],[data-bstep],[data-lesson],[data-q],[data-scen],[data-linkonly],#b-begin,#b-brief,#b-restart,#b-trans,#b-guide,#b-guide2,#b-replay,#b-sound,#vn');
    if (!t) return;
    const d = t.dataset;
    if (t.id === 'b-begin') { begin(); return; }
    if (d.scen) { if (!pickScen(d.scen)) return; if (d.mode === 'brief') { bstep = 0; renderBrief(); toTop(); } else begin(); return; }
    if (t.id === 'b-restart') { if (!restartArmed) { restartArmed = true; t.textContent = 'Tap again to clear your training progress'; return; } newGame(); pending = null; renderSetSum(); return; }
    if (t.id === 'b-brief') { openBrief(); return; }
    if (t.id === 'b-trans') { if (G) openTranscript(); return; }
    if (t.id === 'b-guide' || t.id === 'b-guide2') { openGuide(); return; }
    if (t.id === 'b-replay') { replayBeat(); return; }
    if (t.id === 'b-sound') { if (talkReel.blocked && cfg.sound) talkReel.setSound(true); else setCfg('sound', !cfg.sound); updSound(); return; }
    if (d.lesson) { openLesson(d.lesson); return; }
    if (d.q !== undefined) { answer(Number(d.q)); return; }
    if (d.why !== undefined) { const c = t.closest('.coach'); const o = c.classList.toggle('open'); t.setAttribute('aria-expanded', String(o)); t.textContent = o ? 'Hide' : 'Why?'; return; }
    if (t.id === 'vn') { if (typing) typing.fin(); return; }
    if (d.close !== undefined) { closeLayer(); return; }
    if (d.cfg) { setCfg(d.cfg, JSON.parse(d.val)); return; }
    if (d.bstep) { if (!t.disabled) { bstep = Math.max(-1, Math.min(BN - 1, bstep + Number(d.bstep))); renderBrief(); toTop(); } return; }
    if (d.go) { closeLayer(); if (d.go === 'start' && cur === 'talk') stopTyping(); if (d.go === 'learn') renderLearn(); show(d.go); return; }
    if (d.open === 'setup') { openSetup(); return; }
    if (d.sel !== undefined) { selectPerson(d.sel); return; }
    if (d.tri) { if (sel && !G.triage[sel]) { G.triage[sel] = d.tri; tick(1); $('#lclock').textContent = clockText(); updPins(); renderLookPanel(); save(); } return; }
    if (d.talk) { startTalk(d.talk); return; }
    if (d.linkonly) { startLinkOnly(d.linkonly); return; }
    if (d.deb) { renderDebrief(d.deb); return; }
    if (d.ch !== undefined) { if (narrow()) selectChoice(Number(d.ch)); else pick(Number(d.ch)); return; }
    if (d.say !== undefined) { pick(Number(d.say)); return; }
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
      case 'tobrief': openBrief(); break;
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

  /* a picture that is not in img/ yet shows a labelled stand-in; the AI label hides while a stand-in is on stage */
  document.addEventListener('error', (e) => {
    const im = e.target;
    if (!im || im.tagName !== 'IMG') return;
    const m = (im.getAttribute('src') || '').match(/^img\/([\w-]+)\.webp$/);
    if (!m) return;
    if (im.closest('#home-bg')) { $('#home-bg').classList.add('nophoto'); return; }
    if (im.classList.contains('shot')) { const st = im.closest('.stage'); if (st) st.classList.add('ph'); }
    im.dataset.ph = m[1];
    im.setAttribute('src', placeholder(m[1], !!im.closest('#court')));
  }, true);
  document.addEventListener('load', (e) => {
    const im = e.target;
    if (im && im.tagName === 'IMG' && im.classList.contains('shot') && /^img\//.test(im.getAttribute('src') || '')) { const st = im.closest('.stage'); if (st) st.classList.remove('ph'); }
  }, true);
  window.SKVFM_PH = placeholder; /* for the stand-in check in tests */
  $('#ver').textContent = S.version;
  applyCfg();
  document.body.classList.toggle('home-on', cur === 'start');
  window.addEventListener('resize', () => { if (cur === 'talk') scrollThread(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { talkReel.pause(); if (lookReel) lookReel.pause(); } else if (cur === 'look' && lookReel) lookReel.resume();
  });
  window.SKVFM = { get state() { return { G, T, cfg, cur }; } }; /* read-only hook for tests */
}
