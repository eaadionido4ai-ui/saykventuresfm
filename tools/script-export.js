/* SayKventures FM: writes the interactive script as a Word file that can be edited and sent back.
   Run: node tools/script-export.js [scenario]   (scenario: quake for now)
   Writes script/SayKventures-FM-Script-<Name>.docx and script/baseline/<scenario>-<fingerprint>.json.
   The baseline keeps the words as they were when the script was made, so script-import.js applies only
   what was changed in Word. Needs Graphviz (dot) for the branch maps and the docx package. */
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType,
  HeadingLevel, ImageRun, BorderStyle, Footer, PageNumber, LevelFormat, TableLayoutType, LineRuleType
} = require('docx');
const spec = require('./script-spec');
const maps = require('./script-maps');

const root = path.join(__dirname, '..');
const scen = process.argv[2] || 'quake';
const NAMES = { quake: 'Earthquake', typhoon: 'Typhoon', fire: 'Fire' };
const g = spec.build(root, scen);
const S = g.S, sc = g.scenario;
const cat = (S.catalog || []).find((c) => c.id === scen) || { no: '01', title: sc.title };
const today = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
/* the director's notes, when they exist, give the screenplay sample its delivery note */
const dirFile = path.join(__dirname, 'director-' + scen + '.js');
const D = fs.existsSync(dirFile) ? require(dirFile) : null;
const talkers = g.people.filter((pg) => pg.beats.length), onlyLook = g.people.filter((pg) => !pg.beats.length);
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
const num = (n) => NUM[n] || String(n);
const clockText = (c) => ((c[0] + 11) % 12 + 1) + ':' + String(c[1]).padStart(2, '0') + (c[0] >= 12 ? ' PM' : ' AM');
const maxVersions = Math.max(0, ...talkers.map((pg) => pg.endings.length));

/* ---------- look ---------- */
const FONT = 'Arial';
const INK = '1D2A30', DEEP = '1D3B47', SOFT = '5F6B72', CORAL = 'C2492F', GREEN = '2E7D5B';
const TONE = { beat: 'DCE6EE', good: 'DDEFE4', bad: 'F9E0D9', ending: 'FFF1CC', walkaway: 'F6D6D4', late: 'F6D6D4', look: 'E7E2F0', link: 'DDEBEE', notes: 'FFF4CF', other: 'E8ECEF', script: 'E8ECEF' };
const GRAY = 'F1EFEA', LINE = 'C9CED3';
const W = 9360; /* text width in twentieths of a point: Letter with 1 inch margins */

const run = (text, o) => new TextRun(Object.assign({ text: String(text), font: FONT }, o || {}));
const AUTO = LineRuleType.AUTO;
const para = (children, o) => new Paragraph(Object.assign({ children: Array.isArray(children) ? children : [run(children)], spacing: { after: 120, line: 276, lineRule: AUTO } }, o || {}));
const h1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [run(t)] });
const h2 = (t, br) => new Paragraph({ heading: HeadingLevel.HEADING_2, pageBreakBefore: !!br, children: [run(t)] });
const h3 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [run(t)] });
const gap = (n) => new Paragraph({ children: [], spacing: { after: n || 80 } });
const bullet = (children, ref) => new Paragraph({ numbering: { reference: ref || 'bullets', level: 0 }, spacing: { after: 80, line: 276, lineRule: AUTO }, children: Array.isArray(children) ? children : [run(children)] });
const rich = (s) => { /* **bold** inside plain text */
  const out = []; String(s).split(/(\*\*[^*]+\*\*)/).forEach((part) => { if (!part) return; out.push(part.startsWith('**') ? run(part.slice(2, -2), { bold: true }) : run(part)); });
  return out;
};
const border = { style: BorderStyle.SINGLE, size: 4, color: LINE };
const borders = { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border };
const cell = (text, width, o) => new TableCell({
  width: { size: width, type: WidthType.DXA },
  shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: 'auto' } : undefined,
  margins: { top: 50, bottom: 50, left: 110, right: 110 },
  children: [new Paragraph({ keepNext: !!o.keepNext, spacing: { before: 0, after: 0, line: 264, lineRule: AUTO }, children: [run(text, { bold: !!o.bold, italics: !!o.italics, size: o.size || 20, color: o.color || INK })] })]
});

