/* SayKventures FM: builds the storyboard for one scenario as a landscape Word file.
   Run: node tools/storyboard.js [scenario]   (quake for now)
   Each panel is one beat: the picture framed where the camera leans in, the face beside the line,
   what we see and hear, the Flow clip from SHOTLIST.md, and the panels each reply leads to.
   Screens (brief, Look, Link, debrief, scene report) are captured from the game itself.
   Needs: playwright with Chrome (set CHROME to its path if it is not /usr/bin/google-chrome), sharp, docx, Graphviz. */
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const sharp = require('sharp');
const { chromium } = require('playwright');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType,
  HeadingLevel, ImageRun, BorderStyle, Footer, PageNumber, TableLayoutType, LineRuleType, PageOrientation, VerticalAlign
} = require('docx');
const spec = require('./script-spec');
const maps = require('./script-maps');
const SHOTS = require('./shot-list').shots;

const root = path.join(__dirname, '..');
const scen = process.argv[2] || 'quake';
const NAMES = { quake: 'Earthquake', typhoon: 'Typhoon', fire: 'Fire' };
const g = spec.build(root, scen);
const S = g.S, sc = g.scenario;
const cat = (S.catalog || []).find((c) => c.id === scen) || { no: '01' };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skv-board-'));
const AUTO = LineRuleType.AUTO;
const FONT = 'Arial', INK = '1D2A30', DEEP = '1D3B47', SOFT = '5F6B72', CORAL = 'C2492F', GREEN = '2E7D5B', GOLD = '8A6410';

/* ---------- words ---------- */
const words = (s) => String(s).trim().split(/\s+/).length;
const secs = (s) => Math.max(1.5, Math.round((words(s) / 2.4 + 0.8) * 2) / 2);
const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1)) + ' s';
const roleIntro = S.roles[0].intro.en;
const line = (s) => String(s).replace('{ROLE_INTRO}', roleIntro);
const st = (id) => (S.stations.find((x) => x.id === id) || { name: id }).name;

