/* SayKventures FM: the script cards.
   Every piece of story text for one incident, as cards. A card has an ID (the gray cell at the top left of each
   table in the Word script) and rows of label and value. script-export.js writes the cards to Word;
   script-import.js reads an edited script back and uses the same cards to know where each change goes. */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

/* where each incident's story lives, and the object the paths start from */
const FILES = {
  quake: { file: 'story.js', root: 'window.SKV' },
  typhoon: { file: 'story-typhoon.js', root: 'window.SKV.scenarios.typhoon' },
  fire: { file: 'story-fire.js', root: 'window.SKV.scenarios.fire' }
};

function loadStory(root) {
  const win = {};
  ['story.js', 'story-typhoon.js', 'story-fire.js'].forEach((f) => {
    const p = path.join(root, f);
    if (fs.existsSync(p)) new Function('window', fs.readFileSync(p, 'utf8'))(win);
  });
  return win.SKV;
}

/* paths are steps from the root object: a key, an array index, or { id } for the array item with that id */
const pathText = (steps) => steps.map((s) => (typeof s === 'object' ? '[' + s.id + ']' : typeof s === 'number' ? '[' + s + ']' : '.' + s)).join('').replace(/^\./, '');
const signed = (n) => (n > 0 ? '+' + n : String(n));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/* scores are written as words so they survive Word and Markdown: "Helpful · distress -6 · trust +18 · next b2" */
const scoreText = (c) => (c.good ? 'Helpful' : 'Not helpful') + ' · distress ' + signed(c.d) + ' · trust ' + signed(c.t) + ' · next ' + c.next;
const toolScoreText = (x) => (x.notNeeded ? 'Not needed · ' : '') + 'distress ' + signed(x.d) + ' · trust ' + signed(x.t);
const MINUS = '[-\u2212\u2013\u2014]';
function parseScore(s, tool) {
  const grab = (word) => {
    const m = s.match(new RegExp(word + '\\s*(\\+|' + MINUS + ')?\\s*(\\d+)', 'i'));
    return m ? (m[1] && m[1] !== '+' ? -1 : 1) * parseInt(m[2], 10) : null;
  };
  const out = { d: grab('distress'), t: grab('trust') };
  if (tool) { out.notNeeded = /not needed/i.test(s); return out; }
  out.good = /^\s*helpful/i.test(s) ? true : /^\s*not helpful/i.test(s) ? false : null;
  const n = s.match(/next\s*(?:beat\s*)?([A-Za-z_]\w*)/i);
  out.next = n ? n[1] : null;
  return out;
}

/* the order the beats are read in: each beat comes after every beat that leads to it (loops back to a beat do not count) */
function beatOrder(p) {
  const bfs = [], q = [p.start];
  while (q.length) {
    const k = q.shift();
    if (!k || bfs.includes(k) || !p.nodes[k]) continue;
    bfs.push(k);
    (p.nodes[k].choices || []).forEach((c) => q.push(c.next));
  }
  Object.keys(p.nodes).forEach((k) => { if (!bfs.includes(k)) bfs.push(k); });
  const depth = {}; depth[p.start] = 0;
  for (let i = 0; i < bfs.length + 2; i++) {
    bfs.forEach((k) => {
      if (depth[k] == null) return;
      (p.nodes[k].choices || []).forEach((c) => { if (c.next !== k && p.nodes[c.next] && !(depth[c.next] >= depth[k] + 1)) depth[c.next] = Math.min(depth[k] + 1, bfs.length); });
    });
  }
  return bfs.slice().sort((a, b) => ((depth[a] == null ? 99 : depth[a]) - (depth[b] == null ? 99 : depth[b])) || (bfs.indexOf(a) - bfs.indexOf(b)));
}

function pictureText(p, n, S) {
  const one = (key) => { const sh = p.shots[key]; return sh ? sh.img : key; };
  const shot = typeof n.shot === 'object'
    ? Object.entries(n.shot).map(([loc, key]) => (loc === (p.loc || 'gate') ? p.place : (p.shots[key].place || loc)) + ': ' + one(key)).join('; ')
    : one(n.shot) + (p.shots[n.shot] && p.shots[n.shot].place ? ' (' + p.shots[n.shot].place + ')' : '');
  return shot + ' · face: ' + n.face;
}
const toolNames = (S, ids) => (ids && ids.length ? ids.map((id) => S.tools[id] ? S.tools[id].label : id).join(', ') : 'None');
function whenText(v) {
  if (v.maxD != null) return 'Distress is ' + v.maxD + ' or less at the end';
  if (v.minT != null) return 'Trust is ' + v.minT + ' or more at the end';
  return 'Otherwise';
}