/* a card: header row with the ID (gray, never edited) and a title, then label and value rows */
function cardTable(c, o) {
  o = o || {};
  const indent = o.indent || 0, w1 = o.w1 || 2300, w2 = W - indent - w1;
  const tone = c.kind === 'choice' ? (c.good ? TONE.good : TONE.bad) : (TONE[c.kind] || TONE.other);
  const id = o.id || c.id;
  const rows = [new TableRow({ tableHeader: true, cantSplit: true, children: [
    cell(id, w1, { fill: tone, bold: true, size: 19, color: INK, keepNext: true }),
    cell(o.title || c.title, w2, { fill: tone, bold: true, size: 20, color: INK, keepNext: true })
  ] })];
  const long = c.rows.length > 9; /* long cards may break across pages; the header row repeats */
  c.rows.forEach((r, i) => {
    const ref = r.type === 'ref', last = i === c.rows.length - 1 || (long && i > 0);
    rows.push(new TableRow({ cantSplit: true, children: [
      cell(r.label, w1, { fill: GRAY, size: 18, color: SOFT, keepNext: !last }),
      cell(r.value, w2, { fill: ref ? GRAY : undefined, italics: ref, size: ref ? 18 : 20, color: ref ? SOFT : INK, keepNext: !last })
    ] }));
  });
  return new Table({ width: { size: W - indent, type: WidthType.DXA }, columnWidths: [w1, w2], layout: TableLayoutType.FIXED,
    indent: indent ? { size: indent, type: WidthType.DXA } : undefined, borders, rows });
}
/* a plain two-column table for reference lists (not read back) */
function refTable(head, rows, w1) {
  w1 = w1 || 2300;
  const w2 = W - w1;
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [w1, w2], layout: TableLayoutType.FIXED, borders, rows: [
    new TableRow({ tableHeader: true, children: [cell(head[0], w1, { fill: TONE.other, bold: true, size: 19 }), cell(head[1], w2, { fill: TONE.other, bold: true, size: 19 })] }),
    ...rows.map((r) => new TableRow({ cantSplit: true, children: [cell(r[0], w1, { fill: GRAY, size: 19, bold: true, color: INK }), cell(r[1], w2, { size: 19 })] }))
  ] });
}

/* ---------- branch maps ---------- */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skv-maps-'));
function image(dot, name, maxW, maxH) {
  const file = path.join(tmp, name + '.png');
  const size = maps.render(dot, file, 180);
  let w = maxW, h = Math.round(size.height * maxW / size.width);
  if (h > maxH) { h = maxH; w = Math.round(size.width * maxH / size.height); }
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 160, line: 240, lineRule: AUTO }, children: [new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: w, height: h },
    altText: { title: name, description: 'Branch map: ' + name, name } })] });
}

/* ---------- words ---------- */
const st = (id) => (S.stations.find((x) => x.id === id) || { name: id }).name;
const listWords = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
const placeAt = (pl) => (/^(By|Near|At|On|In|Inside|Beside)\b/.test(pl) ? pl.charAt(0).toLowerCase() + pl.slice(1) : 'at the ' + pl.charAt(0).toLowerCase() + pl.slice(1));
/* lower-case the role mid-sentence, but keep acronyms (PE) and grade levels (Grade 11) as they are */
const lc = (r) => (/^[A-Z]{2}|^[A-Z][a-z]+ \d/.test(r) ? r : r.charAt(0).toLowerCase() + r.slice(1));
const role = (p) => (/staff$/i.test(p.role) ? 'part of the ' : 'a ') + lc(p.role);

