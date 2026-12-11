/* SayKventures FM: applies an edited Word (or Markdown) script to the story files.
   Run: node tools/script-import.js <edited.docx | edited.md> [--dry]
   It reads every card, compares it with the words as they were when that copy was made (script/baseline),
   and changes only what was edited, in place, so the layout and comments of the story file stay as they are.
   Writes a list of the changes to script/changes/. --dry lists the changes without saving anything.
   Needs pandoc (to read .docx and .md) and the acorn package. */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const acorn = require('acorn');
const spec = require('./script-spec');

const root = path.join(__dirname, '..');
const args = process.argv.slice(2);
const dry = args.includes('--dry');
const input = args.find((a) => !a.startsWith('--'));
if (!input) { console.error('Usage: node tools/script-import.js <edited.docx | edited.md> [--dry]'); process.exit(1); }

/* ---------- read the document into cards ---------- */
function astOf(file) {
  const ext = path.extname(file).toLowerCase();
  const from = ext === '.docx' ? ['-f', 'docx', '--track-changes=accept'] : ['-f', 'markdown-smart'];
  return JSON.parse(execFileSync('pandoc', from.concat(['-t', 'json', file]), { maxBuffer: 256 * 1024 * 1024 }).toString('utf8'));
}
let struck = 0;
function inl(list) {
  return (list || []).map((x) => {
    switch (x.t) {
      case 'Str': return x.c;
      case 'Space': case 'SoftBreak': case 'LineBreak': return ' ';
      case 'Emph': case 'Strong': case 'Underline': case 'Superscript': case 'Subscript': case 'SmallCaps': return inl(x.c);
      case 'Strikeout': struck++; return '';
      case 'Span': return inl(x.c[1]);
      case 'Quoted': return (x.c[0].t === 'SingleQuote' ? "'" : '"') + inl(x.c[1]) + (x.c[0].t === 'SingleQuote' ? "'" : '"');
      case 'Code': return x.c[1];
      case 'Link': return inl(x.c[1]);
      case 'Cite': return inl(x.c[1]);
      case 'Math': return x.c[1];
      case 'RawInline': return x.c[1];
      default: return '';
    }
  }).join('');
}
function blocksText(blocks) {
  return (blocks || []).map((b) => {
    if (b.t === 'Plain' || b.t === 'Para') return inl(b.c);
    if (b.t === 'LineBlock') return b.c.map(inl).join(' ');
    if (b.t === 'BulletList' || b.t === 'OrderedList') return (b.t === 'OrderedList' ? b.c[1] : b.c).map(blocksText).join(' ');
    if (b.t === 'Div') return blocksText(b.c[1]);
    if (b.t === 'Header') return inl(b.c[2]);
    return '';
  }).join(' ');
}
function tablesOf(ast) {
  const out = [];
  const visit = (blocks) => (blocks || []).forEach((b) => {
    if (b.t === 'Table') {
      const [, , , thead, tbodies] = b.c;
      const rows = [];
      thead[1].forEach((r) => rows.push(r[1].map((c) => blocksText(c[4]))));
      tbodies.forEach((tb) => { tb[2].forEach((r) => rows.push(r[1].map((c) => blocksText(c[4])))); tb[3].forEach((r) => rows.push(r[1].map((c) => blocksText(c[4])))); });
      out.push(rows);
    } else if (b.t === 'Div') visit(b.c[1]);
    else if (b.t === 'BlockQuote') visit(b.c);
  });
  visit(ast.blocks);
  return out;
}

/* ---------- clean what Word may have added ---------- */
const fixes = [];
function clean(s, where) {
  let t = String(s).replace(/\u00a0/g, ' ').replace(/[\u2018\u2019\u201a\u2032]/g, "'").replace(/[\u201c\u201d\u201e\u2033]/g, '"').replace(/\u2026/g, '...');
  if (/[\u2013\u2014]/.test(t)) {
    t = t.replace(/(\d)\s*[\u2013\u2014]\s*(\d)/g, '$1-$2').replace(/(\w)[\u2013\u2014](\w)/g, '$1-$2').replace(/\s*[\u2013\u2014]+\s*/g, ', ');
    fixes.push(where + ': a dash was changed to a comma or a hyphen.');
  }
  return t.replace(/[ \t]+/g, ' ').trim();
}

