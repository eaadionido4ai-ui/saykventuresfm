/* SayKventures FM: branch maps for the script and the storyboard, drawn with Graphviz (the dot program).
   One map per conversation, plus one for the whole scene. */
'use strict';
const fs = require('fs');
const { execFileSync } = require('child_process');

const C = { beat: '#E9F0F5', beatLine: '#5B7A90', good: '#2E7D5B', bad: '#C2492F', end: '#FFF1CC', endLine: '#B88A1E', walk: '#F8DCD8', walkLine: '#C2492F', step: '#F1EFEA', stepLine: '#8A8F94', ink: '#1D2A30', soft: '#5F6B72' };
const q = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s, n) => (s.length > n ? s.slice(0, n - 3).replace(/\s+\S*$/, '') + '...' : s);
/* wrap text for a label, about n characters per line */
const wrap = (s, n) => { const out = []; let line = ''; String(s).split(/\s+/).forEach((w) => { if ((line + ' ' + w).trim().length > n && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); }); if (line) out.push(line); return out; };

/* the highest distress a person can carry into each beat when no calming actions are used */
function worstDistress(p) {
  const max = {}; const start = [[p.start, p.stats.d]];
  if (p.late) start.push([p.late.node, Math.min(100, p.stats.d + p.late.addD * 3)]);
  start.forEach(([k, d]) => { max[k] = Math.max(max[k] || 0, d); });
  for (let i = 0; i < 50; i++) {
    let changed = false;
    Object.entries(p.nodes).forEach(([k, n]) => {
      if (n.end || max[k] == null) return;
      n.choices.forEach((c) => {
        const d = Math.max(0, Math.min(100, max[k] + c.d));
        if (d >= 98 && (!p.escFrom || p.escFrom.includes(k))) return;
        if (max[c.next] == null || d > max[c.next]) { max[c.next] = d; changed = true; }
      });
    });
    if (!changed) break;
  }
  return max;
}
/* beats where a reply can push distress to the top and end the talk */
function walkFrom(p) {
  const max = worstDistress(p);
  return Object.entries(p.nodes).filter(([k, n]) => !n.end && max[k] != null && (!p.escFrom || p.escFrom.includes(k)) && n.choices.some((c) => max[k] + c.d >= 98)).map(([k]) => k);
}

function beatLabel(k, n, sub) {
  return '<<table border="0" cellborder="0" cellspacing="0" cellpadding="1"><tr><td><font point-size="12"><b>' + q(n.title || k) + '</b></font></td></tr>' +
    '<tr><td><font point-size="9" color="' + C.soft + '">' + q(k) + ' · ' + q(sub) + '</font></td></tr></table>>';
}