function convoSummary(pg) {
  const p = pg.p, out = [];
  if (!pg.beats.length) {
    out.push(p.name + ' is ' + role(p) + '. You find ' + p.pr[1] + ' ' + placeAt(p.place) + '. Best call in Look: ' + S.triage[p.triage].toLowerCase() + '.');
    out.push('There is no conversation in this scenario: after the call, the player reads what happens when they reach ' + p.pr[1] + ' (the card below), then ' + (p.link.ideal === 'none' ? 'checks in and moves on.' : 'links ' + p.pr[1] + ' to help.'));
    out.push('Best link: ' + st(p.link.ideal).toLowerCase() + (p.link.ok.length ? '; also fine: ' + p.link.ok.map((x) => st(x).toLowerCase()).join(', ') : '') + '.');
    return out.join(' ');
  }
  const tools = [...new Set([].concat(...Object.values(p.nodes).map((n) => n.tools || [])))].map((id) => S.tools[id].label.toLowerCase());
  const walk = maps.walkFrom(p);
  out.push(p.name + ' is ' + role(p) + '. You find ' + p.pr[1] + ' ' + placeAt(p.place) + '. Best call in Look: ' + S.triage[p.triage].toLowerCase() + '.');
  out.push(p.pr[0].charAt(0).toUpperCase() + p.pr[0].slice(1) + ' starts at distress ' + p.stats.d + ' and trust ' + p.stats.t + ', out of 100. The talk has ' + pg.beats.length + ' beats with replies and a closing beat' + (pg.endings.length > 1 ? ' in ' + pg.endings.length + ' versions' : '') +
    (walk.length ? ', and ' + p.pr[0] + ' may walk away if things keep getting worse.' : '. With these replies, ' + p.pr[2] + ' distress never gets high enough to walk away.'));
  if (tools.length) out.push('Actions without words that can help here: ' + listWords(tools) + '.');
  if (p.toolLoc && p.toolLoc.quiet_spot) out.push('If you offer a quieter spot, or ' + p.pr[0] + ' agrees to sit somewhere quieter, the scene moves to ' + (p.shots[Object.values(p.nodes)[0].shot[p.toolLoc.quiet_spot]] || {}).place.toLowerCase() + '.');
  if (p.late) out.push('If you help someone else first, ' + p.pr[0] + ' starts at "' + (p.nodes[p.late.node].title || p.late.node) + '" instead, already more distressed.');
  out.push('Best link: ' + st(p.link.ideal).toLowerCase() + (p.link.ok.length ? '; also fine: ' + p.link.ok.map((x) => st(x).toLowerCase()).join(', ') : '') + '.');
  return out.join(' ');
}

/* ---------- the document ---------- */
const kids = [];
const P = (s, o) => kids.push(para(rich(s), o));

/* cover */
kids.push(new Paragraph({ heading: HeadingLevel.TITLE, children: [run('SayKventures FM')] }));
kids.push(para([run('Interactive Script', { size: 36, bold: true, color: CORAL })], { spacing: { after: 60 } }));
kids.push(para([run('Scenario ' + cat.no + ' · ' + sc.title, { size: 28, bold: true, color: DEEP })], { spacing: { after: 60 } }));
kids.push(para([run('Learning and Practice for Mental Wellness-Centered Campus Response', { italics: true, color: SOFT })], { spacing: { after: 280 } }));
kids.push(cardTable({ id: 'Script ' + scen, title: 'About this copy', kind: 'script', rows: [
  { label: 'Scenario', value: cat.no + ' · ' + sc.title, type: 'ref' },
  { label: 'Made from game version', value: g.version, type: 'ref' },
  { label: 'Story fingerprint', value: g.fingerprint, type: 'ref' },
  { label: 'Made on', value: today, type: 'ref' }
] }));
kids.push(gap(200));
P('**What is inside**', { spacing: { after: 80 } });
kids.push(bullet('Part 1. How to read an interactive script'));
kids.push(bullet('Part 2. How to change this script and send it back'));
kids.push(bullet('Part 3. ' + sc.title + ': the scene, your role, the scene at a glance, Look, the ' + num(talkers.length) + ' conversations' + (onlyLook.length ? ', the ' + num(onlyLook.length) + ' ' + (onlyLook.length === 1 ? 'person' : 'people') + ' you link without a talk' : '') + ', help stations, actions without words, and how the scene ends'));
kids.push(gap(200));
P('Conceptualized and developed with AI assistance by Edward Andrew A. Dionido, Science Research Specialist II, UP Resilience Institute (UPRI).', { spacing: { after: 80 } });
kids.push(para([run('Prototype script, subject for code and content validation. SayKventures is a working name; a name check is still pending. Every character is fictional.', { size: 19, color: SOFT })]));

