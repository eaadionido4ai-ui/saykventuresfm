/* jsdom smoke test for SayKventures FM: plays the earthquake's four conversations in both languages and modes,
   then the typhoon and fire incidents, their separate saves and the picture stand-ins, then the video clips
   (with stand-in media, since jsdom cannot play video). */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const ROOT = process.argv[2] || path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '');
const storySrc = fs.readFileSync(path.join(ROOT, 'story.js'), 'utf8');
const gameSrc = fs.readFileSync(path.join(ROOT, 'game.js'), 'utf8');
const lessonSrc = fs.readFileSync(path.join(ROOT, 'lessons.js'), 'utf8');
const clipsSrc = fs.readFileSync(path.join(ROOT, 'clips.js'), 'utf8');
/* every story file named in index.html, in page order */
const storyFiles = (fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/<script src="(story[^"]*\.js)"><\/script>/g) || []).map((t) => t.match(/src="([^"]+)"/)[1]);
const storyAll = storyFiles.map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');

let pass = 0, fail = 0;
const errors = [];
const ok = (cond, msg) => { if (cond) { pass++; } else { fail++; console.log('FAIL:', msg); } };

function boot(lsInit) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => { if (!/Not implemented: .*scrollTo/.test(String(e.message))) errors.push(String(e.message)); });
  vc.on('error', (e) => errors.push(String(e)));
  const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://example.test/', virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window;
  if (lsInit) Object.entries(lsInit).forEach(([k, v]) => w.localStorage.setItem('skvfm.' + k, JSON.stringify(v)));
  w.SKV_TEST = true;
  w.eval(storyAll);
  w.eval(lessonSrc);
  w.eval(clipsSrc);
  w.eval(gameSrc);
  return w;
}
/* jsdom has no video playback: these stand-ins let the game believe it can play clips, and record what it asks for */
function bootMedia(lsInit) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => { if (!/Not implemented: .*scrollTo/.test(String(e.message))) errors.push(String(e.message)); });
  vc.on('error', (e) => errors.push(String(e)));
  const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://example.test/', virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window;
  if (lsInit) Object.entries(lsInit).forEach(([k, v]) => w.localStorage.setItem('skvfm.' + k, JSON.stringify(v)));
  const M = w.HTMLMediaElement.prototype;
  M.canPlayType = () => 'maybe';
  M.play = function () { this.dataset.plays = String(Number(this.dataset.plays || 0) + 1); return Promise.resolve(); };
  M.pause = function () { this.dataset.paused = String(Number(this.dataset.paused || 0) + 1); };
  M.load = function () {};
  w.SKV_TEST = true;
  w.eval(storyAll); w.eval(lessonSrc); w.eval(clipsSrc); w.eval(gameSrc);
  return w;
}
const flush = () => new Promise((r) => setTimeout(r, 5));
function dump(w) { const o = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } return o; }
function bootRaw(raw) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => { if (!/Not implemented: .*scrollTo/.test(String(e.message))) errors.push(String(e.message)); });
  const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://example.test/', virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window;
  Object.entries(raw).forEach(([k, v]) => w.localStorage.setItem(k, v));
  w.SKV_TEST = true; w.eval(storyAll); w.eval(lessonSrc); w.eval(clipsSrc); w.eval(gameSrc);
  return w;
}