function personDot(g, S, opts) {
  const p = g.p; opts = opts || {};
  const L = [];
  L.push('digraph G {', 'graph [rankdir=TB, bgcolor="white", fontname="Arial", nodesep=0.35, ranksep=0.45, pad="0.25", newrank=true];',
    'node [shape=box, style="rounded,filled", fontname="Arial", fontsize=11, fillcolor="' + C.beat + '", color="' + C.beatLine + '", penwidth=1.3, margin="0.14,0.08", fontcolor="' + C.ink + '"];',
    'edge [fontname="Arial", fontsize=9, arrowsize=0.7, penwidth=1.3];');
  L.push('start [shape=box, style="rounded,filled", fillcolor="' + C.step + '", color="' + C.stepLine + '", label=<<b>Talk to ' + q(p.short) + '</b><br/><font point-size="9" color="' + C.soft + '">after your call in Look</font>>];');
  const letter = {};
  g.beats.forEach((b) => b.choices.forEach((c) => { letter[c.choice] = c.letter; }));
  Object.entries(p.nodes).forEach(([k, n]) => {
    if (n.end) return;
    L.push('"' + k + '" [label=' + beatLabel(k, n, n.face) + '];');
  });
  L.push('start -> "' + p.start + '" [color="' + C.stepLine + '"];');
  if (p.late) {
    L.push('late [shape=box, style="rounded,dashed,filled", fillcolor="' + C.walk + '", color="' + C.walkLine + '", label=<<b>If you reach ' + q(p.short) + ' late</b><br/><font point-size="9">after helping someone else first</font>>];');
    L.push('late -> "' + p.late.node + '" [style=dashed, color="' + C.walkLine + '"];');
  }
  Object.entries(p.nodes).forEach(([k, n]) => {
    if (n.end) return;
    const by = {};
    n.choices.forEach((c) => { const key = c.next + '|' + (c.good ? 'g' : 'b'); (by[key] = by[key] || []).push(c); });
    Object.entries(by).forEach(([key, cs]) => {
      const good = key.endsWith('|g');
      const lab = cs.map((c) => (letter[c.id] || '') + (good ? ' ✓ ' : ' ✗ ') + clip(c.label, 34)).join('\\n');
      L.push('"' + k + '" -> "' + cs[0].next + '" [color="' + (good ? C.good : C.bad) + '", fontcolor="' + (good ? C.good : C.bad) + '", label="' + q(lab) + '"];');
    });
  });
  const endKey = Object.keys(p.nodes).find((k) => p.nodes[k].end);
  if (endKey) {
    const n = p.nodes[endKey];
    n.variants.forEach((v, i) => {
      const when = v.maxD != null ? 'distress ' + v.maxD + ' or less' : v.minT != null ? 'trust ' + v.minT + ' or more' : 'otherwise';
      L.push('"' + endKey + '.' + (i + 1) + '" [fillcolor="' + C.end + '", color="' + C.endLine + '", label=<<b>' + q(n.title || 'Closing beat') + '</b><br/><font point-size="9" color="' + C.soft + '">version ' + (i + 1) + ' · ' + q(endKey + '.' + (i + 1)) + ' · ' + q(v.face) + '<br/>when ' + q(when) + '</font>>];');
    });
    L.push('{ rank=same; ' + n.variants.map((v, i) => '"' + endKey + '.' + (i + 1) + '"').join('; ') + '; }');
  }
  const walk = walkFrom(p);
  if (walk.length) {
    L.push('walk [style="rounded,dashed,filled", fillcolor="' + C.walk + '", color="' + C.walkLine + '", label=<<b>Walk-away</b><br/><font point-size="9">' + wrap(p.esc.title, 28).map(q).join('<br/>') + '</font>>];');
    walk.forEach((k) => L.push('"' + k + '" -> walk [style=dashed, color="' + C.walkLine + '", fontcolor="' + C.walkLine + '", label="if distress\\nhits the top"];'));
  }
  L.push('link [fillcolor="' + C.step + '", color="' + C.stepLine + '", label=<<b>Link</b><br/><font point-size="9" color="' + C.soft + '">best: ' + q((S.stations.find((x) => x.id === p.link.ideal) || {}).name || p.link.ideal) + '</font>>];');
  L.push('debrief [fillcolor="' + C.step + '", color="' + C.stepLine + '", label=<<b>Debrief</b>>];');
  /* replies that reach the closing beat meet at one point, which splits into the versions the game can pick */
  if (endKey) {
    const n = p.nodes[endKey];
    L.push('"' + endKey + '" [shape=point, width=0.08, color="' + C.endLine + '", ordering=out, xlabel=<<font point-size="9" color="' + C.soft + '">the game picks</font>>];');
    n.variants.forEach((v, i) => L.push('"' + endKey + '" -> "' + endKey + '.' + (i + 1) + '" [color="' + C.endLine + '", arrowsize=0.6];'));
    n.variants.forEach((v, i) => L.push('"' + endKey + '.' + (i + 1) + '" -> link [color="' + C.stepLine + '"];'));
  }
  L.push('link -> debrief [color="' + C.stepLine + '"];');
  if (walk.length) L.push('walk -> debrief [style=dashed, color="' + C.walkLine + '", label=" no link", fontcolor="' + C.walkLine + '"];');
  L.push('{ rank=sink; debrief; }');
  L.push('}');
  return L.join('\n');
}