/* Part 1 */
kids.push(h1('Part 1. How to read an interactive script'));
P('A film script runs one way, from the first scene to the last. An interactive script is cut into short moments called **beats**, and most beats end with a choice. Each choice says which beat comes next, so the story splits into **branches**, and the branches end in different ways. Writers call this a branching script.');
P('SayKventures FM works this way. In each conversation the person speaks, you pick a reply, and the person reacts. A helpful reply usually moves the talk forward. An unhelpful one leads to a tenser beat where you get a chance to repair things. If things keep getting worse, the person walks away.');
kids.push(h2('The same moment, written two ways'));
const ben = talkers[0];
const b1 = ben.p.nodes[ben.p.start];
P('Here is ' + ben.p.name + '\'s first beat the way a classic screenplay would set it down:');
const sample = D && D.scenes[ben.p.id + '.' + ben.p.start];
const paren = (sample && (sample.paren || String(sample.tone || '').split(',')[0])) || b1.face;
const guard = S.roles[0];
/* the screenplay sample is typed in Courier New with spaces for the columns, so the shaded box stays even */
const SPW = 64;
const spWrap = (text, indent, width, first) => {
  const lines = []; let line = '';
  String(text).split(/\s+/).forEach((w) => { if ((line + ' ' + w).trim().length > width && line) { lines.push(line); line = w; } else line = (line ? line + ' ' : '') + w; });
  if (line) lines.push(line);
  return lines.map((l, i) => ' '.repeat(i === 0 && first != null ? first : indent) + l);
};
const SP = (text, bold) => kids.push(new Paragraph({ shading: { fill: 'F7F5F0', type: ShadingType.CLEAR, color: 'auto' }, spacing: { before: 0, after: 0, line: 240, lineRule: AUTO },
  children: [run(text || ' ', { font: 'Courier New', size: 19, bold: !!bold, color: INK })] }));
SP('');
SP('EXT. ' + sc.place.toUpperCase() + ', ' + ben.p.place.toUpperCase() + ' · ' + clockText(sc.clock), true);
SP('');
spWrap(b1.note, 0, SPW).forEach((l) => SP(l));
SP('');
SP(' '.repeat(26) + ben.p.name.toUpperCase());
SP(' '.repeat(Math.max(14, 26 - Math.floor(paren.length / 2))) + '(' + paren + ')');
spWrap(b1.say.en, 14, 36).forEach((l) => SP(l));
SP('');
SP('YOUR CHOICE', true);
b1.choices.forEach((c, i) => {
  const say = c.say.en.replace('{ROLE_INTRO}', guard.intro.en);
  spWrap(String.fromCharCode(65 + i) + '. "' + say + '"', 3, SPW - 3, 0).forEach((l) => SP(l));
  SP(' '.repeat(3) + 'GO TO: ' + (ben.p.nodes[c.next].title || c.next).toUpperCase() + ' (' + c.next + ')');
});
SP('');
kids.push(gap(160));
P('The **scene heading** names the place and the time. The **action** line says what we see. The **character name** sits above the line, with how it is said in brackets. The **choice block** is what makes it interactive: every reply ends with GO TO and the beat it leads to.');
P('This script keeps all of that, but puts each beat in a small table called a **beat card**. The gray cell at the top left of every card holds its ID. The ID tells the game exactly which line you changed, so you can rewrite the words without breaking the branches. Here is the same beat as a card, followed by its first reply:');
const bc = ben.beats[0];
kids.push(cardTable(bc.beat, { id: 'Example' }));
kids.push(gap(100));
kids.push(cardTable(bc.choices[0], { id: 'Example reply', indent: 432, w1: 2200 }));
kids.push(gap(160));
P('**What each row means**', { spacing: { after: 80 } });
[
  ['Beat name', 'a short name for the beat, used in this script and the storyboard. Players do not see it.'],
  ['Picture', 'the photo and the face the game shows. Changing these needs new pictures, so the cell is gray.'],
  ['What we see', 'the stage direction. In the game it appears in small italic text under the line.'],
  ['Says (English) and Says (Taglish)', 'what the person says. Players choose the language in Responder settings.'],
  ['Actions here', 'the actions without words that work in this beat, such as water or a quieter spot.'],
  ['You say', 'the reply the player picks. {ROLE_INTRO} becomes the player\'s introduction for the role they chose.'],
  ['Coach label and Coach note', 'the short tag and the explanation the player reads after the reply.'],
  ['Score and next', 'whether the reply is helpful, how it moves distress and trust, and the beat it leads to.']
].forEach(([a, b]) => kids.push(bullet([run(a + ': ', { bold: true }), run(b)])));
P('The game shows the replies in a different order each time, so the letters A, B and C are only for finding them in this script.', { spacing: { before: 80, after: 120 } });