/* Build the cards for one incident. Groups keep the script's order; flat() lists every card. */
function build(root, scen) {
  scen = scen || 'quake';
  const S = loadStory(root);
  const F = FILES[scen];
  if (!F) throw new Error('Unknown scenario: ' + scen);
  const quake = scen === 'quake';
  const pk = quake ? { scenario: S.scenario, people: S.people } : S.scenarios[scen];
  const sc = pk.scenario;
  const T = (label, value, steps) => ({ label, value: value == null ? '' : String(value), type: 'text', path: steps });
  const N = (label, value, steps) => ({ label, value: String(value), type: 'int', path: steps });
  const R = (label, value) => ({ label, value: String(value), type: 'ref' });
  const card = (id, title, kind, rows, extra) => Object.assign({ id, title, kind, rows: rows.filter(Boolean) }, extra || {});
  const pp = (p) => ['people', { id: p.id }];

  const brief = sc.briefing || {};
  const bp = ['scenario', 'briefing'];
  const briefCard = card('Brief ' + scen, 'The incident brief', 'brief', [
    T('Situation', brief.situation, bp.concat('situation')),
    ...(brief.facts || []).map((f, i) => ({ label: 'Fact ' + (i + 1), value: f[0] + ': ' + f[1], type: 'pair', path: bp.concat('facts', i) })),
    T('Who you noticed', brief.noticed, bp.concat('noticed')),
    quake ? T('Check discreetly', brief.discreet, bp.concat('discreet')) : null,
    ...(quake ? (brief.steps || []).map((f, i) => ({ label: 'Step ' + (i + 1), value: f[0] + ': ' + f[1], type: 'pair', path: bp.concat('steps', i) })) : []),
    ...(quake ? (brief.assessed || []).map((x, i) => T('Assessed ' + (i + 1), x, bp.concat('assessed', i))) : []),
    quake ? T('Look hint', brief.lookHint, bp.concat('lookHint')) : null,
    T('Picture note', brief.aiNote, bp.concat('aiNote'))
  ]);

  const roles = quake ? S.roles.map((r) => card('Role ' + r.id, r.label, 'role', [
    T('Name', r.label, ['roles', { id: r.id }, 'label']),
    T('Who you are', r.you, ['roles', { id: r.id }, 'you']),
    T('Your strength', r.strength, ['roles', { id: r.id }, 'strength']),
    T('Where you were', r.desc, ['roles', { id: r.id }, 'desc']),
    T('Introduction (English)', r.intro.en, ['roles', { id: r.id }, 'intro', 'en']),
    T('Introduction (Taglish)', r.intro.tl, ['roles', { id: r.id }, 'intro', 'tl'])
  ])) : [];

  const people = pk.people.map((p) => {
    const base = pp(p);
    const g = { p, beats: [], endings: [], reactions: [] };
    g.look = card('Look ' + p.id, p.name + ', ' + p.role.toLowerCase(), 'look', [
      T('Name', p.name, base.concat('name')),
      T('Short name', p.short, base.concat('short')),
      T('Role', p.role, base.concat('role')),
      T('Where (label on screen)', p.place, base.concat('place')),
      T('Seen from afar', p.tag, base.concat('tag')),
      T('First look', p.seen, base.concat('seen')),
      ...p.cues.map((c, i) => T('Cue ' + (i + 1), c, base.concat('cues', i))),
      ...['medical', 'pfa', 'coping'].map((k) => T('If you call: ' + S.triage[k], p.triageFb[k], base.concat('triageFb', k))),
      R('Best call', S.triage[p.triage]),
      N('Starting distress', p.stats.d, base.concat('stats', 'd')),
      N('Starting trust', p.stats.t, base.concat('stats', 't'))
    ], { person: p.id });
    if (p.talk !== false) {
      beatOrder(p).forEach((k) => {
        const n = p.nodes[k], np = base.concat('nodes', k);
        if (n.end) {
          n.variants.forEach((v, i) => g.endings.push(card('Ending ' + k + '.' + (i + 1), (n.title ? n.title + ' · ' : '') + p.short.toUpperCase() + ', ' + v.face, 'ending', [
            R('When', whenText(v)),
            R('Picture', pictureText(p, v, S)),
            T('What we see', v.note, np.concat('variants', i, 'note')),
            T('Says (English)', v.say.en, np.concat('variants', i, 'say', 'en')),
            T('Says (Taglish)', v.say.tl, np.concat('variants', i, 'say', 'tl'))
          ], { person: p.id, node: k, variant: i })));
          if (n.title != null) g.endTitle = { value: n.title, path: np.concat('title') };
          return;
        }
        const beat = card('Beat ' + k, (n.title ? n.title + ' · ' : '') + p.short.toUpperCase() + ', ' + n.face, 'beat', [
          n.title != null ? T('Beat name', n.title, np.concat('title')) : null,
          R('Picture', pictureText(p, n, S)),
          T('What we see', n.note, np.concat('note')),
          T('Says (English)', n.say.en, np.concat('say', 'en')),
          T('Says (Taglish)', n.say.tl, np.concat('say', 'tl')),
          R('Actions here', toolNames(S, n.tools))
        ], { person: p.id, node: k });
        const choices = n.choices.map((c, i) => card('Choice ' + c.id, 'Reply ' + String.fromCharCode(65 + i) + ' at beat ' + k, 'choice', [
          T('You say (English)', c.say.en, np.concat('choices', { id: c.id }, 'say', 'en')),
          T('You say (Taglish)', c.say.tl, np.concat('choices', { id: c.id }, 'say', 'tl')),
          T('Coach label', c.label, np.concat('choices', { id: c.id }, 'label')),
          T('Coach note', c.fb, np.concat('choices', { id: c.id }, 'fb')),
          { label: 'Score and next', value: scoreText(c), type: 'score', path: np.concat('choices', { id: c.id }) }
        ], { person: p.id, node: k, choice: c.id, good: !!c.good, letter: String.fromCharCode(65 + i) }));
        g.beats.push({ beat, choices });
      });
      if (g.endTitle && g.endings.length) g.endings[0].rows.unshift(T('Beat name', g.endTitle.value, g.endTitle.path));
      g.walkaway = card('Walk-away ' + p.id, p.esc.title, 'walkaway', [
        R('When', 'Distress reaches the top (98 or more)' + (p.escFrom ? ', at beat ' + p.escFrom.join(' or ') : '') + '. The talk ends early.'),
        T('Title', p.esc.title, base.concat('esc', 'title')),
        T('What happens', p.esc.text, base.concat('esc', 'text'))
      ], { person: p.id });
      if (p.late) g.late = card('Late ' + p.id, 'If you reach ' + p.short + ' late', 'late', [
        R('When', 'You help someone else first. ' + cap(p.pr[0]) + ' starts at beat ' + p.late.node + ', with distress ' + signed(p.late.addD) + ' for each person before ' + p.pr[1] + '.'),
        T('What we see', p.late.note, base.concat('late', 'note')),
        p.lateWhy != null ? T('Debrief note', p.lateWhy, base.concat('lateWhy')) : null
      ], { person: p.id });
    } else {
      g.approach = card('Approach ' + p.id, 'When you reach ' + p.short, 'beat', [T('What you see', p.approach, base.concat('approach'))], { person: p.id });
      if (p.lateWhy != null) g.late = card('Late ' + p.id, 'If you reach ' + p.short + ' late', 'late', [T('Debrief note', p.lateWhy, base.concat('lateWhy'))], { person: p.id });
    }
    const st = (id) => (S.stations.find((x) => x.id === id) || { name: id }).name;
    g.link = card('Link ' + p.id, 'Linking ' + p.short + ' to help', 'link', [
      R('Best help', st(p.link.ideal)),
      R('Also fine', p.link.ok.length ? p.link.ok.map(st).join(', ') : 'None'),
      T('Why', p.link.why, base.concat('link', 'why'))
    ], { person: p.id });
    Object.entries(p.toolFx || {}).forEach(([tid, fx]) => g.reactions.push(card('Reaction ' + p.id + '.' + tid, p.short + ': ' + S.tools[tid].label, 'reaction', [
      R('When', 'You choose ' + S.tools[tid].label + ' with ' + p.short),
      fx.react != null ? T('What happens', fx.react, base.concat('toolFx', tid, 'react')) : null,
      { label: 'Score', value: toolScoreText(fx), type: 'toolscore', path: base.concat('toolFx', tid) }
    ], { person: p.id })));
    g.notes = card('Notes ' + p.id, 'Notes on ' + p.short, 'notes', [{ label: 'Your notes', value: '', type: 'notes' }], { person: p.id });
    return g;
  });

  const tools = quake ? Object.entries(S.tools).map(([id, x]) => card('Action ' + id, x.label, 'action', [
    T('Button', x.label, ['tools', id, 'label']),
    T('What happens', x.react, ['tools', id, 'react']),
    { label: 'Score', value: toolScoreText(x), type: 'toolscore', path: ['tools', id] }
  ])) : [];
  const grounding = quake ? S.grounding.map((g, i) => card('Grounding ' + (i + 1), 'Grounding, step ' + (i + 1), 'grounding', [
    T('You ask (English)', g.ask.en, ['grounding', i, 'ask', 'en']),
    T('You ask (Taglish)', g.ask.tl, ['grounding', i, 'ask', 'tl']),
    T('They answer (English)', g.reply.en, ['grounding', i, 'reply', 'en']),
    T('They answer (Taglish)', g.reply.tl, ['grounding', i, 'reply', 'tl'])
  ])) : [];
  const stations = quake ? S.stations.map((x) => card('Station ' + x.id, x.name, 'station', [
    T('Name', x.name, ['stations', { id: x.id }, 'name']),
    T('What it offers', x.desc, ['stations', { id: x.id }, 'desc'])
  ])) : [];
  const endings = card('Endings ' + scen, 'How the scene report opens', 'endings', [
    T('Headline, 3 or 4 settled', sc.calm, ['scenario', 'calm']),
    sc.some != null ? T('Headline, 1 or 2 settled', sc.some, ['scenario', 'some']) : null,
    T('Headline, none settled', sc.needs, ['scenario', 'needs'])
  ]);
  const lessons = card('Lessons ' + scen, 'What this scenario teaches', 'lessons', (sc.teaches || []).map((x, i) => T('Lesson ' + (i + 1), x, ['scenario', 'teaches', i])));
  const notes = card('Notes ' + scen, 'Notes on the whole scenario', 'notes', [{ label: 'Your notes', value: '', type: 'notes' }]);

  const groups = { S, scen, file: F.file, rootExpr: F.root, scenario: sc, brief: briefCard, roles, people, tools, grounding, stations, endings, lessons, notes };
  const all = [briefCard].concat(roles);
  people.forEach((g) => {
    all.push(g.look);
    if (g.approach) all.push(g.approach);
    g.beats.forEach((b) => { all.push(b.beat); all.push(...b.choices); });
    all.push(...g.endings);
    if (g.walkaway) all.push(g.walkaway);
    if (g.late) all.push(g.late);
    all.push(g.link, ...g.reactions, g.notes);
  });
  all.push(...tools, ...grounding, ...stations, endings, lessons, notes);
  groups.cards = all;
  const ids = new Set();
  all.forEach((c) => { if (ids.has(c.id)) throw new Error('Two cards share the ID ' + c.id); ids.add(c.id); });
  /* the fingerprint changes whenever any editable word or number changes */
  groups.entries = [];
  all.forEach((c) => c.rows.forEach((r) => { if (r.type !== 'ref' && r.type !== 'notes') groups.entries.push({ card: c.id, label: r.label, type: r.type, value: r.value, path: r.path }); }));
  groups.fingerprint = crypto.createHash('sha1').update(groups.entries.map((e) => e.card + '|' + e.label + '|' + e.value).join('\n')).digest('hex').slice(0, 10);
  groups.version = S.version;
  return groups;
}

module.exports = { FILES, loadStory, build, pathText, parseScore, scoreText, toolScoreText, signed, beatOrder };