/* ---------- find and change values in a story file ---------- */
const keyName = (k) => (k.type === 'Identifier' ? k.name : k.value);
function rootObject(ast, src, expr) {
  let found = null;
  const walk = (n) => {
    if (!n || typeof n !== 'object' || found) return;
    if (n.type === 'AssignmentExpression' && src.slice(n.left.start, n.left.end).replace(/\s+/g, '') === expr && n.right.type === 'ObjectExpression') { found = n.right; return; }
    Object.keys(n).forEach((k) => { const v = n[k]; if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === 'string') walk(v); });
  };
  walk(ast);
  if (!found) throw new Error('Could not find ' + expr + ' in the story file.');
  return found;
}
function resolve(obj, steps) {
  let cur = obj;
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    if (typeof s === 'string') {
      if (cur.type !== 'ObjectExpression') return null;
      const prop = cur.properties.find((p) => p.key && keyName(p.key) === s);
      if (!prop) return i === steps.length - 1 ? { missing: s, parent: cur } : null;
      cur = prop.value;
    } else if (typeof s === 'number') {
      if (cur.type !== 'ArrayExpression') return null;
      cur = cur.elements[s];
    } else {
      if (cur.type !== 'ArrayExpression') return null;
      cur = cur.elements.find((el) => el && el.type === 'ObjectExpression' && el.properties.some((p) => p.key && keyName(p.key) === 'id' && p.value.type === 'Literal' && p.value.value === s.id));
    }
    if (!cur) return null;
  }
  return { node: cur };
}
const lit = (v) => (typeof v === 'string' ? JSON.stringify(v) : String(v));

/* ---------- compare and apply ---------- */
const ast = astOf(input);
const tables = tablesOf(ast);
const cards = new Map();
tables.forEach((rows) => {
  if (!rows.length || !rows[0].length) return;
  const id = clean(rows[0][0], 'card ID');
  if (!id || /^example/i.test(id) || /^(word|term)$/i.test(id)) return;
  const map = new Map();
  rows.slice(1).forEach((r) => { if (r.length >= 2) map.set(clean(r[0], id), r.slice(1).join(' ')); });
  cards.set(id, map);
});
const meta = [...cards.keys()].find((k) => /^Script \w+$/.test(k));
if (!meta) { console.error('This file has no "Script" card, so it is not a SayKventures FM script copy.'); process.exit(1); }
const scen = meta.split(' ')[1];
const fp = clean(cards.get(meta).get('Story fingerprint') || '', 'fingerprint');
const basePath = path.join(root, 'script', 'baseline', scen + '-' + fp + '.json');
if (!fs.existsSync(basePath)) { console.error('No baseline for fingerprint ' + fp + ' (' + basePath + '). Export a fresh script or restore that baseline from git.'); process.exit(1); }
const base = JSON.parse(fs.readFileSync(basePath, 'utf8'));
const S = spec.loadStory(root);
const pack = scen === 'quake' ? S : S.scenarios[scen];
const getVal = (steps) => steps.reduce((o, s) => (o == null ? o : typeof s === 'object' ? (Array.isArray(o) ? o.find((x) => x && x.id === s.id) : undefined) : o[s]), pack);