kids.push(h2('How the branches end'));
P('This scenario has endings at three levels.');
kids.push(bullet([run('Each conversation: ', { bold: true }), run(maxVersions > 1 ? 'the last beat has two versions. The game shows the first version when the person ended calm or trusting enough (its When row says how much), and the second version otherwise.' : 'the last beat closes the talk. In this scenario each closing beat has one version, whatever the scores; the outcome in the debrief still depends on them.')], 'ends'));
kids.push(bullet([run('Walking away: ', { bold: true }), run('a conversation can end early. If a person\'s distress reaches the top (98 out of 100), they walk away, and the Walk-away card says what happens. The player can then try the conversation again.')], 'ends'));
kids.push(bullet([run('The whole scene: ', { bold: true }), run('after all ' + num(g.people.length) + ' people, the scene report opens with one of three headlines, depending on how many people ended settled and linked to the right help.')], 'ends'));
P('The debrief also gives each person an outcome: **Settled and linked** (distress 40 or less and the best link), **Partly settled** (distress 60 or less and a fitting link), **Still distressed**, or **Pulled away** (they walked away). These labels belong to the game, not to the script.', { spacing: { before: 80, after: 120 } });

kids.push(h2('Reading a branch map'));
P('Each conversation in Part 3 starts with a map of its beats. Boxes are beats, named as in the cards. Green arrows are helpful replies and red arrows are unhelpful ones, with the reply letters from the cards. A red arrow that loops back means the person stays in that tense beat. A dashed arrow means the person may walk away there if their distress keeps rising. Gold boxes are ' + (maxVersions > 1 ? 'the two versions of the closing beat.' : 'the closing beat.') + '');
kids.push(image(maps.legendDot(), 'Map legend', 600, 200));

kids.push(h2('Words used in this script'));
kids.push(refTable(['Word', 'Meaning'], [
  ['Beat', 'One moment in a conversation: the person speaks, then the player replies.'],
  ['Branch', 'A path through the beats. Different replies lead down different branches.'],
  ['Ending', 'How a branch finishes: the closing beat, or the walk-away when distress reaches the top.'],
  ['Distress', 'How upset the person is, from 0 to 100. Helpful replies and actions lower it.'],
  ['Trust', 'How much the person trusts the player, from 0 to 100. Helpful replies raise it.'],
  ['Coach note', 'The short explanation the player reads after each reply.'],
  ['Link', 'Connecting the person to the help they need after the talk.'],
  ['{ROLE_INTRO}', 'A placeholder the game fills with the player\'s introduction, such as "' + S.roles[1].intro.en + '"'],
  ['{Name}, {He}, {him}, {His}', 'Placeholders in the action cards. The game fills them with the person\'s name and pronouns.']
]));

