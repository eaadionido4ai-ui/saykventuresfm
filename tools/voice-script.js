/* Builds VOICEOVER.md (the recording script) from the story files. Run: node tools/voice-script.js */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const win = {};
['story.js', 'story-typhoon.js', 'story-fire.js'].forEach((f) => new Function('window', fs.readFileSync(path.join(root, f), 'utf8'))(win));
const S = win.SKV;
const PACKS = [['quake', { scenario: S.scenario, people: S.people, grounding: S.grounding }]].concat(Object.entries(S.scenarios || {}));
const cell = (t) => String(t).replace(/\|/g, '/');
const rows = [];
let count = 0;
PACKS.forEach(([id, pk]) => {
  rows.push('', '### ' + pk.scenario.title, '');
  const quiet = pk.people.filter((p) => p.talk === false).map((p) => p.name);
  if (quiet.length) rows.push('No lines yet for ' + quiet.join(' and ') + ': in this scenario you look, make your call and link them, without a conversation.', '');
  pk.people.filter((p) => p.talk !== false).forEach((p) => {
    rows.push('#### ' + p.name + ' (' + p.role + ')', '', '| Line ID | Mood | English | Taglish |', '|---|---|---|---|');
    Object.entries(p.nodes).forEach(([nid, n]) => {
      const items = n.end ? n.variants.map((v, i) => [nid + '.' + (i + 1), v]) : [[nid, n]];
      items.forEach(([lid, x]) => { rows.push('| ' + p.id + '.' + lid + ' | ' + x.face + ' | ' + cell(x.say.en) + ' | ' + cell(x.say.tl) + ' |'); count++; });
    });
    const usesGrounding = Object.values(p.nodes).some((n) => (n.tools || []).includes('grounding'));
    if (usesGrounding) (pk.grounding || S.grounding).forEach((g, i) => { rows.push('| ' + p.id + '.grounding.' + (i + 1) + ' | grounding | ' + cell(g.reply.en) + ' | ' + cell(g.reply.tl) + ' |'); count++; });
    rows.push('');
  });
});
const head = `# SayKventures FM: voiceover script and specs

This file is generated from the story files (\`story.js\`, \`story-typhoon.js\`, \`story-fire.js\`) by \`node tools/voice-script.js\`. Regenerate it after any story change so the script and the game stay in step.

**${count} character lines per language, ${count * 2} recordings for English and Taglish.** Player lines are not voiced (see decisions below).

## What is needed

1. **Eight voices.**
   - Earthquake: Kuya Ben (man, late 40s, warm, plays down his pain), Prof. Clara (woman, mid 50s, soft and slow, in shock), Mateo (young man, about 19, fast and breathless at first), Aira (young woman, about 20, calm and capable).
   - Typhoon: Mang Roberto (man, mid 40s, a father shouting out of fear, then worn out), Ate Liza (woman, 40s, janitorial staff, crying quietly and apologetic).
   - Fire: Jomar (young man, mid 20s, lab technician, guilt and dread), Bea (young woman, about 18, overwhelmed by noise, fast breathing at first).
2. **Consent.** A signed voice release from each speaker for training use, editing, and online publishing. If AI voices are used instead, record which tool and voice, and say so in the About page.
3. **Recordings** of every line below, in English, Taglish, or both.

## Recording specs

- Quiet room, no music, no reverb. One line per file.
- Master: WAV, mono, 48 kHz, 24-bit. Web copy: MP3, mono, 96 kbps.
- Loudness about -16 LUFS, peaks below -1 dBTP. Trim silence to under 0.2 s at both ends.
- File name: \`audio/<lang>/<line id>.mp3\`, for example \`audio/tl/mateo.m1.mp3\` and \`audio/en/ben.b_end.1.mp3\`.

## Decisions to make

- Both languages, or start with one?
- Player lines: left unvoiced (recommended). Lines with the role introduction change for each of the four roles, which would multiply the recordings by four.
- Real voice actors or AI voices.
- Optional ambience: crowd murmur and whistles under the court scenes, rain on the gym roof for the typhoon, a distant alarm for the fire.

## Lines`;
fs.writeFileSync(path.join(root, 'VOICEOVER.md'), head + '\n' + rows.join('\n').replace(/\n+$/, '') + '\n');
console.log('VOICEOVER.md written:', count, 'lines per language');