/* ---------- pictures ---------- */
async function beatFrame(file, img, fx, fy, face, badge, tag) {
  const src = path.join(root, 'img', img + '.webp');
  const m = await sharp(src).metadata();
  const z = 1.3, cw = Math.round(m.width / z), ch = Math.round(cw * 9 / 16);
  const left = Math.max(0, Math.min(m.width - cw, Math.round(m.width * fx / 100 - cw / 2)));
  const top = Math.max(0, Math.min(m.height - ch, Math.round(m.height * fy / 100 - ch / 2)));
  const base = await sharp(src).extract({ left, top, width: cw, height: ch }).resize(960, 540).toBuffer();
  const parts = [];
  if (face) {
    const fpath = path.join(root, 'img', face + '.webp');
    if (fs.existsSync(fpath)) {
      const mask = Buffer.from('<svg width="150" height="150"><circle cx="75" cy="75" r="75" fill="#fff"/></svg>');
      const f = await sharp(fpath).resize(150, 150).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
      parts.push({ input: f, left: 26, top: 364 });
    }
  }
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = '<svg width="960" height="540" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0.55" stop-color="#0E1B22" stop-opacity="0"/><stop offset="1" stop-color="#0E1B22" stop-opacity="0.75"/></linearGradient></defs>' +
    '<rect width="960" height="540" fill="url(#v)"/>' +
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
  /* play every person on the helpful path, capturing the first one's Listen, Link and debrief */
  const first = g.people[0].p;
  for (const pg of g.people) {
    const p = pg.p;
    await click('#court .pin[data-sel="' + p.id + '"]', 500);
    await click('#lpanel [data-tri="' + p.triage + '"]', 400);
    await click('#lpanel [data-talk="' + p.id + '"]', 900);
    if (p.id === first.id) await snap('talk');
    let k = p.start, guard = 0;
    while (p.nodes[k] && !p.nodes[k].end && guard++ < 10) {
      const c = p.nodes[k].choices.find((x) => x.good);
      const key = c.say.en.includes('{ROLE_INTRO}') ? c.say.en.split('{ROLE_INTRO}')[1].trim().slice(0, 30) : c.say.en.slice(0, 40);
      await page.evaluate((txt) => { const b = [...document.querySelectorAll('#t-acts .ch')].find((x) => x.textContent.includes(txt)); if (b) b.click(); }, key);
      await wait(300);
      await click('#t-acts [data-act="next"]', 700);
      k = c.next;
    }
    await click('#t-acts [data-act="tolink"]', 600);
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
const thin = { style: BorderStyle.SINGLE, size: 4, color: 'D5D9DC' };
const W = 14112; /* landscape Letter, 0.6 inch margins */
const COL = W / 3;

function imageRun(file, w, ratio) {
  const buf = fs.readFileSync(file);
  const isJpg = /\.jpe?g$/i.test(file);
  const h = Math.round(w * (ratio || buf.readUInt32BE(20) / buf.readUInt32BE(16)));
  return new ImageRun({ type: isJpg ? 'jpg' : 'png', data: buf, transformation: { width: w, height: h }, altText: { title: path.basename(file), description: 'Storyboard frame', name: path.basename(file) } });
}
/* one panel: picture, then short lines of notes */
function panelCell(pn) {
  const kids = [new Paragraph({ spacing: { after: 60, line: 240, lineRule: AUTO }, children: [imageRun(pn.image, 292, pn.ratio || 540 / 960)] })];
  kids.push(P([run(pn.no + ' · ' + pn.title, { bold: true, size: 18, color: INK })], { spacing: { after: 10 } }));
  if (pn.sub) kids.push(P([run(pn.sub, { size: 14, color: SOFT })]));
  if (pn.say) kids.push(P([run(pn.say, { italics: true, size: 16, color: INK })], { spacing: { before: 30, after: 40 } }));
  (pn.notes || []).forEach(([k, v]) => kids.push(P([run(k + ': ', { bold: true, size: 15, color: SOFT }), run(v, { size: 15, color: INK })])));
  if (pn.next && pn.next.length) kids.push(P([run('Next: ', { bold: true, size: 15, color: SOFT })].concat(...pn.next.map((x, i) => [run((i ? '   ' : '') + x.text, { size: 15, bold: true, color: x.tone === 'good' ? GREEN : x.tone === 'bad' ? CORAL : GOLD })])), { spacing: { before: 20 } }));
  return new TableCell({ width: { size: COL, type: WidthType.DXA }, margins: { top: 90, bottom: 110, left: 110, right: 110 }, verticalAlign: VerticalAlign.TOP, children: kids,
    borders: { top: thin, bottom: thin, left: thin, right: thin } });
}
function grid(panels) {
  const rows = [];
  for (let i = 0; i < panels.length; i += 3) {
    const cells = panels.slice(i, i + 3).map(panelCell);
    while (cells.length < 3) cells.push(new TableCell({ width: { size: COL, type: WidthType.DXA }, borders: { top: none, bottom: none, left: none, right: none }, children: [new Paragraph({ children: [] })] }));
    rows.push(new TableRow({ cantSplit: true, children: cells }));
  }
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [COL, COL, COL], layout: TableLayoutType.FIXED, rows });
}
const heading = (t, br) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: br !== false, children: [run(t)] });
const intro = (t) => new Paragraph({ spacing: { after: 140, line: 264, lineRule: AUTO }, children: [run(t, { size: 19, color: INK })] });