/* Part 2 */
kids.push(new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 480, after: 200 }, children: [run('Part 2. How to change this script and send it back')] }));
[
  'Change words only in the **white boxes**. The gray boxes hold the IDs and labels the game uses to find each line, so leave them as they are.',
  'Rewrite as much as you like: lines in English and Taglish, replies, coach notes, cues, feedback, the brief and the lessons.',
  'Keep **{ROLE_INTRO}** in a reply where the player introduces themself. Keep **{Name}**, **{He}**, **{him}** and **{His}** in the action cards.',
  'In a **Score and next** row, keep the pattern: Helpful or Not helpful, then distress, trust and next, for example: ' + spec.scoreText(b1.choices.find((c) => c.good) || b1.choices[0]) + '. Next must be a beat ID from the same conversation. Change the numbers only if you want the scoring to change.',
  'For a new beat, reply or ending, describe it in the **Notes** box at the end of that conversation. New branches need new pictures and code, so I build those myself.',
  'Turn on **Track Changes** in Word (Review, then Track Changes) if you want a record of your edits. I read the final text either way.',
  'Upload the edited file here. A Markdown copy (.md) works too. I apply every change to the game, run the checks, and send back a list of what changed with a fresh copy of this script.'
].forEach((s) => kids.push(bullet(rich(s), 'steps')));
P('Word sometimes turns a hyphen typed between spaces into a dash. The import catches these, swaps them for a comma or a hyphen, and the list of changes says where.', { spacing: { before: 120, after: 120 } });
P('**Card colors.** Blue: a beat. Green: a helpful reply. Red: an unhelpful reply. Gold: a closing beat. Pink: a walk-away or a late arrival. Lavender: what you see in Look. Gray: everything else.');

/* Part 3 */
kids.push(h1('Part 3. ' + sc.title));
kids.push(h2('The scene'));
P('The incident brief the player reads before Look. Facts and steps are written as a short label, a colon, then the text.');
kids.push(cardTable(g.brief));
if (g.roles.length) {
  kids.push(h2('Your role'));
  P('The player picks one of four roles in Responder settings. The role changes the introduction in every reply that uses {ROLE_INTRO}.');
  g.roles.forEach((c) => { kids.push(cardTable(c)); kids.push(gap()); });
}
kids.push(h2('The scene at a glance'));
P('The player can help the ' + num(g.people.length) + ' people in any order. Each person goes through Look, Listen and Link, then a debrief' + (onlyLook.length ? ' (people with no conversation skip Listen)' : '') + '. After all ' + num(g.people.length) + ', the scene report shows one of three headlines.');
kids.push(image(maps.sceneDot(g), 'The scene at a glance', 624, 500));
kids.push(h2('Look: the ' + num(g.people.length) + ' people', true));
P('From a distance, the player sees a label for each person (Seen from afar and First look). Up close, the player reads three cues and makes a call. Each call gets its own feedback.');
g.people.forEach((pg) => { kids.push(cardTable(pg.look)); kids.push(gap()); });

let convoNo = 0;
g.people.forEach((pg) => {
  const p = pg.p;
  kids.push(h2(pg.beats.length ? 'Conversation ' + (++convoNo) + ': ' + p.name : 'Look and link: ' + p.name, true));
  P(convoSummary(pg));
  if (pg.approach) { kids.push(cardTable(pg.approach)); kids.push(gap()); }
  if (pg.beats.length) kids.push(image(maps.personDot(pg, S), 'Branch map: ' + p.name, 600, 640));
  pg.beats.forEach((b) => {
    kids.push(cardTable(b.beat)); kids.push(gap(100));
    b.choices.forEach((c) => { kids.push(cardTable(c, { indent: 432, w1: 2200 })); kids.push(gap(100)); });
    kids.push(gap(80));
  });
  if (pg.endings.length) { kids.push(h3('Closing beat')); pg.endings.forEach((c) => { kids.push(cardTable(c)); kids.push(gap(100)); }); }
  if (pg.walkaway || pg.late) kids.push(h3(pg.walkaway && pg.late ? 'Walk-away and late arrival' : pg.walkaway ? 'Walk-away' : 'Late arrival'));
  if (pg.walkaway) {
    if (!maps.walkFrom(p).length) pg.walkaway.rows[0].value = 'Distress reaches the top (98 or more). With these replies it cannot happen, so players will not see this.';
    kids.push(cardTable(pg.walkaway)); kids.push(gap(100));
  }
  if (pg.late) { kids.push(cardTable(pg.late)); kids.push(gap(100)); }
  kids.push(h3('Link'));
  kids.push(cardTable(pg.link)); kids.push(gap(100));
  if (pg.reactions.length) { kids.push(h3('How ' + p.short + ' reacts to actions')); pg.reactions.forEach((c) => { kids.push(cardTable(c)); kids.push(gap(100)); }); }
  kids.push(h3('Notes'));
  P('Write anything here: a new branch you want, a line you are unsure of, or a question for me.', { spacing: { after: 80 } });
  kids.push(cardTable(pg.notes));
});

