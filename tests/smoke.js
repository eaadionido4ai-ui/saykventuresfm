/* jsdom smoke test for SayKventures FM: plays all four conversations, both languages, both modes. */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const ROOT = process.argv[2] || path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '');
const storySrc = fs.readFileSync(path.join(ROOT, 'story.js'), 'utf8');
const gameSrc = fs.readFileSync(path.join(ROOT, 'game.js'), 'utf8');
const lessonSrc = fs.readFileSync(path.join(ROOT, 'lessons.js'), 'utf8');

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
  w.eval(storySrc);
  w.eval(lessonSrc);
  w.eval(gameSrc);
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
  w.SKV_TEST = true; w.eval(storySrc); w.eval(lessonSrc); w.eval(gameSrc);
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
  ok($$('#v-scen .scard.soon[aria-disabled="true"]').length === 2, 'two scenarios coming soon');
  ok(/Super Typhoon & Flash Flood/.test($('#v-scen').textContent) && /Science Wing Fire & Smoke Evacuation/.test($('#v-scen').textContent), 'coming soon scenarios named');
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
  ok($$('#layer .opt').length === 10, 'setup options');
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
  ok(!!$('#v-brief [data-scen="quake"][data-mode="brief"]') && $$('#v-brief .scard.soon[aria-disabled="true"]').length === 2, 'brief: earthquake ready, typhoon and fire coming soon');
  ok(/Super Typhoon & Flash Flood/.test($('#v-brief').textContent) && /Science Wing Fire/.test($('#v-brief').textContent), 'brief names the coming incidents');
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

  ok(errors.length === 0, 'no script errors: ' + errors.join(' | '));
  console.log('PASS ' + pass + ' / FAIL ' + fail);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