async function main() {
  const screens = await captureScreens();
  let n = 0;
  const panels = [];
  const add = (pn) => { pn.no = ++n; panels.push(pn); return pn; };
  const frameFile = (no) => path.join(tmp, 'panel-' + String(no).padStart(2, '0') + '.jpg');

  /* sequence 1: opening and brief */
  const seq = [];
  const s1 = [];
  const screenPanel = async (list, shot, title, sub, notes) => { const pn = add({ title, sub, notes, ratio: 600 / 960 }); pn.image = frameFile(pn.no); await screenFrame(pn.image, screens[shot], pn.no); list.push(pn); return pn; };
  await screenPanel(s1, 'home', 'Home', 'Screen: home', [['What happens', 'The player sees the selected scenario over the court photo and taps Start training, or reads the brief first.'], ['Sound', 'Soft crowd murmur under the music bed, if any.']]);
  await screenPanel(s1, 'brief1', 'What happened', 'Screen: incident brief, card 1 of 4', [['Words', sc.briefing.situation], ['What happens', 'The player reads the facts, then taps Next.']]);
  await screenPanel(s1, 'brief2', 'Your role', 'Screen: incident brief, card 2 of 4', [['What happens', 'Shows the role picked in Responder settings, where the player was, and how they will introduce themself.']]);
  await screenPanel(s1, 'brief3', 'Who you noticed', 'Screen: incident brief, card 3 of 4', [['Words', sc.briefing.noticed], ['What happens', 'Four first-look pictures, names hidden until the player makes a call.']]);
  await screenPanel(s1, 'brief4', 'Your task', 'Screen: incident brief, card 4 of 4', [['What happens', 'Look, Listen, Link, and how the player will be assessed. Then the player goes to Look.']]);
  seq.push({ title: 'Sequence 1 · Opening and the incident brief', text: 'The player starts at home and reads the four-card brief. These panels are screens from the game.', panels: s1 });

  /* sequence 2: Look */
  const s2 = [];
  await screenPanel(s2, 'look', 'Look: the court', 'Screen: Look, ' + sc.place, [['See', 'The whole court ten minutes after the shaking. Four markers show the people the player noticed.'], ['Camera', 'Slow handheld drift. A scan line passes over the picture.'], ['Sound', 'Crowd murmur, distant whistles.']]);
  for (const pg of g.people) {
    const p = pg.p;
    await screenPanel(s2, 'look-' + p.id, 'Look closer: ' + p.name, 'Screen: Look, ' + p.tag.toLowerCase(), [['See', p.cues.join(' ')], ['Camera', 'Zooms in on ' + p.pr[1] + ' from where the player stands.'], ['Best call', S.triage[p.triage]]]);
  }
  seq.push({ title: 'Sequence 2 · Look', text: 'The player scans the court, looks closer at each person and makes a call before approaching. The player can choose people in any order.', panels: s2 });

  /* sequences 3 to 6: the conversations */
  const talkPanel = add({ title: 'How a beat looks on screen', sub: 'Screen: Listen', ratio: 600 / 960, notes: [['What happens', 'The picture sits on top and the conversation runs below it. The player picks a reply; the coach note follows.'], ['Camera', 'Leans in on the face while the person speaks, eases back while the player decides.']] });
  talkPanel.image = frameFile(talkPanel.no);
  await screenFrame(talkPanel.image, screens.talk, talkPanel.no);
  const shotOf = (p, key, loc) => { const k = typeof key === 'object' ? key[loc] || Object.values(key)[0] : key; return p.shots[k]; };
  for (const [i, pg] of g.people.entries()) {
    const p = pg.p, list = i === 0 ? [talkPanel] : [];
    if (!pg.beats.length) continue;
    const order = pg.beats.map((b) => b.beat.node);
    const endKey = Object.keys(p.nodes).find((k) => p.nodes[k].end);
    /* where the person is when each beat plays, for people who move */
    const loc = {}; order.forEach((k) => { loc[k] = p.loc; });
    order.forEach((k) => p.nodes[k].choices.forEach((c) => { if (c.good && c.setLoc) loc[c.next] = c.setLoc; }));
    if (endKey) loc[endKey] = Object.values(loc).pop();
    const num = {};
    const beatPanels = [];
    for (const k of order) { const pn = add({}); num[k] = pn.no; beatPanels.push([k, pn]); }
    const endPanels = endKey ? p.nodes[endKey].variants.map((v, vi) => { const pn = add({}); return [vi, v, pn]; }) : [];
    const walkOn = maps.walkFrom(p);
    const walkPanel = walkOn.length ? add({}) : null;
    const imgOf = (sh) => sh.img;
    const prevImg = {};
    order.forEach((k) => p.nodes[k].choices.forEach((c) => { const sh = shotOf(p, p.nodes[k].shot, loc[k]); (prevImg[c.next] = prevImg[c.next] || []).push({ from: k, img: imgOf(sh), good: !!c.good, setLoc: c.setLoc }); }));
    const clipFor = (img) => SHOTS.find((x) => x.kind === 'loop' && x.first === img);
    const reactInto = (k, img) => [...new Set((prevImg[k] || []).map((x) => SHOTS.find((y) => y.kind === 'react' && y.first === x.img && y.last === img)).filter(Boolean))];
    let pathSecs = 0;
    for (const [k, pn] of beatPanels) {
      const n = p.nodes[k], sh = shotOf(p, n.shot, loc[k]);
      const letters = {}; pg.beats.find((b) => b.beat.node === k).choices.forEach((c) => { letters[c.choice] = c.letter; });
      const byNext = {};
      n.choices.forEach((c) => { const key = c.next + '|' + (c.good ? 'g' : 'b'); (byNext[key] = byNext[key] || []).push(c); });
      pn.title = n.title || k;
      pn.sub = k + ' · ' + p.name + ', ' + n.face + (k === p.start ? ' · first beat' : '') + (p.late && p.late.node === k ? ' · also the first beat if the player arrives late' : '');
      pn.say = '"' + line(n.say.en) + '"';
      const clip = clipFor(sh.img), into = reactInto(k, sh.img);
      pn.notes = [['See', n.note], ['Camera', 'Leans in on ' + p.pr[2] + ' face as ' + p.pr[0] + ' speaks, then eases back for the reply.' + (sh.place ? ' Setting: ' + sh.place.toLowerCase() + '.' : '')],
        ['Voice', p.id + '.' + k + ', about ' + fmt(secs(n.say.en))]];
      if (clip || into.length) pn.notes.push(['Clip', (clip ? clip.id + ' (' + clip.len + ' s loop)' : 'no loop yet') + (into.length ? '; into it: ' + into.map((x) => x.id + ' (' + x.len + ' s)').join(', ') : '')]);
      if (n.tools && n.tools.length) pn.notes.push(['Actions', n.tools.map((t) => S.tools[t].label).join(', ')]);
      pn.next = Object.values(byNext).map((cs) => {
        const to = cs[0].next, good = !!cs[0].good;
        const target = p.nodes[to].end ? endPanels.map(([, , ep]) => ep.no).join(' or ') : num[to];
        return { tone: good ? 'good' : 'bad', text: cs.map((c) => letters[c.id] + (good ? ' ✓' : ' ✗')).join(', ') + ' to ' + (to === k ? 'this beat again' : target) };
      });
      if (walkOn.includes(k) && walkPanel) pn.next.push({ tone: 'bad', text: 'if distress hits the top, ' + walkPanel.no });
      if (n.choices.some((c) => c.good)) pathSecs += secs(n.say.en);
      pn.image = frameFile(pn.no);
      await beatFrame(pn.image, sh.img, sh.fx, sh.fy, 'p-' + p.id + '-' + n.face, pn.no, n.face);
      list.push(pn);
    }
    for (const [vi, v, pn] of endPanels) {
      const sh = p.shots[v.shot];
      pn.title = (p.nodes[endKey].title || 'Closing') + ', version ' + (vi + 1);
      pn.sub = endKey + '.' + (vi + 1) + ' · ' + p.name + ', ' + v.face + ' · when ' + (v.maxD != null ? 'distress is ' + v.maxD + ' or less' : v.minT != null ? 'trust is ' + v.minT + ' or more' : 'the first version does not fit');
      pn.say = '"' + v.say.en + '"';
      const clip = clipFor(sh.img), into = reactInto(endKey, sh.img);
      pn.notes = [['See', v.note], ['Voice', p.id + '.' + endKey + '.' + (vi + 1) + ', about ' + fmt(secs(v.say.en))]];
      if (clip || into.length) pn.notes.push(['Clip', (clip ? clip.id + ' (' + clip.len + ' s loop)' : 'no loop yet') + (into.length ? '; into it: ' + into.map((x) => x.id + ' (' + x.len + ' s)').join(', ') : '')]);
      pn.notes.push(['Then', 'Link (best: ' + st(p.link.ideal).toLowerCase() + '), then the debrief.']);
      if (vi === 0) pathSecs += secs(v.say.en);
      pn.image = frameFile(pn.no);
      await beatFrame(pn.image, sh.img, sh.fx, sh.fy, 'p-' + p.id + '-' + v.face, pn.no, v.face);
      list.push(pn);
    }
    if (walkPanel) {
      const sh = shotOf(p, p.esc.shot, p.loc);
      walkPanel.title = 'Walk-away: ' + p.esc.title;
      walkPanel.sub = 'Ends the talk early · ' + p.name + ', ' + p.esc.face;
      walkPanel.notes = [['See', p.esc.text], ['When', 'Distress reaches the top at ' + walkOn.map((k) => 'panel ' + num[k]).join(' or ') + '.'], ['Then', 'No link. The player can try the conversation again.']];
      walkPanel.image = frameFile(walkPanel.no);
      await beatFrame(walkPanel.image, sh.img, sh.fx, sh.fy, 'p-' + p.id + '-' + p.esc.face, walkPanel.no, p.esc.face);
      list.push(walkPanel);
    }
    const mapFile = path.join(tmp, 'map-' + p.id + '.png');
    maps.render(maps.personDot(pg, S), mapFile, 150);
    seq.push({ title: 'Sequence ' + (seq.length + 1) + ' · ' + p.name, person: pg, map: mapFile, pathSecs,
      text: p.name + ', ' + p.role.toLowerCase() + '. Best call: ' + S.triage[p.triage].toLowerCase() + '. Starts at distress ' + p.stats.d + ' and trust ' + p.stats.t + '. On the helpful path, ' + p.pr[2] + ' lines run about ' + Math.round(pathSecs) + ' seconds in all.', panels: list });
  }

  /* closing sequence */
  const s7 = [];
  const f = g.people[0].p;
  await screenPanel(s7, 'link', 'Link', 'Screen: Link, ' + f.short, [['What happens', 'After the closing beat, the player picks where to connect the person: first aid, the info desk, the quiet corner, the counselor, or no referral.']]);
  await screenPanel(s7, 'debrief', 'Debrief', 'Screen: debrief, ' + f.short, [['What happens', 'What helped, what made it harder, how distress and trust moved, and whether the link fit.'], ['Then', 'Back to the court for the next person.']]);
  await screenPanel(s7, 'report', 'Scene report', 'Screen: scene report, after all four people', [['Headline', '"' + sc.calm + '" when 3 or 4 people end settled and linked; "' + (sc.some || 'Some people are steadier.') + '" for 1 or 2; "' + sc.needs + '" for none.'], ['Also', 'Medals, what the scenario teaches, suggested lessons and a report to copy.']]);
  seq.push({ title: 'Sequence ' + (seq.length + 1) + ' · Link, debrief and the scene report', text: 'Each conversation ends with Link and a debrief. After all four people, the scene report closes the scenario with one of three headlines.', panels: s7 });

  /* the document */
  const kids = [];
  kids.push(new Paragraph({ heading: HeadingLevel.TITLE, children: [run('SayKventures FM · Storyboard')] }));
  kids.push(new Paragraph({ spacing: { after: 200 }, children: [run('Scenario ' + cat.no + ' · ' + sc.title, { size: 30, bold: true, color: CORAL })] }));
  [
    'A storyboard shows a story as a row of pictures, like a comic strip, with notes on what we see, what we hear and where each choice leads. Film crews use it to plan shots before they shoot.',
    'Here, each panel is one beat of the game: a picture now, a short clip later. Panel numbers run through the whole scenario. Under each panel, Next says which panel each reply leads to: green for helpful replies, red for unhelpful ones, gold for the closing beat. The letters A, B and C match the reply cards in the script.',
    'Read it with the script beside you. The script holds every word and is the file to edit; this storyboard is rebuilt from it.'
  ].forEach((t) => kids.push(intro(t)));
  kids.push(new Paragraph({ spacing: { before: 120, after: 80 }, children: [run('What each panel shows', { bold: true, size: 21, color: DEEP })] }));
  [
    ['Picture', 'the scene photo, framed where the camera leans in. The round inset is the face the game shows beside the line, with its mood.'],
    ['Title and beat ID', 'the beat name and ID from the script, who it is, and the mood.'],
    ['The line', 'what the person says, in English. The Taglish line is in the script.'],
    ['See, Camera, Voice', 'the stage direction, how the camera moves, and the voice line ID with its rough length.'],
    ['Clip', 'the Google Flow clip from SHOTLIST.md that will replace the still: a loop while the person speaks, and a short reaction clip on the way in.'],
    ['Next', 'the panels each reply leads to.']
  ].forEach(([a, b]) => kids.push(new Paragraph({ spacing: { after: 50, line: 252, lineRule: AUTO }, indent: { left: 360 }, children: [run(a + ': ', { bold: true, size: 18 }), run(b, { size: 18 })] })));
  const totalClips = new Set(); panels.forEach((pn) => (pn.notes || []).forEach(([k, v]) => { if (k === 'Clip') (v.match(/[a-z]+-[a-z-]+/g) || []).forEach((x) => totalClips.add(x)); }));
  kids.push(new Paragraph({ spacing: { before: 160, after: 60 }, children: [run(panels.length + ' panels in ' + seq.length + ' sequences. Pictures from the game, version ' + g.version + ', made ' + new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) + '.', { size: 17, color: SOFT })] }));
  kids.push(new Paragraph({ spacing: { after: 60 }, children: [run('Conceptualized and developed with AI assistance by Edward Andrew A. Dionido, Science Research Specialist II, UP Resilience Institute (UPRI). Prototype, subject for code and content validation. The pictures are AI-generated and every character is fictional.', { size: 17, color: SOFT })] }));

  seq.forEach((s) => {
    kids.push(heading(s.title));
    if (s.map) {
      const mb = fs.readFileSync(s.map), mr = mb.readUInt32BE(20) / mb.readUInt32BE(16);
      const mw = Math.round(Math.min(330, 240 / mr));
      kids.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [5200, W - 5200], layout: TableLayoutType.FIXED, rows: [new TableRow({ cantSplit: true, children: [
        new TableCell({ width: { size: 5200, type: WidthType.DXA }, borders: { top: none, bottom: none, left: none, right: none }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [imageRun(s.map, mw)] })] }),
        new TableCell({ width: { size: W - 5200, type: WidthType.DXA }, borders: { top: none, bottom: none, left: none, right: none }, margins: { left: 300 }, verticalAlign: VerticalAlign.CENTER, children: [
          intro(s.text),
          new Paragraph({ spacing: { after: 80, line: 252, lineRule: AUTO }, children: [run('Panels ' + s.panels[s.person.p.id === g.people[0].p.id ? 1 : 0].no + ' to ' + s.panels[s.panels.length - 1].no + '. The map shows the same beats; follow the arrows to see where each reply goes.', { size: 18, color: SOFT })] }),
          new Paragraph({ spacing: { after: 80, line: 252, lineRule: AUTO }, children: [run('Sound under the whole talk: low crowd murmur and a distant whistle, as in the shot list.', { size: 18, color: SOFT })] })
        ] })
      ] })] }));
      kids.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
    } else kids.push(intro(s.text));
    kids.push(grid(s.panels));
  });

  const doc = new Document({
    creator: 'Edward Andrew A. Dionido', title: 'SayKventures FM Storyboard: ' + sc.title,
    styles: { default: {
      document: { run: { font: FONT, size: 18, color: INK }, paragraph: { spacing: { after: 60, line: 252, lineRule: AUTO } } },
      title: { run: { font: FONT, size: 48, bold: true, color: DEEP }, paragraph: { spacing: { before: 600, after: 120 }, keepNext: true } },
      heading1: { run: { font: FONT, size: 30, bold: true, color: DEEP }, paragraph: { spacing: { before: 0, after: 160 }, keepNext: true } }
    } },
    sections: [{
      properties: { page: { size: { width: 12240, height: 15840, orientation: PageOrientation.LANDSCAPE }, margin: { top: 864, bottom: 864, left: 864, right: 864 } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ font: FONT, size: 15, color: '7A848A', children: ['SayKventures FM · Storyboard · ' + sc.title + ' · page ', PageNumber.CURRENT] })] })] }) },
      children: kids
    }]
  });
  const name = 'SayKventures-FM-Storyboard-' + (NAMES[scen] || scen) + '.docx';
  fs.mkdirSync(path.join(root, 'script'), { recursive: true });
  fs.writeFileSync(path.join(root, 'script', name), await Packer.toBuffer(doc));
  /* Word can refuse a file with folder entries when it is opened through cloud co-editing, so drop them */
  try { require('child_process').execFileSync('zip', ['-dq', path.join(root, 'script', name), '*/'], { stdio: 'ignore' }); } catch (e) { /* zip not installed, or nothing to drop */ }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('Wrote script/' + name + ' (' + panels.length + ' panels, ' + seq.length + ' sequences)');
}
main().catch((e) => { console.error(e); process.exit(1); });