if (g.stations.length) {
  kids.push(h2('Help stations', true));
  P('Where the player can link each person after the talk. The names also appear in the debrief and the scene report.');
  g.stations.forEach((c) => { kids.push(cardTable(c)); kids.push(gap()); });
}
if (g.tools.length) {
  kids.push(h2('Actions without words'));
  P('The buttons above the replies. What happens is shown after the player uses one. The score is how much the action lowers distress and raises trust, when it suits the person.');
  g.tools.forEach((c) => { kids.push(cardTable(c)); kids.push(gap()); });
}
if (g.grounding.length) {
  kids.push(h3('Grounding, 5-4-3-2-1'));
  P('The grounding action opens these five steps. The person\'s answers here are written for the ' + sc.place + '.');
  g.grounding.forEach((c) => { kids.push(cardTable(c)); kids.push(gap()); });
}
kids.push(h2('How the scene ends', true));
P('The scene report counts how many people ended settled and linked to the best help, then opens with one of these headlines. The lessons follow.');
kids.push(cardTable(g.endings)); kids.push(gap());
kids.push(cardTable(g.lessons)); kids.push(gap(200));
kids.push(h3('Notes on the whole scenario'));
kids.push(cardTable(g.notes));

const doc = new Document({
  creator: 'Edward Andrew A. Dionido', title: 'SayKventures FM Script: ' + sc.title, description: 'Interactive script for SayKventures FM, scenario ' + cat.no + ': ' + sc.title + '. Edit the white boxes and send it back.',
  styles: {
    default: {
      document: { run: { font: FONT, size: 21, color: INK }, paragraph: { spacing: { after: 120, line: 276, lineRule: AUTO } } },
      title: { run: { font: FONT, size: 56, bold: true, color: DEEP }, paragraph: { spacing: { before: 1200, after: 120 }, keepNext: true } },
      heading1: { run: { font: FONT, size: 34, bold: true, color: DEEP }, paragraph: { spacing: { before: 0, after: 200 }, keepNext: true } },
      heading2: { run: { font: FONT, size: 27, bold: true, color: DEEP }, paragraph: { spacing: { before: 280, after: 140 }, keepNext: true } },
      heading3: { run: { font: FONT, size: 23, bold: true, color: CORAL }, paragraph: { spacing: { before: 220, after: 100 }, keepNext: true } }
    }
  },
  numbering: { config: [
    { reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] },
    { reference: 'ends', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } } } }] },
    { reference: 'steps', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } } } }] }
  ] },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, bottom: 1260, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
      new TextRun({ font: FONT, size: 16, color: '7A848A', children: ['SayKventures FM · Script · ' + sc.title + ' · page ', PageNumber.CURRENT] })
    ] })] }) },
    children: kids
  }]
});

const outDir = path.join(root, 'script');
fs.mkdirSync(path.join(outDir, 'baseline'), { recursive: true });
const name = 'SayKventures-FM-Script-' + (NAMES[scen] || scen) + '.docx';
const baseline = { scenario: scen, version: g.version, fingerprint: g.fingerprint, made: new Date().toISOString(), file: g.file, root: g.rootExpr,
  entries: g.entries.map((e) => ({ card: e.card, label: e.label, type: e.type, value: e.value, path: e.path })) };
fs.writeFileSync(path.join(outDir, 'baseline', scen + '-' + g.fingerprint + '.json'), JSON.stringify(baseline, null, 1) + '\n');
Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(path.join(outDir, name), buf);
  /* Word can refuse a file with folder entries when it is opened through cloud co-editing, so drop them */
  try { require('child_process').execFileSync('zip', ['-dq', path.join(outDir, name), '*/'], { stdio: 'ignore' }); } catch (e) { /* zip not installed, or nothing to drop */ }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('Wrote script/' + name + ' (' + g.cards.length + ' cards, ' + g.entries.length + ' editable entries, fingerprint ' + g.fingerprint + ')');
});