const changes = [], skipped = [], conflicts = [], notes = [], unknown = [];
const changedCards = new Set();
base.entries.forEach((e) => {
  const docCard = cards.get(e.card);
  if (!docCard) { unknown.push('Card ' + e.card + ' is missing from the file, so it was left as it is.'); return; }
  if (!docCard.has(e.label)) { unknown.push(e.card + ': the row "' + e.label + '" is missing, so it was left as it is.'); return; }
  const where = e.card + ', ' + e.label;
  const raw = clean(docCard.get(e.label), where);
  const add = (sub, from, to, steps) => {
    let now = getVal(steps);
    if (now === undefined && typeof from === 'boolean') now = false;
    if (now !== undefined && now !== from && now !== to) conflicts.push(where + ': the game had changed this since your copy was made; your version was used.');
    changes.push({ card: e.card, label: e.label + (sub ? ' (' + sub + ')' : ''), from, to, steps });
    changedCards.add(e.card);
  };
  if (e.type === 'text') {
    const was = e.value;
    if (raw === clean(was, '')) return;
    if (!raw) { skipped.push(where + ': left empty, so the old words were kept.'); return; }
    ['{ROLE_INTRO}', '{Name}', '{He}', '{he}', '{him}', '{His}', '{his}'].forEach((tok) => { if (was.includes(tok) && !raw.includes(tok)) fixes.push(where + ': ' + tok + ' was removed. Check that this is what you meant.'); });
    add('', was, raw, e.path);
  } else if (e.type === 'int') {
    const n = parseInt(raw, 10);
    if (String(n) === String(parseInt(e.value, 10))) return;
    if (isNaN(n) || n < 0 || n > 100) { skipped.push(where + ': "' + raw + '" is not a number from 0 to 100, so it was not changed.'); return; }
    add('', parseInt(e.value, 10), n, e.path);
  } else if (e.type === 'pair') {
    const i = raw.indexOf(':');
    if (i < 1) { if (raw !== e.value) skipped.push(where + ': keep the form "Label: text", so it was not changed.'); return; }
    const now = [raw.slice(0, i).trim(), raw.slice(i + 1).trim()];
    const old = [e.value.slice(0, e.value.indexOf(':')).trim(), e.value.slice(e.value.indexOf(':') + 1).trim()];
    if (now[0] !== old[0]) add('label', old[0], now[0], e.path.concat(0));
    if (now[1] !== old[1]) add('text', old[1], now[1], e.path.concat(1));
  } else if (e.type === 'score' || e.type === 'toolscore') {
    const tool = e.type === 'toolscore';
    const a = spec.parseScore(e.value, tool), b = spec.parseScore(raw, tool);
    const person = e.path[1] && e.path[1].id ? pack.people.find((p) => p.id === e.path[1].id) : null;
    if (b.d == null || b.t == null || (!tool && (b.good == null || !b.next))) { if (raw !== e.value) skipped.push(where + ': "' + raw + '" does not follow the pattern, so the score was not changed.'); return; }
    if (b.d !== a.d) { if (Math.abs(b.d) > 100) skipped.push(where + ': distress change out of range.'); else add('distress', a.d, b.d, e.path.concat('d')); }
    if (b.t !== a.t) { if (Math.abs(b.t) > 100) skipped.push(where + ': trust change out of range.'); else add('trust', a.t, b.t, e.path.concat('t')); }
    if (tool) { if (b.notNeeded !== a.notNeeded) add('not needed', a.notNeeded, b.notNeeded, e.path.concat('notNeeded')); return; }
    if (b.good !== a.good) add('helpful', a.good, b.good, e.path.concat('good'));
    if (b.next !== a.next) {
      if (person && person.nodes[b.next]) add('next', a.next, b.next, e.path.concat('next'));
      else skipped.push(where + ': there is no beat "' + b.next + '" in this conversation, so next was not changed.');
    }
  }
});
cards.forEach((map, id) => { if (/^Notes /.test(id)) map.forEach((v) => { const t = clean(v, id); if (t) notes.push({ card: id, text: t }); }); });
cards.forEach((map, id) => { if (!/^(Script|Notes) /.test(id) && !base.entries.some((e) => e.card === id) && map.size) unknown.push('Card ' + id + ' is not one the game knows, so it was not read.'); });