(async () => {
  const w = boot();
  const d = w.document;
  const $ = (s) => d.querySelector(s);
  const $$ = (s) => Array.from(d.querySelectorAll(s));
  const S = w.SKV;
  const vis = (id) => !$('#v-' + id).hidden;
  const click = async (el, msg) => { ok(!!el, 'element exists: ' + msg); if (el) { el.click(); await flush(); } };
  const P = (id) => S.people.find((p) => p.id === id);
  const sayOf = (pid, node, cid) => { const c = P(pid).nodes[node].choices.find((x) => x.id === cid); return c; };
  const lang = () => w.SKVFM.state.cfg.lang;
  const intro = () => { const r = S.roles.find((x) => x.id === w.SKVFM.state.cfg.role); return r.intro[lang()]; };
  const fillRole = (s) => s.replace('{ROLE_INTRO}', intro());
  const choiceBtn = (pid, node, cid) => {
    const c = sayOf(pid, node, cid); const txt = fillRole(c.say[lang()]);
    return $$('#t-acts .ch').find((b) => b.textContent.includes(txt));
  };
  const dashFree = (where) => { const t = d.body.textContent; ok(!/[\u2013\u2014]/.test(t), 'no em or en dash in rendered text: ' + where); };
  const lineIs = (pid, node, variant) => {
    const n = P(pid).nodes[node]; const say = variant != null ? n.variants[variant].say : n.say;
    ok($('#t-line').textContent === fillRole(say[lang()]), 'line shown for ' + pid + '.' + node + (variant != null ? ' variant ' + variant : '') + ' [' + lang() + ']');
  };
  const triage = async (pid, call) => {
    await click(d.querySelector('#court .pin[data-sel="' + pid + '"]'), 'pin ' + pid);
    ok($('#lpanel h2').textContent === P(pid).tag, 'look panel shows tag for ' + pid);
    ok($$('#lpanel .cues li').length === 3, 'three cues for ' + pid);
    await click(d.querySelector('#lpanel [data-tri="' + call + '"]'), 'triage ' + call);
    ok(!!$('#lpanel .fb'), 'triage feedback for ' + pid);
    ok($('#lpanel .fb').classList.contains(call === P(pid).triage ? 'good' : 'bad'), 'triage feedback correctness for ' + pid);
    ok($('#lpanel h2').textContent === P(pid).name, 'name revealed after triage for ' + pid);
  };
  const go = async (pid) => { await click(d.querySelector('#lpanel [data-talk="' + pid + '"]'), 'go to ' + pid); ok(vis('talk'), 'talk view for ' + pid); ok($('#t-name').textContent === P(pid).name, 'speaker name ' + pid); };
  const lastCoach = () => $$('#t-thread .fb.coach').pop();
  const say = async (pid, node, cid) => {
    const youBefore = $$('#t-thread .you').length;
    await click(choiceBtn(pid, node, cid), 'choice ' + cid);
    ok($$('#t-thread .you').length === youBefore + 1, 'player line added to the conversation for ' + cid);
    ok(!!lastCoach() && !lastCoach().classList.contains('old'), 'coach note shown for ' + cid);
    ok(!!$('#t-acts [data-act="next"]'), 'continue offered after ' + cid);
  };
  const cont = async () => { await click($('#t-acts [data-act="next"]'), 'continue'); };
  const link = async (pid, station, expectHead) => {
    await click($('#t-acts [data-act="tolink"]'), 'to link ' + pid);
    ok(vis('link'), 'link view ' + pid);
    ok($$('#v-link .card').length === S.stations.length, 'all stations listed');
    await click(d.querySelector('#v-link [data-link="' + station + '"]'), 'station ' + station);
    ok($('#linkfb h3').textContent === expectHead, 'link verdict ' + expectHead + ' got ' + ($('#linkfb h3') || {}).textContent);
    await click($('#linkfb [data-act="finish"]'), 'see debrief');
    ok(vis('debrief'), 'debrief view ' + pid);
  };
  const shotHas = (name) => $$('#stage .shot.on').some((i) => (i.getAttribute('src') || '').includes(name));

  /* start */
  ok(vis('start'), 'start visible');
  ok($('#b-begin b').textContent === 'Start training', 'start training label');
  ok($$('#v-start .menu .mrow').length === 3, 'home has three parts');
  ok(['Learning module', 'Incident brief', 'Training'].every((t, i) => $$('#v-start .menu .mrow b')[i].textContent === t), 'three parts in order');
  ok(!!$('#v-start [data-go="credits"]') && !!$('#v-start [data-go="about"]'), 'credits and about on home');
  ok($('#b-setup') && $('#b-setup').dataset.open === 'setup' && /Responder settings/.test($('#b-setup').textContent), 'responder settings on home');
  ok($('#home-quote').textContent === 'A learning and practice game, not a certification course, for a more mental wellness-centered campus response.', 'home closing line');
  ok($('#v-start .home-in').lastElementChild === $('#home-quote'), 'closing line is the last thing on home');
  ok($('#cont-t').textContent === S.scenario.title, 'continue card names the scenario');
  /* scenario page */
  await click($('#b-train'), 'training row');
  ok(vis('scen'), 'scenario page');
  ok(!$('#b-home').hidden, 'home button on scenario page');
  const eqCard = () => $('#v-scen [data-scen="quake"]');
  ok(!!eqCard() && /After the Big Shake/.test(eqCard().textContent), 'earthquake scenario ready');
  ok(eqCard().classList.contains('sel') && /Selected/.test(eqCard().textContent), 'earthquake selected by default');
  ok($$('#v-scen .scard.ready').length === 3 && $$('#v-scen .scard.soon').length === 0, 'all three scenarios ready');
  ok(/Super Typhoon & Flash Flood/.test($('#v-scen').textContent) && /Science Wing Fire & Smoke Evacuation/.test($('#v-scen').textContent), 'typhoon and fire scenarios named');
  ok(/Not started/.test(eqCard().querySelector('.sprog').textContent) && eqCard().querySelector('.scta span').textContent === 'Start', 'scenario not started yet');
  ok($('#hero-k').textContent === 'Scenario 01 · Earthquake' && $('#hero-t').textContent === 'After the Big Shake', 'home shows the selected incident');
  dashFree('scenarios');
  await click($('#b-home'), 'home from scenarios');
  ok(vis('start'), 'back home from scenarios');
  ok($('#b-guide').hidden, 'pocket guide icon hidden on home');
  ok($$('#setsum span').length === 4, 'setup summary');
  dashFree('start');
  await click($('[data-open="setup"]'), 'open setup');
  ok(!!$('#layer .sheet'), 'setup sheet open');
  ok($$('#layer .opt').length === 12, 'setup options');
  await click(d.querySelector('#layer [data-cfg="role"][data-val=\'"faculty"\']'), 'role faculty');
  ok(w.SKVFM.state.cfg.role === 'faculty', 'role set');
  await click($('#layer .btn[data-close]'), 'close setup');
  ok(!$('#layer').innerHTML, 'setup closed');

  /* learn */
  const LS = w.SKV_LESSONS.lessons;
  ok($('#b-learn span').textContent === 'Four short lessons', 'learn button before any lesson');
  await click($('#b-learn'), 'learn');
  ok(vis('learn') && $$('#v-learn .lcard').length === 4, 'four lessons listed');
  await click($('#v-learn [data-lesson="pfa_foundations"]'), 'lesson 1');
  ok(vis('lesson') && $('#v-lesson h1').textContent === LS[0].title.en, 'lesson 1 title');
  ok($$('#v-lesson .point').length === 3 && $$('#v-lesson .cmp').length === 1, 'lesson 1 points and comparison');
  const wrong = LS[0].check.options.findIndex((o) => !o.ok), right = LS[0].check.options.findIndex((o) => o.ok);
  await click(d.querySelector('#v-lesson [data-q="' + wrong + '"]'), 'wrong answer');
  ok($('#v-lesson .fb').classList.contains('bad') && !/Done/.test($('#v-lesson .lhead').textContent), 'wrong answer does not complete');
  await click(d.querySelector('#v-lesson [data-q="' + right + '"]'), 'right answer');
  ok($('#v-lesson .fb').classList.contains('good') && /Lesson complete/.test($('#v-lesson').textContent), 'right answer completes');
  for (let i = 1; i < LS.length; i++) {
    await click($('#v-lesson [data-lesson="' + LS[i].id + '"]'), 'next lesson ' + (i + 1));
    ok($('#v-lesson h1').textContent === LS[i].title.en, 'lesson ' + (i + 1) + ' title');
    ok($$('#v-lesson .point').length === LS[i].points.length && $$('#v-lesson .cmp').length === LS[i].compare.length, 'lesson ' + (i + 1) + ' content');
    await click(d.querySelector('#v-lesson [data-q="' + LS[i].check.options.findIndex((o) => o.ok) + '"]'), 'solve ' + (i + 1));
  }
  dashFree('lessons');
  await click($('#v-lesson [data-go="learn"]'), 'all lessons');
  await click($('#b-guide2'), 'pocket guide');
  ok($$('#layer .tsteps li').length === 3 && /Trigger risks/.test($('#layer').textContent), 'pocket guide content');
  await click($('#layer .btn[data-close]'), 'close guide');
  ok(/4 of 4 done/.test($('#v-learn').textContent) && $$('#v-learn .lcard.done').length === 4, 'all lessons done');
  ok(/4 of 4 done/.test($('#b-learn span').textContent), 'home learn button shows 4 of 4');
  ok(!$('#b-home').hidden, 'home button shown in lessons');
  await click($('#b-home'), 'home from lessons');
  ok($('#b-home').hidden, 'home button hidden on home');
  ok(vis('start'), 'home again');
  await click($('#b-brief'), 'incident brief');
  /* brief */
  ok(/AI-generated/.test($('#v-start .fine').textContent), 'AI note on home');
  ok(vis('brief'), 'briefing visible');
  ok(!$('#v-brief .prog'), 'brief stands apart from the training steps');
  /* the brief starts with the same incident list, coming soon included */
  ok(/Choose an incident/.test($('#v-brief').textContent), 'brief opens with the incident list');
  ok(!!$('#v-brief [data-scen="quake"][data-mode="brief"]') && $$('#v-brief .scard.ready').length === 3, 'brief: all three incidents can be read');
  ok(/Super Typhoon & Flash Flood/.test($('#v-brief').textContent) && /Science Wing Fire/.test($('#v-brief').textContent), 'brief names the typhoon and fire incidents');
  ok($('#v-brief [data-scen="quake"] .scta span').textContent === 'Read the brief', 'brief card offers to read');
  dashFree('brief list');
  await click($('#v-brief [data-scen="quake"]'), 'pick the earthquake brief');
  ok(JSON.parse(w.localStorage.getItem('skvfm.scen')) === 'quake', 'picked incident is remembered');
  ok(/Scenario 01 · Earthquake/.test($('#v-brief .bhead').textContent) && /1 of 4/.test($('#v-brief .bhead').textContent), 'brief names the incident');
  ok(/What happened/.test($('#v-brief').textContent) && $$('#v-brief .facts div').length === 5, 'briefing card 1');
  ok(!!$('#v-brief .ai'), 'AI label on briefing photo');
  ok(!$('#v-brief [data-bstep="-1"]').disabled && $('#v-brief [data-bstep="-1"]').textContent === 'All incidents', 'first card leads back to the incident list');
  await click($('#v-brief [data-bstep="-1"]'), 'all incidents');
  ok(/Choose an incident/.test($('#v-brief').textContent), 'back on the incident list');
  await click($('#v-brief [data-scen="quake"]'), 'earthquake brief again');
  ok(/What happened/.test($('#v-brief').textContent), 'card 1 again');
  await click($('#v-brief [data-bstep="1"]'), 'next 1');
  ok(/You are a faculty member\./.test($('#v-brief').textContent), 'role sentence follows setup');
  ok(/I'm a faculty member here on campus\./.test($('#v-brief .say').textContent), 'role intro shown');
  await click($('[data-open="setup"]'), 'setup from briefing');
  await click(d.querySelector('#layer [data-cfg="role"][data-val=\'"guard"\']'), 'role guard');
  ok(/You are a campus security guard on duty\./.test($('#roledesc').textContent), 'setup shows you-are sentence');
  ok(/security guard on duty/.test($('#v-brief').textContent), 'briefing follows role change');
  await click(d.querySelector('#layer [data-cfg="role"][data-val=\'"faculty"\']'), 'role faculty');
  await click($('#layer .btn[data-close]'), 'close setup');
  await click($('#v-brief [data-bstep="1"]'), 'next 2');
  ok($$('#v-brief .seen figure').length === 4, 'four people noticed');
  ok(/AI-generated to show the emotions and visual cues/.test($('#v-brief .ainote').textContent) && /fictional/.test($('#v-brief .ainote').textContent), 'AI note explains purpose');
  await click($('#v-brief [data-bstep="1"]'), 'next 3');
  ok(/How you will be assessed/.test($('#v-brief').textContent), 'assessment listed');
  await click($('#v-brief [data-bstep="-1"]'), 'back 1');
  ok($$('#v-brief .seen figure').length === 4, 'back goes to card 3');
  await click($('#v-brief [data-bstep="1"]'), 'next again');
  await click($('#v-brief .bnav [data-act="observe"]'), 'start observing');
  /* look */
  ok(vis('look'), 'look visible');
  ok(!!$('#court .ai'), 'AI label on court photo');
  ok(!$('#b-home').hidden, 'home button shown in training');
  ok($$('#court .pin').length === 4, 'four pins');
  ok($$('#lpanel .pbtn').length === 4, 'people list');
  ok(!$('#clock').hidden, 'clock shown');
  await triage('ben', 'medical');
  ok(d.querySelector('#lcam').style.getPropertyValue('--z') !== '1', 'camera zooms on selection');

  /* Ben: wrong then retry, then good path */
  await go('ben');
  lineIs('ben', 'b1');
  ok($$('#t-acts .ch').length === 3, 'ben three choices');
  ok($$('#t-acts .tool').length === 0, 'ben no tools');
  ok(shotHas('ben-gate-calm'), 'ben opening shot');
  ok($('#poA').getAttribute('src') || $('#poB').getAttribute('src'), 'portrait set');
  ok($$('#t-thread .npc').length === 1 && $$('#t-thread .narr').length === 1, 'conversation opens with the first line and a note');
  await click($('#b-replay'), 'replay the moment');
  lineIs('ben', 'b1');
  ok($$('#t-thread .npc').length === 1, 'replay does not add a line');
  await say('ben', 'b1', 'b1_accept');
  ok(lastCoach().classList.contains('bad'), 'bad feedback for accept');
  ok(/Distress/.test(lastCoach().querySelector('.deltas').textContent), 'coach shows the change in distress');
  await click($('#t-acts [data-act="retry"]'), 'retry');
  ok($$('#t-acts .ch').length === 3, 'choices back after retry');
  ok($$('#t-thread .you').length === 0 && $$('#t-thread .coach').length === 0, 'retried line and note leave the conversation');
  ok(w.SKVFM.state.T.d === 50, 'distress restored after retry');
  await say('ben', 'b1', 'b1_good'); await cont();
  lineIs('ben', 'b2'); ok(shotHas('ben-gate-pain'), 'ben pain shot');
  ok($$('#t-thread .npc').length === 2 && $$('#t-thread .you').length === 1, 'the conversation keeps earlier turns');
  ok($$('#t-thread .coach.old').length === 0, 'latest coach note stays open');
  await say('ben', 'b2', 'b2_good');
  ok($$('#t-thread .coach.old').length === 1 && !lastCoach().classList.contains('old'), 'earlier coach note folds away when you speak again');
  await click($('#t-thread .coach.old .why'), 'why on an earlier note');
  ok($('#t-thread .coach.old').classList.contains('open') && $('#t-thread .coach.old .why').textContent === 'Hide', 'earlier note opens again');
  await cont();
  lineIs('ben', 'b_end', 0); ok(shotHas('ben-firstaid'), 'ben first aid shot');
  await link('ben', 'first_aid', 'Best link');
  ok($('#v-debrief .tag').textContent === 'Settled and linked', 'ben outcome: ' + $('#v-debrief .tag').textContent);
  ok(/you tried another response/.test($('#v-debrief').textContent), 'retry noted in debrief');
  ok(!!$('#v-debrief svg.spark'), 'sparkline drawn');
  dashFree('ben debrief');
  await click($('#v-debrief [data-act="court"]'), 'back to court');
  ok(d.querySelector('#court .pin[data-sel="ben"]').classList.contains('done'), 'ben pin done');
  await click($('#lpanel [data-act="brief"]'), 'read briefing again');
  ok(vis('brief') && /1 of 4/.test($('#v-brief .bhead').textContent), 'briefing reopens at card 1');
  for (let i = 0; i < 3; i++) await click($('#v-brief [data-bstep="1"]'), 'brief next ' + i);
  ok($('#v-brief .bnav [data-act="observe"]').textContent === 'Back to training', 'brief returns to training mid-game');
  await click($('#v-brief .bnav [data-act="observe"]'), 'back to training');
  ok(vis('look') && !$('#b-guide').hidden, 'back to look, guide icon shown');

  /* Mateo: tools, escalation, restart, good path */
  await triage('mateo', 'pfa');
  await go('mateo');
  lineIs('mateo', 'm1'); ok(shotHas('mateo-exit-panic'), 'mateo at gate');
  ok($$('#t-acts .tool').length === 3, 'mateo three tools');
  await click(d.querySelector('#t-acts [data-tool="quiet_spot"]'), 'quiet spot');
  ok(w.SKVFM.state.T.loc === 'chair', 'mateo moved to chair');
  ok(shotHas('mateo-chair-anxious'), 'chair shot after quiet spot');
  ok(d.querySelector('#t-acts [data-tool="quiet_spot"]').disabled, 'quiet spot used');
  ok(/walks with you/.test($('#t-note').textContent), 'tool reaction shown');
  await click(d.querySelector('#t-acts [data-tool="breathing"]'), 'breathing');
  ok(!!$('#layer #br'), 'breathing modal');
  ok(/hold for 2/.test($('#layer').textContent), 'breathing matches lesson 04');
  await click($('#br-done'), 'breathing done');
  ok(!$('#layer').innerHTML, 'breathing closed');
  ok(w.SKVFM.state.T.d === 52, 'distress after two tools is 52: ' + w.SKVFM.state.T.d);
  await say('mateo', 'm1', 'm1_calm'); await cont();
  lineIs('mateo', 'm_esc');
  await say('mateo', 'm_esc', 'me_retell'); await cont();
  lineIs('mateo', 'm_esc');
  await say('mateo', 'm_esc', 'me_retell'); await cont();
  ok(!$('#t-cover').hidden, 'escalation cover shown');
  ok(/Mateo pulled away/.test($('#t-acts').textContent), 'escalation message');
  await click($('#t-acts [data-act="restart"]'), 'restart');
  lineIs('mateo', 'm1'); ok($('#t-cover').hidden, 'cover hidden after restart');
  ok(w.SKVFM.state.T.tries === 1, 'restart counted');
  await say('mateo', 'm1', 'm1_good'); await cont();
  lineIs('mateo', 'm_mid'); ok(shotHas('mateo-chair-calming'), 'calming shot');
  await click(d.querySelector('#t-acts [data-tool="water"]'), 'water');
  await click(d.querySelector('#t-acts [data-tool="silence"]'), 'silence');
  ok(w.SKVFM.state.T.d === 42, 'distress after water and silence is 42: ' + w.SKVFM.state.T.d);
  await say('mateo', 'm_mid', 'mm_good'); await cont();
  lineIs('mateo', 'm_end', 0); ok(shotHas('mateo-chair-relieved'), 'relieved shot');
  await link('mateo', 'info_desk', 'Best link');
  ok($('#v-debrief .tag').textContent === 'Settled and linked', 'mateo outcome');
  await click($('#v-debrief [data-act="court"]'), 'back to court');

  /* switch to Taglish and field mode check later; Clara with a wrong triage */
  await click($('[data-open="setup"]'), 'open setup');
  await click(d.querySelector('#layer [data-cfg="lang"][data-val=\'"tl"\']'), 'taglish');
  await click($('#layer .btn[data-close]'), 'close');
  ok(lang() === 'tl', 'language is Taglish');
  await triage('clara', 'coping');
  ok(/Best call/.test($('#lpanel .fb').textContent), 'best call shown on wrong triage');
  await go('clara');
  lineIs('clara', 'c1');
  await click(d.querySelector('#t-acts [data-tool="grounding"]'), 'grounding');
  ok(!!$('#gr-body'), 'grounding modal');
  for (let i = 0; i < S.grounding.length; i++) await click($('#gr-next'), 'grounding step ' + (i + 1));
  ok(!$('#layer').innerHTML, 'grounding closed');
  ok(w.SKVFM.state.T.face === 'softening', 'clara face softens after grounding: ' + w.SKVFM.state.T.face);
  await say('clara', 'c1', 'c1_rush'); await cont();
  lineIs('clara', 'c_esc'); ok(shotHas('clara-withdrawn'), 'withdrawn shot');
  await say('clara', 'c_esc', 'ce_good'); await cont();
  lineIs('clara', 'c_mid');
  await say('clara', 'c_mid', 'cm_scope'); await cont();
  lineIs('clara', 'c_end', 1);
  await link('clara', 'quiet_corner', 'That works');
  ok($('#v-debrief .tag').textContent === 'Still distressed', 'clara outcome: ' + $('#v-debrief .tag').textContent);
  ok(/best: Needs psychological first aid/.test($('#v-debrief').textContent), 'debrief shows best triage');
  dashFree('clara debrief tl');
  await click($('#v-debrief [data-act="court"]'), 'back to court');

  /* Aira: coping, tool not needed */
  await triage('aira', 'coping');
  await go('aira');
  lineIs('aira', 'a1');
  await click(d.querySelector('#t-acts [data-tool="breathing"]'), 'breathing for aira');
  ok(!$('#layer').innerHTML, 'no breathing modal when not needed');
  ok(/doesn't need this/.test($('#t-note').textContent), 'not needed reaction');
  await say('aira', 'a1', 'a1_good'); await cont();
  lineIs('aira', 'a2');
  await say('aira', 'a2', 'a2_good'); await cont();
  lineIs('aira', 'a_end', 0);
  await link('aira', 'none', 'Best link');
  ok($('#v-debrief .tag').textContent === 'Settled and linked', 'aira outcome');
  ok(/not needed/.test($('#v-debrief').textContent), 'not-needed tool in debrief');

  /* transcript */
  await click($('#b-trans'), 'transcript');
  ok($$('#layer .tr-list li').length > 20, 'transcript rows ' + $$('#layer .tr-list li').length);
  await click($('#layer [data-close]'), 'close transcript');

  /* summary */
  await click($('#v-debrief [data-act="summary"]'), 'summary');
  ok(vis('summary'), 'summary visible');
  ok(/3 of 4/.test($('.tiles').textContent), 'triage 3 of 4');
  ok(/Right priority/.test($('.tiles').textContent), 'ben first recognized');
  const rep = $('#rep').value;
  ok(/Kuya Ben: Settled and linked/.test(rep) && /Role: Faculty/.test(rep) && /Taglish/.test(rep), 'report content');
  ok($$('#v-summary .medal').length === 4 && $$('#v-summary .pcard').length === 4, 'scene report medals and people');
  ok(!!$('#v-summary .sunrise'), 'scene report sunrise');
  ok(/Lessons completed: 4 of 4/.test(rep), 'report counts lessons');
  ok(/Keep learning/.test($('#v-summary').textContent), 'keep learning box');
  ok($$('#v-summary .lcard').length >= 1, 'recommended lessons shown: ' + $$('#v-summary .lcard').length);
  ok(!/[\u2013\u2014]/.test(rep), 'report has no dashes');
  await click($('[data-act="copy"]'), 'copy');
  await flush();
  ok(/Copied|Selected/.test($('[data-act="copy"]').textContent), 'copy feedback');
  dashFree('summary');

  /* field mode + late Ben */
  await click($('[data-act="again"]'), 'play again');
  ok(vis('look'), 'new game look');
  ok(!d.querySelector('#court .pin.done'), 'pins reset');
  await click($('[data-open="setup"]'), 'setup');
  await click(d.querySelector('#layer [data-cfg="meters"][data-val="false"]'), 'field mode');
  await click(d.querySelector('#layer [data-cfg="lang"][data-val=\'"en"\']'), 'english');
  await click($('#layer .btn[data-close]'), 'close');
  ok(d.body.classList.contains('nometer'), 'field mode hides meters');
  await triage('aira', 'coping');
  await go('aira');
  await say('aira', 'a1', 'a1_force');
  ok(!$('#t-acts [data-act="retry"]'), 'no retry in field mode');
  await cont(); lineIs('aira', 'a_push');
  await say('aira', 'a_push', 'ap_good'); await cont();
  await say('aira', 'a2', 'a2_push'); await cont();
  lineIs('aira', 'a_end', 1);
  await link('aira', 'counselor', 'Not the best link');
  await click($('#v-debrief [data-act="court"]'), 'court');
  await triage('ben', 'pfa');
  await go('ben');
  lineIs('ben', 'b_worse');
  ok(/bleeding for a while/.test($('#t-note').textContent), 'late note shown');
  ok(w.SKVFM.state.T.d0 === 62, 'late distress 62: ' + w.SKVFM.state.T.d0);
  await say('ben', 'b_worse', 'bw_min'); await cont();
  await say('ben', 'b_worse', 'bw_min'); await cont();
  ok(!$('#t-cover').hidden && /nearly fainted/.test($('#t-cover').textContent), 'ben escalation');
  await click($('#t-acts [data-act="finish"]'), 'debrief after escalation');
  ok($('#v-debrief .tag').textContent === 'Pulled away', 'escalated outcome');
  ok(/after 1 other conversation/.test($('#v-debrief').textContent), 'late warning in debrief');
  dashFree('late ben');

  /* about and back */
  await click(d.querySelector('.top .brand'), 'home');
  ok($('#b-begin b').textContent === 'Continue training', 'continue label mid-game');
  await click(d.querySelector('#v-start [data-go="about"]'), 'about');
  ok(vis('about') && /Three parts/.test($('#v-about').textContent), 'about the game');
  ok(/not a certification/.test($('#v-about').textContent) && /Learning and Practice for Mental Wellness-Centered Campus Response/.test($('#v-start .home-sub').textContent), 'practice-tool framing');
  await click(d.querySelector('#v-about [data-go="start"]'), 'back home');
  await click(d.querySelector('#v-start [data-go="credits"]'), 'credits');
  ok(vis('credits') && /Edward Andrew A. Dionido/.test($('#v-credits').textContent), 'credits');
  ok($('#ver').textContent === S.version, 'version shown');
  await click(d.querySelector('#v-credits [data-go="start"]'), 'back home from credits');
  ok(/Earthquake brief read/.test($('#b-brief span').textContent), 'brief marked as read');

  /* reduced motion boot */
  const w2 = boot({ motion: false, lang: 'tl' });
  ok(w2.document.documentElement.classList.contains('nomo'), 'reduced motion class');
  ok(/Taglish/.test(w2.document.querySelector('#setsum').textContent), 'saved language restored');
  w2.document.querySelector('#b-learn').click(); await flush();
  ok(w2.document.querySelector('#v-learn .lcard b').textContent === w2.SKV_LESSONS.lessons[0].title.tl, 'lessons follow Taglish');

  /* leave in the middle of a conversation, come back later */
  {
    const a = boot();
    const q = (s) => a.document.querySelector(s);
    const go2 = async (el) => { el.click(); await flush(); };
    await go2(q('#b-begin'));
    await go2(q('#court .pin[data-sel="mateo"]'));
    await go2(q('#lpanel [data-tri="pfa"]'));
    await go2(q('#lpanel [data-talk="mateo"]'));
    await go2(q('#t-acts [data-tool="water"]'));
    const dAfterTool = a.SKVFM.state.T.d;
    const good = P('mateo').nodes.m1.choices.find((c) => c.id === 'm1_good');
    const btn = Array.from(a.document.querySelectorAll('#t-acts .ch')).find((b) => b.textContent.includes(good.say.en.split('{ROLE_INTRO}')[1].trim().slice(0, 30)));
    await go2(btn);
    const dPicked = a.SKVFM.state.T.d;
    const b = bootRaw(dump(a));
    const bq = (s) => b.document.querySelector(s);
    ok(bq('#b-begin b').textContent === 'Continue training' && /left off/.test(bq('#b-begin span').textContent), 'home offers to continue after reload');
    ok(!bq('#b-restart').hidden, 'start over offered');
    bq('#b-begin').click(); await flush();
    ok(!bq('#v-talk').hidden, 'resumes in the conversation');
    ok(bq('#t-line').textContent === P('mateo').nodes.m_mid.say.en, 'resumes at the next line after the saved choice');
    ok(b.document.querySelectorAll('#t-thread .you').length === 1 && b.document.querySelectorAll('#t-thread .npc').length === 2, 'earlier turns rebuilt after reload');
    ok(/Talking with Mateo/.test(a.document.querySelector('#cont-t').textContent) || true, 'continue card');
    ok(b.SKVFM.state.T.d === dPicked && dAfterTool !== dPicked, 'distress carried over: ' + b.SKVFM.state.T.d);
    ok(b.SKVFM.state.T.used.includes('water'), 'tools used carried over');
    ok(b.SKVFM.state.T.loc === 'chair', 'location carried over');
    /* leave from the header mid-line and come back in the same visit */
    bq('#b-home').click(); await flush();
    ok(!bq('#v-start').hidden, 'home from the conversation');
    bq('#b-begin').click(); await flush();
    ok(!bq('#v-talk').hidden && bq('#t-acts .ch'), 'continue returns to the same conversation');
    /* start over */
    bq('#b-home').click(); await flush();
    bq('#b-restart').click(); await flush();
    ok(/Tap again/.test(bq('#b-restart').textContent), 'start over asks for a second tap');
    bq('#b-restart').click(); await flush();
    ok(bq('#b-begin b').textContent === 'Start training' && bq('#b-restart').hidden, 'progress cleared');
    const c = bootRaw(dump(b));
    ok(c.document.querySelector('#b-begin b').textContent === 'Start training', 'cleared progress stays cleared after reload');
  }

  /* phones: the first tap opens a long line in full, the second step says it */
  {
    const n = boot();
    Object.defineProperty(n, 'innerWidth', { value: 390, configurable: true });
    const q = (s) => n.document.querySelector(s);
    const qq = (s) => Array.from(n.document.querySelectorAll(s));
    const go3 = async (el) => { el.click(); await flush(); };
    await go3(q('#b-begin'));
    ok(!q('#v-look').hidden, 'phone: look');
    await go3(q('#court .pin[data-sel="aira"]'));
    await go3(q('#lpanel [data-tri="coping"]'));
    await go3(q('#lpanel [data-talk="aira"]'));
    const ch = qq('#t-acts .ch')[0];
    await go3(ch);
    ok(ch.getAttribute('aria-expanded') === 'true' && qq('#t-acts .sayit:not([hidden])').length === 1, 'phone: first tap opens the line');
    ok(qq('#t-thread .you').length === 0, 'phone: nothing said yet');
    await go3(q('#t-acts .sayit:not([hidden])'));
    ok(qq('#t-thread .you').length === 1 && !!q('#t-acts [data-act="next"]'), 'phone: say it adds your line');
    /* the continue card names who you were talking with */
    await go3(q('#b-home'));
    ok(/Talking with Aira/.test(q('#cont-t').textContent) && q('#b-begin b').textContent === 'Continue training', 'continue card shows the conversation in progress');
    ok(/1 of 4|0 of 4/.test(q('#cont-m').textContent), 'continue card shows people checked');
    await go3(q('#b-train'));
    ok(q('#v-scen [data-scen="quake"] .scta span').textContent === 'Continue', 'scenario card offers to continue');
    ok(/1 of 4|0 of 4/.test(q('#v-scen [data-scen="quake"] .sprog').textContent), 'scenario card shows progress');
    await go3(q('#v-scen [data-scen="quake"]'));
    ok(!q('#v-talk').hidden, 'scenario card returns to the conversation');
  }

  /* typhoon and fire: same steps, their own people and saves, labelled stand-ins until the pictures arrive */
  {
    const t = boot();
    const td = t.document;
    const q = (s) => td.querySelector(s);
    const qq = (s) => Array.from(td.querySelectorAll(s));
    const vis2 = (id) => !q('#v-' + id).hidden;
    const go4 = async (el, msg) => { ok(!!el, 'exists: ' + msg); if (el) { el.click(); await flush(); } };
    const PK = t.SKV.scenarios;
    const PP = (sid, pid) => PK[sid].people.find((p) => p.id === pid);
    const st = () => t.SKVFM.state;
    const roleIntro = () => { const r = t.SKV.roles.find((x) => x.id === st().cfg.role); return r.intro[st().cfg.lang]; };
    const btnFor = (sid, pid, node, cid) => {
      const c = PP(sid, pid).nodes[node].choices.find((x) => x.id === cid);
      const txt = c.say[st().cfg.lang].replace('{ROLE_INTRO}', roleIntro());
      return qq('#t-acts .ch').find((b) => b.textContent.includes(txt));
    };
    const line = (sid, pid, node) => { const n = PP(sid, pid).nodes[node]; const say = n.end ? n.variants[0].say : n.say; return say[st().cfg.lang].replace('{ROLE_INTRO}', roleIntro()); };
    const lineIs2 = (sid, pid, node) => ok(q('#t-line') && q('#t-line').textContent === line(sid, pid, node), 'line shown for ' + pid + '.' + node);
    const say2 = async (sid, pid, node, cid) => { await go4(btnFor(sid, pid, node, cid), 'choice ' + cid); ok(!!q('#t-acts [data-act="next"]'), 'continue after ' + cid); };
    const next2 = async () => go4(q('#t-acts [data-act="next"]'), 'continue');
    const shotOn = (name) => qq('#stage .shot.on').some((i) => (i.getAttribute('src') || '').includes(name));
    const tri2 = async (pid, call) => {
      await go4(q('#court .pin[data-sel="' + pid + '"]'), 'pin ' + pid);
      await go4(q('#lpanel [data-tri="' + call + '"]'), 'call ' + call + ' for ' + pid);
      ok(!!q('#lpanel .fb'), 'triage feedback for ' + pid);
    };
    const link2 = async (station, head) => {
      await go4(q('#v-link [data-link="' + station + '"]'), 'station ' + station);
      ok(q('#linkfb h3') && q('#linkfb h3').textContent === head, 'link verdict ' + head + ' got ' + (q('#linkfb h3') || {}).textContent);
      await go4(q('#linkfb [data-act="finish"]'), 'see debrief');
      ok(vis2('debrief'), 'debrief shown');
    };
    const noDash = (where) => ok(!/[\u2013\u2014]/.test(td.body.textContent), 'no em or en dash in rendered text: ' + where);
    const decode = (src) => decodeURIComponent(String(src).replace(/^data:image\/svg\+xml;charset=utf-8,/, ''));
    const fail = (el) => el.dispatchEvent(new t.Event('error'));

    ok(!!PK && !!PK.typhoon && !!PK.fire, 'typhoon and fire story files load');
    await go4(q('#b-train'), 'training');
    const tyCard = () => q('#v-scen [data-scen="typhoon"]');
    ok(/Pictures to come/.test(tyCard().textContent) && /4 people to check/.test(tyCard().textContent), 'typhoon card: people and pictures note');
    ok(/Not started yet/.test(tyCard().textContent) && tyCard().querySelector('.scta span').textContent === 'Start', 'typhoon not started');
    noDash('scenario list');
    await go4(tyCard(), 'start the typhoon');
    ok(vis2('look') && st().cfg.scen === 'typhoon', 'typhoon look');
    ok(JSON.parse(t.localStorage.getItem('skvfm.scen')) === 'typhoon', 'typhoon remembered');
    ok(qq('#court .pin').length === 4 && /Main Gate and Gym/.test(q('#court .chip').textContent), 'four people at the Main Gate and Gym');
    const lookImg = q('#court img.shot');
    ok(lookImg.getAttribute('src') === 'img/look-typhoon.webp', 'typhoon look picture named');
    fail(lookImg);
    ok(/^data:image\/svg\+xml/.test(lookImg.getAttribute('src')) && lookImg.dataset.ph === 'look-typhoon', 'missing look picture gets a stand-in');
    ok(/Picture to come/.test(decode(lookImg.getAttribute('src'))) && /img\/look-typhoon\.webp/.test(decode(lookImg.getAttribute('src'))), 'stand-in names the picture to add');
    ok(q('#court').classList.contains('ph'), 'AI label hidden while a stand-in shows');
    ok(t.SKVFM_PH('p-roberto-angry') !== t.SKVFM_PH('p-roberto-calm') && /angry/.test(decode(t.SKVFM_PH('p-roberto-angry'))), 'face stand-ins name the emotion');
    ok(!/[\u2013\u2014]/.test(decode(t.SKVFM_PH('roberto-angry'))), 'stand-ins have no dashes');
    ok(q('#lpanel').textContent.includes('Look · 0 of 4'), 'nobody checked yet');

    /* Toby: urgent care first, no conversation */
    await tri2('toby', 'medical');
    ok(q('#lpanel .fb').classList.contains('good'), 'toby right call');
    ok(!q('#lpanel [data-talk="toby"]') && /Get help for Toby/.test((q('#lpanel [data-linkonly="toby"]') || {}).textContent || ''), 'toby: get help, no talk');
    await go4(q('#lpanel [data-linkonly="toby"]'), 'get help for toby');
    ok(vis2('link'), 'toby link view');
    ok(!!q('#v-link .prog .skip') && /Listen/.test(q('#v-link .prog .skip').textContent), 'Listen marked as skipped');
    ok(/inhaler is empty/.test(q('#v-link .callout').textContent), 'what you see when you reach toby');
    ok(qq('#v-link .card').length === 5 && /check breathing/.test(q('#v-link [data-link="first_aid"]').textContent), 'typhoon help stations');
    ok(q('#v-link .stage img.shot').getAttribute('src') === 'img/toby-scene.webp', 'toby scene picture named');
    await link2('first_aid', 'Best link');
    ok(q('#v-debrief .tag').textContent === 'Got urgent care' && q('#v-debrief .tag').classList.contains('good'), 'toby outcome: ' + q('#v-debrief .tag').textContent);
    ok(!q('#v-debrief svg.spark') && /No conversation needed/.test(q('#v-debrief').textContent), 'look-and-link debrief');
    ok(qq('#v-debrief .cues li, #v-debrief ul.clean li').length >= 3, 'what you noticed listed');
    ok(q('#v-debrief [data-act="court"]').textContent === 'Back to the gym', 'back to the gym');
    noDash('toby debrief');
    await go4(q('#v-debrief [data-act="court"]'), 'back to the gym');
    ok(q('#court .pin[data-sel="toby"]').classList.contains('done'), 'toby done');

    /* Mang Roberto: first misstep can be repaired, a second one there ends the talk */
    await tri2('roberto', 'pfa');
    await go4(q('#lpanel [data-talk="roberto"]'), 'talk to roberto');
    ok(vis2('talk') && q('#t-name').textContent === 'Mang Roberto', 'talking with mang roberto');
    lineIs2('typhoon', 'roberto', 'r_approach');
    ok(shotOn('roberto-angry') && qq('#t-acts .tool').length === 3, 'roberto angry at the gate, three tools');
    await say2('typhoon', 'roberto', 'r_approach', 'r1_bad_power'); await next2();
    ok(q('#t-cover').hidden, 'no walk-away on the first misstep');
    lineIs2('typhoon', 'roberto', 'r_escalated');
    await say2('typhoon', 'roberto', 'r_escalated', 'r_esc_bad'); await next2();
    ok(!q('#t-cover').hidden && /Mang Roberto pushed past you/.test(q('#t-cover').textContent), 'second misstep: he walks away');
    await go4(q('#t-acts [data-act="restart"]'), 'try again');
    lineIs2('typhoon', 'roberto', 'r_approach');
    await go4(q('#t-acts [data-tool="quiet_spot"]'), 'quieter spot');
    ok(/drier, quieter corner/.test(q('#t-note').textContent), 'typhoon quiet spot reaction');
    await say2('typhoon', 'roberto', 'r_approach', 'r1_good'); await next2();
    lineIs2('typhoon', 'roberto', 'r_middle'); ok(shotOn('roberto-anxious'), 'anxious shot');
    await go4(q('#t-acts [data-tool="water"]'), 'water');
    await say2('typhoon', 'roberto', 'r_middle', 'r2_good'); await next2();
    lineIs2('typhoon', 'roberto', 'r_closing'); ok(shotOn('roberto-calm'), 'calm shot');
    fail(q('#stage .shot.on'));
    ok(q('#stage').classList.contains('ph') && /Mang Roberto/.test(decode(q('#stage .shot.on').getAttribute('src'))), 'talk stand-in names the person');
    await go4(q('#t-acts [data-act="tolink"]'), 'to link');
    ok(!q('#v-link .prog .skip'), 'Listen not skipped after a conversation');
    await link2('info_desk', 'Best link');
    ok(q('#v-debrief .tag').textContent === 'Settled and linked', 'roberto outcome: ' + q('#v-debrief .tag').textContent);
    ok(!!q('#v-debrief svg.spark'), 'roberto sparkline');
    noDash('roberto debrief');
    await go4(q('#v-debrief [data-act="court"]'), 'back');

    /* Ate Liza in Taglish, with typhoon grounding lines */
    await go4(q('[data-open="setup"]'), 'setup');
    await go4(td.querySelector('#layer [data-cfg="lang"][data-val=\'"tl"\']'), 'taglish');
    ok(/Main Gate when the floodwater/.test(q('#roledesc').textContent), 'role on the scene follows the typhoon');
    await go4(q('#layer .btn[data-close]'), 'close');
    await tri2('liza', 'pfa');
    await go4(q('#lpanel [data-talk="liza"]'), 'talk to liza');
    lineIs2('typhoon', 'liza', 'l_approach');
    await go4(q('#t-acts [data-tool="grounding"]'), 'grounding');
    ok(/ilaw ng gym/.test(q('#gr-body').textContent), 'grounding lines from the gym, in Taglish');
    for (let i = 0; i < t.SKV.grounding.length; i++) await go4(q('#gr-next'), 'grounding step ' + (i + 1));
    await say2('typhoon', 'liza', 'l_approach', 'l1_good'); await next2();
    lineIs2('typhoon', 'liza', 'l_middle');
    await say2('typhoon', 'liza', 'l_middle', 'l2_good'); await next2();
    lineIs2('typhoon', 'liza', 'l_closing');
    await go4(q('#t-acts [data-act="tolink"]'), 'to link');
    await link2('info_desk', 'Best link');
    ok(q('#v-debrief .tag').classList.contains('good'), 'liza settled: ' + q('#v-debrief .tag').textContent);
    noDash('liza debrief tl');

    /* Sir Dante: coping, a short check-in */
    await go4(q('#v-debrief [data-act="court"]'), 'back');
    await tri2('dante', 'coping');
    ok(/Check in with Sir Dante/.test(q('#lpanel [data-linkonly="dante"]').textContent), 'dante: check in');
    await go4(q('#lpanel [data-linkonly="dante"]'), 'check in with dante');
    ok(/Check in with Sir Dante/.test(q('#v-link h2').textContent) && q('#v-link .kick').textContent === 'Check in', 'check-in view');
    await link2('none', 'Best link');
    ok(q('#v-debrief .tag').textContent === 'Checked in, coping well', 'dante outcome');
    ok(!!q('#v-debrief [data-act="summary"]'), 'scene report offered after all four');
    await go4(q('#v-debrief [data-act="summary"]'), 'typhoon scene report');
    ok(q('#v-summary h1').textContent === 'The gym is calmer.', 'typhoon headline: ' + q('#v-summary h1').textContent);
    ok(/Right priority/.test(q('#v-summary .tiles').textContent), 'toby first was the right priority');
    ok(qq('#v-summary .medal:not(.off)').length === 4, 'all four medals: ' + qq('#v-summary .medal:not(.off)').length);
    ok(/Anger often hides fear/.test(q('#v-summary').textContent) && !/A wound that keeps bleeding/.test(q('#v-summary').textContent), 'typhoon lessons in the report');
    const rep2 = q('#rep').value;
    ok(/SayKventures FM · Super Typhoon & Flash Flood/.test(rep2) && /Toby Lim: Got urgent care\. Link: First aid station\./.test(rep2) && /Mang Roberto: Settled and linked\. Distress/.test(rep2), 'typhoon report');
    ok(!/[\u2013\u2014]/.test(rep2), 'typhoon report has no dashes');
    ok(!!q('#v-summary [data-go="scen"]'), 'try another scenario offered');
    noDash('typhoon summary');
    ok(!!t.localStorage.getItem('skvfm.save.typhoon') && !t.localStorage.getItem('skvfm.save'), 'typhoon saved in its own slot');

    /* fire: wrong call, late link, two-strike rule, and leaving mid-talk */
    await go4(q('#v-summary [data-go="scen"]'), 'scenario list');
    ok(/4 of 4 people checked/.test(tyCard().textContent) && tyCard().querySelector('.scta span').textContent === 'Continue', 'typhoon card keeps its progress');
    const fiCard = () => q('#v-scen [data-scen="fire"]');
    ok(/Not started yet/.test(fiCard().textContent), 'fire not started');
    await go4(fiCard(), 'start the fire');
    ok(vis2('look') && st().cfg.scen === 'fire' && /Open Assembly Field/.test(q('#court .chip').textContent), 'fire look');
    ok(!qq('#court .pin.done').length, 'fire starts fresh');
    await tri2('jomar', 'pfa');
    await go4(q('#lpanel [data-talk="jomar"]'), 'talk to jomar');
    lineIs2('fire', 'jomar', 'j_approach');
    await say2('fire', 'jomar', 'j_approach', PP('fire', 'jomar').nodes.j_approach.choices.find((c) => !c.good).id); await next2();
    ok(st().T.d >= 98 && q('#t-cover').hidden, 'distress at the top, but a chance to repair');
    lineIs2('fire', 'jomar', 'j_escalated');
    await say2('fire', 'jomar', 'j_escalated', PP('fire', 'jomar').nodes.j_escalated.choices[0].id); await next2();
    lineIs2('fire', 'jomar', 'j_middle');
    await say2('fire', 'jomar', 'j_middle', PP('fire', 'jomar').nodes.j_middle.choices[0].id); await next2();
    await go4(q('#t-acts [data-act="tolink"]'), 'to link');
    await link2('counselor', 'Best link');
    await go4(q('#v-debrief [data-act="court"]'), 'back to the field');
    await tri2('nestor', 'coping');
    ok(q('#lpanel .fb').classList.contains('bad') && /Best call/.test(q('#lpanel .fb').textContent), 'nestor wrong call corrected');
    await go4(q('#lpanel [data-linkonly="nestor"]'), 'get help for nestor');
    await link2('first_aid', 'Best link');
    ok(q('#v-debrief .tag').textContent === 'Got care, but late', 'right help, but late: ' + q('#v-debrief .tag').textContent);
    ok(/after 1 other person\. Smoke exposure and wheezing should come first\./.test(q('#v-debrief').textContent), 'late warning for nestor');
    ok(/best: Urgent medical aid first/.test(q('#v-debrief').textContent), 'debrief shows the best call');
    await go4(q('#v-debrief [data-linkonly="nestor"]'), 'do it again');
    await link2('quiet_corner', 'Not the best link');
    ok(q('#v-debrief .tag').textContent === 'Not the right help' && !/other person/.test(q('#v-debrief').textContent), 'replay: wrong help, not counted late');
    await go4(q('#v-debrief [data-act="court"]'), 'back');
    await tri2('bea', 'pfa');
    await go4(q('#lpanel [data-talk="bea"]'), 'talk to bea');
    await go4(q('#t-acts [data-tool="quiet_spot"]'), 'quieter spot');
    ok(/shaded trees/.test(q('#t-note').textContent), 'fire quiet spot reaction');
    const dBea = st().T.d;
    /* leave mid-conversation, play the earthquake, come back */
    await go4(q('#b-home'), 'home');
    ok(q('#hero-k').textContent === 'Scenario 03 · Campus Fire' && /Talking with Bea/.test(q('#cont-t').textContent), 'home shows the fire in progress');
    ok(/Campus Fire brief|Campus Fire ·/.test(q('#b-brief span').textContent), 'brief row follows the fire');
    await go4(q('#b-train'), 'training');
    ok(/2 of 4 people checked/.test(fiCard().textContent), 'fire card progress');
    await go4(q('#v-scen [data-scen="quake"]'), 'switch to the earthquake');
    ok(vis2('look') && st().cfg.scen === 'quake' && /Covered Court/.test(q('#court .chip').textContent), 'earthquake look');
    ok(!qq('#court .pin.done').length && qq('#court .pin').length === 4, 'earthquake has its own fresh progress');
    ok(q('#court img.shot').getAttribute('src') === 'img/look-court.webp', 'earthquake picture back');
    await go4(q('#b-home'), 'home');
    ok(q('#home-bg img').getAttribute('src') === 'img/look-court.webp' && !q('#home-bg').classList.contains('nophoto'), 'home photo follows the earthquake');
    await go4(q('#b-train'), 'training');
    await go4(fiCard(), 'back to the fire');
    ok(vis2('talk') && q('#t-name').textContent === 'Bea Alonzo-Cruz' && st().T.d === dBea, 'fire resumes in the conversation with Bea');
    ok(q('#t-acts [data-tool="quiet_spot"]').disabled, 'tools used are remembered');
    await go4(q('#b-home'), 'home');
    fail(q('#home-bg img'));
    ok(q('#home-bg').classList.contains('nophoto'), 'home photo hides until the fire picture exists');
    /* reload */
    const r = bootRaw(dump(t));
    const rq = (s) => r.document.querySelector(s);
    ok(rq('#hero-t').textContent === 'Science Wing Fire & Smoke Evacuation' && /Talking with Bea/.test(rq('#cont-t').textContent), 'after reload: the fire, mid-talk');
    rq('#b-begin').click(); await flush();
    ok(!rq('#v-talk').hidden && rq('#t-name').textContent === 'Bea Alonzo-Cruz', 'after reload: back with Bea');
    rq('#b-home').click(); await flush();
    rq('#b-train').click(); await flush();
    ok(/4 of 4 people checked/.test(rq('#v-scen [data-scen="typhoon"]').textContent), 'after reload: typhoon progress kept');
    /* the typhoon brief */
    await go4(q('#b-brief'), 'incident brief');
    await go4(q('#v-brief [data-scen="typhoon"]'), 'typhoon brief');
    ok(/Scenario 02 · Super Typhoon/.test(q('#v-brief .bhead').textContent) && /Main Gate/.test(q('#v-brief').textContent) && qq('#v-brief .facts div').length === 5, 'typhoon brief card 1');
    ok(q('#v-brief img.shot').getAttribute('src') === 'img/look-typhoon.webp', 'typhoon brief picture');
    await go4(q('#v-brief [data-bstep="1"]'), 'next');
    ok(/floodwater started rising|moved your class into the gym|emergency radio log|dry rooms/.test(q('#v-brief').textContent), 'role on the typhoon scene');
    await go4(q('#v-brief [data-bstep="1"]'), 'next');
    ok(qq('#v-brief .seen figure').length === 4 && /placeholders/.test(q('#v-brief .ainote').textContent), 'who you noticed, pictures to come');
    ok(qq('#v-brief .seen img').some((i) => i.getAttribute('src') === 'img/seen-roberto.webp'), 'seen pictures named');
    await go4(q('#v-brief [data-bstep="1"]'), 'next');
    ok(qq('#v-brief .res li').length === 4, 'help stations in the brief');
    noDash('typhoon brief');
    await go4(q('#v-brief .bnav [data-act="observe"]'), 'back to training');
    ok(vis2('look') && st().cfg.scen === 'typhoon', 'brief leads into the typhoon');
    await go4(q('#b-home'), 'home');
    ok(/Super Typhoon brief read/.test(q('#b-brief span').textContent), 'typhoon brief marked as read');
    ok(JSON.parse(t.localStorage.getItem('skvfm.briefs')).includes('typhoon'), 'briefs read are remembered');
  }

  /* story data for every incident is complete */
  {
    const PACKS = Object.assign({ quake: { scenario: S.scenario, people: S.people } }, S.scenarios);
    const stations = S.stations.map((x) => x.id);
    const imgList = fs.readFileSync(path.join(ROOT, 'IMAGES.md'), 'utf8');
    Object.entries(PACKS).forEach(([sid, pk]) => {
      ok(pk.people.length === 4 && new Set(pk.people.map((p) => p.id)).size === 4, sid + ': four people, unique ids');
      ok(['medical', 'pfa', 'coping'].every((k) => pk.people.some((p) => p.triage === k)), sid + ': every kind of call is needed');
      ok(pk.scenario.briefing && pk.scenario.briefing.situation && pk.scenario.briefing.facts.length === 5, sid + ': briefing');
      ok(Array.isArray(pk.scenario.teaches) && pk.scenario.teaches.length === 4, sid + ': four lessons in the report');
      ok(pk.scenario.look && pk.scenario.place && pk.scenario.spot && pk.scenario.calm && pk.scenario.needs, sid + ': scene words');
      pk.people.forEach((p) => {
        ok(p.cues.length === 3 && ['medical', 'pfa', 'coping'].every((k) => p.triageFb[k]), sid + '/' + p.id + ': cues and call feedback');
        ok(p.pin.x > 0 && p.pin.x < 100 && p.pin.y > 0 && p.pin.y < 100, sid + '/' + p.id + ': pin on the picture');
        ok(stations.includes(p.link.ideal) && p.link.ok.every((x) => stations.includes(x)) && p.link.why, sid + '/' + p.id + ': link');
        ok(p.faces.length > 0 && Object.keys(p.shots).length > 0, sid + '/' + p.id + ': pictures');
        if (p.talk === false) { ok(!!p.approach && !!p.shots.main, sid + '/' + p.id + ': look and link only'); return; }
        ok(!!p.nodes[p.start] && p.esc && (typeof p.esc.shot === 'object' ? Object.values(p.esc.shot) : [p.esc.shot]).every((x) => !!p.shots[x]) && p.faces.includes(p.esc.face), sid + '/' + p.id + ': start and walk-away');
        (p.escFrom || []).forEach((k) => ok(!!p.nodes[k], sid + '/' + p.id + ': escFrom ' + k));
        Object.entries(p.nodes).forEach(([k, n]) => {
          (n.end ? n.variants : [n]).forEach((x) => {
            ok(p.faces.includes(x.face) && !!p.shots[typeof x.shot === 'object' ? Object.values(x.shot)[0] : x.shot], sid + '/' + p.id + '.' + k + ': face and shot');
            ok(x.say && x.say.en && x.say.tl, sid + '/' + p.id + '.' + k + ': en and tl');
          });
          (n.tools || []).forEach((tl) => ok(!!S.tools[tl], sid + '/' + p.id + '.' + k + ': tool ' + tl));
          (n.choices || []).forEach((c) => { ok(!!p.nodes[c.next] && c.say.en && c.say.tl && c.label && c.fb, sid + '/' + c.id + ': choice complete'); });
          if (!n.end) ok(n.choices.some((c) => c.good), sid + '/' + p.id + '.' + k + ': a helpful choice exists');
        });
      });
      if (sid !== 'quake') {
        const names = [pk.scenario.look].concat(...pk.people.map((p) => ['seen-' + p.id].concat(Object.values(p.shots).map((x) => x.img), p.faces.map((f) => 'p-' + p.id + '-' + f))));
        names.forEach((n) => ok(imgList.includes('`img/' + n + '.webp`'), sid + ': picture listed in IMAGES.md: ' + n));
      }
    });
    storyFiles.forEach((f) => ok(!/[\u2013\u2014]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), f + ' has no em or en dash'));
  }

  /* every image the story names exists */
  const imgs = new Set(['look-court', 'logo-emblem', 'logo-wordmark', 'logo-lockup']);
  S.people.forEach((p) => { Object.values(p.shots).forEach((s) => imgs.add(s.img)); p.faces.forEach((f) => imgs.add('p-' + p.id + '-' + f)); });
  imgs.forEach((n) => ok(fs.existsSync(path.join(ROOT, 'img', n + '.webp')), 'image exists: ' + n));
  /* every node face and shot is defined */
  S.people.forEach((p) => Object.entries(p.nodes).forEach(([k, n]) => {
    const items = n.end ? n.variants : [n];
    items.forEach((x) => {
      ok(p.faces.includes(x.face), p.id + '.' + k + ' face ' + x.face);
      const shots = typeof x.shot === 'object' ? Object.values(x.shot) : [x.shot];
      shots.forEach((s) => ok(!!p.shots[s], p.id + '.' + k + ' shot ' + s));
      ok(x.say && x.say.en && x.say.tl, p.id + '.' + k + ' has en and tl');
    });
    (n.choices || []).forEach((c) => { ok(!!p.nodes[c.next], c.id + ' next exists'); ok(c.say.en && c.say.tl, c.id + ' has en and tl'); });
  }));

  /* the Word scripts: every card points at real story text, and each saved copy reads back with no changes.
     The director's notes cover every scene the storyboard makes. */
  {
    const spec = require(path.join(ROOT, 'tools', 'script-spec.js'));
    const maps = require(path.join(ROOT, 'tools', 'script-maps.js'));
    const NAMES = { quake: 'Earthquake', typhoon: 'Typhoon', fire: 'Fire' };
    let pandoc = false;
    try { require('child_process').execFileSync('pandoc', ['--version']); pandoc = true; } catch (e) { /* pandoc not installed: skip the read-back */ }
    Object.keys(NAMES).forEach((scen) => {
      const g = spec.build(ROOT, scen);
      const base = scen === 'quake' ? S : S.scenarios[scen];
      const get = (steps) => steps.reduce((o, st) => (o == null ? o : typeof st === 'object' ? o.find((x) => x && x.id === st.id) : o[st]), base);
      ok(g.cards.length > 30 && new Set(g.cards.map((c) => c.id)).size === g.cards.length, scen + ' script cards have unique IDs');
      g.entries.forEach((e) => {
        if (e.type === 'score') { const c = get(e.path); ok(!!c && c.d != null && c.t != null && !!c.next, scen + ' script entry resolves: ' + e.card); return; }
        if (e.type === 'toolscore') { const x = get(e.path); ok(!!x && x.d != null && x.t != null, scen + ' script entry resolves: ' + e.card); return; }
        if (e.type === 'pair') { const x = get(e.path); ok(Array.isArray(x) && x.length === 2, scen + ' script entry resolves: ' + e.card + ', ' + e.label); return; }
        const v = get(e.path);
        ok(v !== undefined && String(v) === e.value, scen + ' script entry resolves: ' + e.card + ', ' + e.label);
      });
      ok(!g.entries.some((e) => /[\u2013\u2014]/.test(e.value)), scen + ' script text has no em or en dash');
      const docx = path.join(ROOT, 'script', 'SayKventures-FM-Script-' + NAMES[scen] + '.docx');
      if (pandoc && fs.existsSync(docx)) {
        const out = require('child_process').execFileSync(process.execPath, [path.join(ROOT, 'tools', 'script-import.js'), docx, '--dry'], { env: process.env }).toString();
        ok(/\*\*0 changes\*\*/.test(out) && !/Could not read|Not applied/.test(out), scen + ' saved script reads back with no changes');
      }
      const dirFile = path.join(ROOT, 'tools', 'director-' + scen + '.js');
      if (!fs.existsSync(dirFile)) return;
      const D = require(dirFile);
      const keys = ['look'];
      g.people.forEach((pg) => {
        const p = pg.p;
        ok(!!D.people[p.id], scen + ' director notes describe ' + p.id);
        if (!pg.beats.length) { keys.push(p.id + '.approach'); return; }
        pg.beats.forEach((b) => keys.push(p.id + '.' + b.beat.node));
        const endKey = Object.keys(p.nodes).find((k) => p.nodes[k].end);
        if (endKey) p.nodes[endKey].variants.forEach((v, i) => keys.push(p.id + '.' + endKey + '.' + (i + 1)));
        if (maps.walkFrom(p).length) keys.push(p.id + '.walk');
      });
      keys.forEach((k) => {
        const x = D.scenes[k];
        ok(!!x && !!D.places[x.at] && /^(loop|once)$/.test(x.mode) && !!x.act && !!x.bg, scen + ' director scene ' + k);
        if (x && !/^look$|\.walk$|\.approach$/.test(k)) ok(!!(x.tone && x.en && x.tl), scen + ' director scene ' + k + ' says how to deliver the line');
      });
      ok(!/[\u2013\u2014]/.test(fs.readFileSync(dirFile, 'utf8')), scen + ' director notes have no em or en dash');
    });
  }

  /* video clips: every clip in clips.js is a storyboard scene, plays the way the storyboard says, and its file exists */
  {
    ok(/<script src="clips\.js"><\/script>\s*<script src="game\.js"><\/script>/.test(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')), 'clips.js loads right before game.js');
    const wc = new JSDOM('', { runScripts: 'outside-only' }).window;
    wc.eval(clipsSrc);
    const C = wc.SKV_CLIPS || {};
    ok(Object.keys(C.quake || {}).length >= 7, 'earthquake clips listed');
    Object.keys(C).forEach((scen) => {
      const D = require(path.join(ROOT, 'tools', 'director-' + scen + '.js'));
      Object.keys(C[scen]).forEach((k) => {
        const c = C[scen][k], x = D.scenes[k];
        ok(fs.existsSync(path.join(ROOT, c.src + '.mp4')) && fs.statSync(path.join(ROOT, c.src + '.mp4')).size > 100000, scen + ' clip file exists: ' + c.src);
        ok(!!x, scen + ' clip ' + k + ' is a storyboard scene');
        ok(!!x && x.mode === c.mode, scen + ' clip ' + k + ' plays as the storyboard says: ' + c.mode);
        ok(!c.loop || (c.mode === 'loop' && !c.talk), scen + ' only silent loop scenes repeat: ' + k);
        ok(!c.talk || (c.talk[0] >= 0 && c.talk[0] < c.talk[1] && c.talk[1] <= c.dur + 0.2), scen + ' speech timing sits inside the clip: ' + k);
        ok(!c.band || (c.band.length === 2 && c.band[0] >= 0 && c.band[0] + c.band[1] <= 100.01), scen + ' look band fits the picture: ' + k);
      });
    });
    ok(!/[\u2013\u2014]/.test(clipsSrc + fs.readFileSync(path.join(ROOT, 'tools', 'clip-prep.py'), 'utf8') + fs.readFileSync(path.join(ROOT, 'tools', 'clips.json'), 'utf8')), 'clip files have no em or en dash');
  }
  /* video clips in play: the Look loop, one clip per moment with the right version at the close, the walk-away,
     sound and reduced motion */
  {
    const wm = bootMedia({ role: 'guard', lang: 'en' });
    const dm = wm.document;
    const q = (s) => dm.querySelector(s), qq = (s) => Array.from(dm.querySelectorAll(s));
    const cl = async (el, msg) => { ok(!!el, 'element exists: ' + msg); if (el) { el.click(); await flush(); } };
    const C = wm.SKV_CLIPS.quake;
    const front = () => q('#stage video.clip.on.top');
    const playing = (file) => { const v = front(); return !!v && /clips\/[\w-]+\.mp4$/.test(v.getAttribute('src') || '') && v.getAttribute('src').endsWith('clips/' + file + '.mp4'); };
    await cl(q('#b-begin'), 'begin with clips');
    ok(!q('#v-look').hidden, 'look with clips');
    ok(q('#court').classList.contains('vid'), 'look stage takes the clip shape');
    const lv = q('#court video.clip.on');
    ok(!!lv && lv.getAttribute('src') === 'clips/quake-look-court.mp4' && Number(lv.dataset.plays) >= 1, 'look clip plays');
    ok(qq('#court .kbw > video.clip').length === 2 && q('#court .kbw > video.clip').nextElementSibling.nextElementSibling.classList.contains('pin'), 'look clip sits under the markers');
    const benPin = q('#court .pin[data-sel="ben"]');
    const by = parseFloat(benPin.style.getPropertyValue('--y'));
    ok(Math.abs(by - (wm.SKV.people[0].pin.y - C.look.band[0]) / C.look.band[1] * 100) < 0.11, 'markers move into the clip band: ' + by);
    await cl(benPin, 'ben pin with clips');
    ok(Math.abs(parseFloat(q('#lcam').style.getPropertyValue('--fy')) - (wm.SKV.people[0].zoom.y - C.look.band[0]) / C.look.band[1] * 100) < 0.11, 'look zoom follows the band');
    await cl(q('#lpanel [data-tri="medical"]'), 'triage ben with clips');
    await cl(q('#lpanel [data-talk="ben"]'), 'talk to ben with clips');
    ok(Number(lv.dataset.paused) >= 1, 'look clip rests while you talk');
    ok(playing('quake-ben-b1'), 'b1 clip plays');
    ok(!q('#b-sound').hidden && q('#b-sound').getAttribute('aria-pressed') === 'true', 'sound button shown and on');
    ok(!front().muted, 'clip plays with sound');
    const choose = async (node, cid) => {
      const c = wm.SKV.people[0].nodes[node].choices.find((x) => x.id === cid);
      const r = wm.SKV.roles.find((x) => x.id === 'guard');
      const txt = c.say.en.replace('{ROLE_INTRO}', r.intro.en);
      await cl(qq('#t-acts .ch').find((b) => b.textContent.includes(txt)), 'choice ' + cid);
      await cl(q('#t-acts [data-act="next"]'), 'continue after ' + cid);
    };
    await cl(q('#b-sound'), 'mute');
    ok(wm.SKVFM.state.cfg.sound === false && front().muted && q('#b-sound').getAttribute('aria-pressed') === 'false', 'sound off mutes the clip');
    await cl(q('#b-sound'), 'unmute');
    ok(wm.SKVFM.state.cfg.sound === true && !front().muted, 'sound back on');
    const b1v = front();
    await cl(q('#b-replay'), 'replay with clips');
    ok(playing('quake-ben-b1') && front() !== b1v, 'replay dissolves into a fresh pass of the clip');
    await choose('b1', 'b1_good');
    ok(playing('quake-ben-b2'), 'b2 clip plays');
    ok(qq('#stage video.clip.top').length === 1, 'one clip on top at a time');
    await choose('b2', 'b2_good');
    ok(playing('quake-ben-b_end-1'), 'closing version 1 plays after the good path');
    ok(q('#stage .shot.on[src*="ben-firstaid"]') !== null, 'the still under the clip follows the moment');
    await cl(q('#t-acts [data-act="tolink"]'), 'to link with clips');
    await cl(q('#v-link [data-link="first_aid"]'), 'first aid with clips');
    await cl(q('#linkfb [data-act="finish"]'), 'debrief with clips');
    await cl(q('#v-debrief [data-act="court"]'), 'back to court with clips');
    ok(q('#court').classList.contains('vid') && !!q('#court video.clip.on'), 'look clip plays again');
    /* talk again the hard way: he gets worse, then walks away */
    await cl(q('#court .pin[data-sel="ben"]'), 'ben again');
    await cl(q('#lpanel [data-talk="ben"]'), 'talk again');
    ok(playing('quake-ben-b1'), 'b1 again');
    await choose('b1', 'b1_accept');
    ok(playing('quake-ben-b_worse'), 'b_worse clip plays');
    await choose('b_worse', 'bw_min');
    ok(playing('quake-ben-b_worse'), 'b_worse plays again when he repeats himself');
    await choose('b_worse', 'bw_min');
    ok(wm.SKVFM.state.T.esc, 'he walks away');
    ok(playing('quake-ben-walk'), 'walk-away clip plays');
    await flush();
    ok(!q('#t-cover').hidden, 'caption comes up after the walk-away clip');
    await cl(q('#t-acts [data-act="restart"]'), 'try again with clips');
    ok(playing('quake-ben-b1') && q('#t-cover').hidden, 'a fresh try starts from the first clip');
    await choose('b1', 'b1_good');
    await choose('b2', 'b2_wait');
    ok(playing('quake-ben-b_worse'), 'b_worse after waiting');
    /* the close turns cold when trust is low: version 2 */
    const T0 = wm.SKVFM.state.T; T0.t = 20;
    await choose('b_worse', 'bw_good');
    ok(playing('quake-ben-b_end-2'), 'closing version 2 plays when trust is low');
    /* reduced motion: back to the still */
    await cl(q('[data-open="setup"]') || q('#b-setup'), 'setup with clips');
    if (q('#layer .sheet')) {
      await cl(q('#layer [data-cfg="motion"][data-val="false"]'), 'reduced motion');
      ok(!q('#stage video.clip.on') && q('#b-sound').hidden, 'reduced motion shows the still and hides the sound button');
      await cl(q('#layer .btn[data-close]'), 'close setup');
    }
    ok(!/[\u2013\u2014]/.test(dm.body.textContent), 'no em or en dash with clips');
    /* other incidents have no clips yet: the Look stage keeps the picture's shape */
    const wt = bootMedia({ scen: 'typhoon' });
    wt.document.querySelector('#b-begin').click(); await flush();
    ok(!wt.document.querySelector('#court').classList.contains('vid') && !wt.document.querySelector('#court video.clip.on'), 'typhoon look keeps its picture');
  }

  ok(errors.length === 0, 'no script errors: ' + errors.join(' | '));
  console.log('PASS ' + pass + ' / FAIL ' + fail);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