function sceneDot(groups) {
  const S = groups.S, sc = groups.scenario;
  const L = ['digraph G {', 'graph [rankdir=TB, bgcolor="white", fontname="Arial", nodesep=0.3, ranksep=0.42, pad="0.25"];',
    'node [shape=box, style="rounded,filled", fontname="Arial", fontsize=11, fillcolor="' + C.step + '", color="' + C.stepLine + '", penwidth=1.3, margin="0.14,0.08", fontcolor="' + C.ink + '"];',
    'edge [fontname="Arial", fontsize=9, arrowsize=0.7, penwidth=1.3, color="' + C.stepLine + '"];'];
  L.push('brief [label=<<b>Incident brief</b><br/><font point-size="9" color="' + C.soft + '">what happened, your role, who you noticed, your task</font>>];');
  L.push('look [label=<<b>Look</b><br/><font point-size="9" color="' + C.soft + '">scan the court, make a call for each person</font>>];');
  L.push('brief -> look;');
  groups.people.forEach((g, i) => {
    const p = g.p;
    L.push('"' + p.id + '" [fillcolor="' + C.beat + '", color="' + C.beatLine + '", label=<<b>' + q(p.name) + '</b><br/><font point-size="9" color="' + C.soft + '">best call: ' + q(S.triage[p.triage].toLowerCase()) + '</font>>];');
    L.push('look -> "' + p.id + '" [label=" any order"];');
    L.push('"' + p.id + '_talk" [fillcolor="' + C.beat + '", color="' + C.beatLine + '", label=<<b>Listen</b><br/><font point-size="9" color="' + C.soft + '">' + (p.talk === false ? 'no conversation' : g.beats.length + ' beats, ' + g.endings.length + ' closing versions') + '</font>>];');
    L.push('"' + p.id + '_link" [label=<<b>Link</b><br/><font point-size="9" color="' + C.soft + '">' + q(((S.stations.find((x) => x.id === p.link.ideal) || {}).name || '').toLowerCase()) + '</font>>];');
    L.push('"' + p.id + '" -> "' + p.id + '_talk" -> "' + p.id + '_link";');
    L.push('"' + p.id + '_link" -> report;');
  });
  L.push('report [label=<<b>Scene report</b><br/><font point-size="9" color="' + C.soft + '">after all four people</font>>];');
  const heads = [[sc.calm, '3 or 4 settled and linked'], [sc.some || 'Some people are steadier.', '1 or 2 settled and linked'], [sc.needs, 'none settled']];
  heads.forEach((h, i) => {
    L.push('h' + i + ' [fillcolor="' + C.end + '", color="' + C.endLine + '", label=<<b>' + q(h[0]) + '</b><br/><font point-size="9" color="' + C.soft + '">' + q(h[1]) + '</font>>];');
    L.push('report -> h' + i + ' [color="' + C.endLine + '"];');
  });
  const late = groups.people.find((g) => g.p.late);
  if (late) {
    L.push('late [style="rounded,dashed,filled", fillcolor="' + C.walk + '", color="' + C.walkLine + '", label=<<b>Who comes first matters</b><br/><font point-size="9">' + wrap('If ' + late.p.short + ' is not the first person you help, ' + late.p.pr[0] + ' starts dizzier', 34).map(q).join('<br/>') + '</font>>];');
    L.push('late -> "' + late.p.id + '_talk" [style=dashed, color="' + C.walkLine + '"];');
  }
  L.push('{ rank=same; ' + groups.people.map((g) => '"' + g.p.id + '"').join('; ') + '; }');
  L.push('}');
  return L.join('\n');
}

function legendDot() {
  return ['digraph G {', 'graph [rankdir=LR, bgcolor="white", fontname="Arial", nodesep=0.3, ranksep=0.5, pad="0.2"];',
    'node [shape=box, style="rounded,filled", fontname="Arial", fontsize=10, penwidth=1.3, margin="0.12,0.06", fontcolor="' + C.ink + '"];',
    'edge [fontname="Arial", fontsize=9, arrowsize=0.7, penwidth=1.3];',
    'a [fillcolor="' + C.beat + '", color="' + C.beatLine + '", label=<<b>Beat name</b><br/><font point-size="8" color="' + C.soft + '">beat ID · mood</font>>];',
    'b [fillcolor="' + C.beat + '", color="' + C.beatLine + '", label=<<b>Next beat</b>>];',
    'c [fillcolor="' + C.beat + '", color="' + C.beatLine + '", label=<<b>Tenser beat</b>>];',
    'd [fillcolor="' + C.end + '", color="' + C.endLine + '", label=<<b>Closing beat</b><br/><font point-size="8" color="' + C.soft + '">one of two versions</font>>];',
    'w [style="rounded,dashed,filled", fillcolor="' + C.walk + '", color="' + C.walkLine + '", label=<<b>Walk-away</b>>];',
    'a -> b [color="' + C.good + '", fontcolor="' + C.good + '", label="A ✓ helpful reply"];',
    'a -> c [color="' + C.bad + '", fontcolor="' + C.bad + '", label="B ✗ unhelpful reply"];',
    'b -> d [color="' + C.good + '"];',
    'c -> w [style=dashed, color="' + C.walkLine + '", fontcolor="' + C.walkLine + '", label="if distress hits the top"];', '}'].join('\n');
}

/* render dot text to a PNG file; returns { width, height } in pixels */
function render(dot, file, dpi) {
  const png = execFileSync('dot', ['-Tpng', '-Gdpi=' + (dpi || 180)], { input: dot, maxBuffer: 64 * 1024 * 1024 });
  fs.writeFileSync(file, png);
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

module.exports = { personDot, sceneDot, legendDot, render, worstDistress, walkFrom, wrap };