/* apply to the story file */
const file = path.join(root, base.file);
let src = fs.readFileSync(file, 'utf8');
const json = base.file !== 'story.js';
const edits = [];
if (changes.length) {
  const tree = acorn.parse(src, { ecmaVersion: 2022, sourceType: 'script' });
  const obj = rootObject(tree, src, base.root);
  changes.forEach((c) => {
    const r = resolve(obj, c.steps);
    if (!r) { skipped.push(c.card + ', ' + c.label + ': could not find it in ' + base.file + '.'); c.failed = true; return; }
    if (r.node) { edits.push({ start: r.node.start, end: r.node.end, text: lit(c.to) }); return; }
    /* a missing flag, such as helpful on a reply that was unhelpful: add it after the first property */
    const first = r.parent.properties[0];
    edits.push({ start: first.end, end: first.end, text: ', ' + (json ? '"' + r.missing + '"' : r.missing) + ': ' + lit(c.to) });
  });
  edits.sort((a, b) => b.start - a.start).forEach((x) => { src = src.slice(0, x.start) + x.text + src.slice(x.end); });
}
const applied = changes.filter((c) => !c.failed);

/* check the result reads back as intended */
if (applied.length) {
  const win = {};
  ['story.js', 'story-typhoon.js', 'story-fire.js'].forEach((f) => {
    const p = path.join(root, f);
    new Function('window', f === base.file ? src : fs.readFileSync(p, 'utf8'))(win);
  });
  const P2 = scen === 'quake' ? win.SKV : win.SKV.scenarios[scen];
  const get2 = (steps) => steps.reduce((o, s) => (o == null ? o : typeof s === 'object' ? o.find((x) => x && x.id === s.id) : o[s]), P2);
  applied.forEach((c) => { if (get2(c.steps) !== c.to) throw new Error('Check failed after applying ' + c.card + ', ' + c.label); });
}

/* ---------- report ---------- */
const title = (id) => { const e = base.entries.find((x) => x.card === id && x.label === 'Beat name'); return e ? ' (' + e.value + ')' : ''; };
const show = (v) => (typeof v === 'string' ? v : v === undefined ? '(not set)' : String(v));
const lines = ['# Script import: ' + (pack.scenario || {}).title, '',
  'From `' + path.basename(input) + '`, a copy made from game version ' + base.version + ' (fingerprint ' + fp + '). Imported ' + new Date().toISOString().slice(0, 10) + (dry ? ' as a dry run: nothing was saved.' : '.'), '',
  '**' + applied.length + ' change' + (applied.length === 1 ? '' : 's') + '** in ' + changedCards.size + ' card' + (changedCards.size === 1 ? '' : 's') + (applied.length ? (dry ? ', to go into `' : ', saved to `') + base.file + '`.' : '.'), ''];
if (applied.length) {
  lines.push('## Changes', '');
  let last = '';
  applied.forEach((c) => {
    if (c.card !== last) { lines.push('### ' + c.card + title(c.card), ''); last = c.card; }
    lines.push('- **' + c.label + '**', '  - Before: ' + show(c.from), '  - After: ' + show(c.to));
  });
  lines.push('');
}
if (fixes.length) lines.push('## Fixed or worth a look', '', ...fixes.map((x) => '- ' + x), '');
if (conflicts.length) lines.push('## Also changed in the game since your copy', '', ...conflicts.map((x) => '- ' + x), '');
if (skipped.length) lines.push('## Not applied', '', ...skipped.map((x) => '- ' + x), '');
if (unknown.length) lines.push('## Could not read', '', ...unknown.map((x) => '- ' + x), '');
if (struck) lines.push('## Struck-through text', '', '- ' + struck + ' piece' + (struck === 1 ? ' was' : 's were') + ' struck through and treated as deleted.', '');
if (notes.length) lines.push('## Your notes', '', ...notes.map((n) => '- **' + n.card.replace(/^Notes /, '') + ':** ' + n.text), '');
const report = lines.join('\n');

if (!dry && applied.length) fs.writeFileSync(file, src);
if (!dry) {
  const dir = path.join(root, 'script', 'changes');
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, new Date().toISOString().slice(0, 10) + '-' + scen + '-' + fp + '.md');
  fs.writeFileSync(out, report + '\n');
  console.log(report + '\nReport saved to ' + path.relative(root, out));
} else console.log(report);
