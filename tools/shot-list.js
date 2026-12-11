/* Builds SHOTLIST.md: ready-to-paste Google Flow prompts for the full-motion clips.
   Run: node tools/shot-list.js [path/to/shots.js]
   The optional path also writes the same shots as data for the shot list page. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

const WHO = {
  ben: 'A Filipino maintenance technician in his late forties, in an orange short-sleeved work shirt and a dark ID lace,',
  mateo: 'A young Filipino college student, about 19, in a blue polo shirt with a black backpack,',
  clara: 'A Filipina professor in her mid fifties with a grey bob, round glasses, a beige cardigan over a maroon top and a dark ID lace,',
  aira: 'A young Filipina student marshal, about 20, in a teal T-shirt with a yellow armband and her long hair in a low ponytail,'
};
const WHERE = {
  gate: 'stands beside the tall steel gate of an open-sided covered basketball court on a Philippine campus.',
  aid: 'sits on a white plastic chair beside a first aid table under a covered basketball court.',
  exit: 'stands near the open steel side gate of a covered basketball court.',
  chair: 'sits on a white plastic chair in a quieter corner of a covered basketball court, near the stage.',
  bleachers: 'sits at the edge of the concrete bleachers of a covered basketball court.',
  bench: 'bends toward a classmate seated on a wooden bench along the fence of a covered basketball court.'
};
const PR = { ben: ['he', 'his'], mateo: ['he', 'his'], clara: ['she', 'her'], aira: ['she', 'her'] };
const NAME = { ben: 'Kuya Ben', mateo: 'Mateo', clara: 'Prof. Clara', aira: 'Aira', court: 'Covered Court' };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const TAIL = 'Photorealistic, natural documentary look, soft overcast daylight under the court roof. Static locked-off camera on a tripod: no zoom, no pan, no cuts. Keep the people, faces and clothes exactly as in the image. Students in the background stay in their groups with small natural movements. Sound: low crowd murmur and a distant whistle, no speech, no music. No on-screen text, no subtitles.';

function prompt(s) {
  if (s.text) return s.text;
  const [he, his] = PR[s.person];
  const mouth = s.mouth || cap(his) + ' mouth stays closed and ' + he + ' does not speak.';
  const how = s.kind === 'loop'
    ? 'Small, subtle movement only. ' + cap(he) + ' ends in the same pose ' + he + ' started in, so the clip loops seamlessly.'
    : 'The change is slow and natural and ends exactly on the final frame.';
  return [WHO[s.person], WHERE[s.where], s.action, how, mouth, TAIL].join(' ');
}

/* first and last name the photo files in the frames pack; a loop uses the same photo for both */
const SHOTS = [
  /* Kuya Ben */
  { id: 'ben-loop-masking', person: 'ben', kind: 'loop', where: 'gate', first: 'ben-gate-calm', len: 6, test: true,
    use: 'While he insists he is fine (his first line).',
    action: 'He holds a polite, forced smile with his arms folded, pressing a folded white towel to his left forearm. Every few seconds a flicker of pain crosses his face; he tightens his grip on the towel and shifts his weight.' },
  { id: 'ben-loop-pain', person: 'ben', kind: 'loop', where: 'gate', first: 'ben-gate-pain', len: 6,
    use: 'After he lifts the towel and admits it is still bleeding.',
    action: 'He presses the folded white towel hard against his left forearm, jaw tight, breathing slowly through his nose. He winces once and leans very slightly toward the gate, as if light-headed.' },
  { id: 'ben-loop-worried', person: 'ben', kind: 'loop', where: 'gate', first: 'ben-gate-worried', len: 6,
    use: 'When the dizziness gets worse.',
    action: 'He looks down at the towel on his forearm with a worried frown. He sways very slightly, steadies himself and blinks slowly, looking pale and dizzy.' },
  { id: 'ben-loop-aid', person: 'ben', kind: 'loop', where: 'aid', first: 'ben-firstaid', len: 6,
    use: 'At the first aid table, his arm in a sling.',
    action: 'His left arm rests in a cream cloth sling and he wears a tired, relieved smile. He breathes calmly and settles the sling with his other hand. Behind him, a first aider at a folding table sorts supplies.' },
  { id: 'ben-react-masking-to-pain', person: 'ben', kind: 'react', where: 'gate', first: 'ben-gate-calm', last: 'ben-gate-pain', len: 4,
    use: 'Right after you ask to see his arm.',
    action: 'His forced smile fades. He eases the towel up a little, glances at the wound, winces and presses the towel back down harder.' },
  { id: 'ben-react-pain-to-worried', person: 'ben', kind: 'react', where: 'gate', first: 'ben-gate-pain', last: 'ben-gate-worried', len: 4,
    use: 'When care is delayed and he grows dizzy.',
    action: 'His shoulders sag. He looks down at his arm, sways a little and steadies himself, his face turning worried and pale.' },
  { id: 'ben-react-masking-to-worried', person: 'ben', kind: 'react', where: 'gate', first: 'ben-gate-calm', last: 'ben-gate-worried', len: 4,
    use: 'When you take his "I\'m fine" at face value.',
    action: 'His polite smile drops as he looks down at the towel on his arm. He sways and steadies himself, suddenly dizzy and worried.' },

  /* Mateo */
  { id: 'mateo-loop-panic', person: 'mateo', kind: 'loop', where: 'exit', first: 'mateo-exit-panic', len: 6, test: true,
    use: 'While he panics near the gate.',
    action: 'His right hand is pressed flat on his chest. He breathes fast and shallow, his shoulders rising and falling quickly. His wide eyes dart up toward the roof trusses and back.',
    mouth: 'His lips stay slightly parted, but he does not speak.' },
  { id: 'mateo-loop-anxious', person: 'mateo', kind: 'loop', where: 'chair', first: 'mateo-chair-anxious', len: 6,
    use: 'After he moves to the chair, still anxious.',
    action: 'His hands rest on his knees and he glances sideways with a worried frown. One knee bounces nervously and his breathing is quick.' },
  { id: 'mateo-loop-calming', person: 'mateo', kind: 'loop', where: 'chair', first: 'mateo-chair-calming', len: 6,
    use: 'When his breathing slows.',
    action: 'He breathes slower and deeper. His shoulders drop and he looks ahead, calmer but still serious.' },
  { id: 'mateo-loop-relieved', person: 'mateo', kind: 'loop', where: 'chair', first: 'mateo-chair-relieved', len: 6,
    use: 'When he is ready to walk to the Info Desk.',
    action: 'He wears a small relieved smile, nods slightly and breathes steadily.' },
  { id: 'mateo-react-anxious-to-calming', person: 'mateo', kind: 'react', where: 'chair', first: 'mateo-chair-anxious', last: 'mateo-chair-calming', len: 4,
    use: 'Right after a calming choice or action.',
    action: 'He takes one long, slow breath. His bouncing knee stops, his shoulders drop and his gaze settles forward.' },
  { id: 'mateo-react-calming-to-relieved', person: 'mateo', kind: 'react', where: 'chair', first: 'mateo-chair-calming', last: 'mateo-chair-relieved', len: 4,
    use: 'When you offer honest info and a next step together.',
    action: 'His face eases into a small relieved smile and he gives a slight nod.' },
  { id: 'mateo-react-calming-to-anxious', person: 'mateo', kind: 'react', where: 'chair', first: 'mateo-chair-calming', last: 'mateo-chair-anxious', len: 4,
    use: 'When you rush off and leave him.',
    action: 'His calm fades. He glances sideways with a frown and his breathing quickens again.' },

  /* Prof. Clara */
  { id: 'clara-loop-shock', person: 'clara', kind: 'loop', where: 'bleachers', first: 'clara-shock', len: 6,
    use: 'While she sits frozen in shock.',
    action: 'Her hands lie flat on her knees. She stares at the floor with an unfocused, blank gaze. Only her slow, shallow breathing and a rare slow blink show she is present.' },
  { id: 'clara-loop-withdrawn', person: 'clara', kind: 'loop', where: 'bleachers', first: 'clara-withdrawn', len: 6,
    use: 'After she is rushed or pressured.',
    action: 'Her arms are folded tight and her face is turned slightly away, eyes glistening. She swallows and tightens her arms.' },
  { id: 'clara-loop-softening', person: 'clara', kind: 'loop', where: 'bleachers', first: 'clara-softening', len: 6,
    use: 'As she starts to come back to the present.',
    action: 'She looks up toward someone beside her with a softer face, breathing slowly, and gives a tiny nod.' },
  { id: 'clara-loop-grateful', person: 'clara', kind: 'loop', where: 'bleachers', first: 'clara-grateful', len: 6,
    use: 'At the end, before you walk her to the counselor.',
    action: 'She smiles a small, tired, grateful smile with relaxed shoulders, breathing calmly, and nods slightly.' },
  { id: 'clara-react-shock-to-softening', person: 'clara', kind: 'react', where: 'bleachers', first: 'clara-shock', last: 'clara-softening', len: 4, test: true,
    use: 'Right after a gentle, unhurried approach.',
    action: 'She slowly takes a breath, blinks, and lifts her gaze toward someone beside her. Her face softens and her shoulders relax a little.' },
  { id: 'clara-react-shock-to-withdrawn', person: 'clara', kind: 'react', where: 'bleachers', first: 'clara-shock', last: 'clara-withdrawn', len: 4,
    use: 'Right after she is rushed or pushed for details.',
    action: 'She flinches, folds her arms tight across her chest and turns her face away, her eyes welling up.' },
  { id: 'clara-react-withdrawn-to-softening', person: 'clara', kind: 'react', where: 'bleachers', first: 'clara-withdrawn', last: 'clara-softening', len: 4,
    use: 'When you lift the guilt from her.',
    action: 'Her folded arms loosen and drop to her lap. She turns back toward the person beside her and her face softens.' },
  { id: 'clara-react-softening-to-grateful', person: 'clara', kind: 'react', where: 'bleachers', first: 'clara-softening', last: 'clara-grateful', len: 4,
    use: 'When you offer to walk her to the counselor.',
    action: 'Her face relaxes into a small, tired, grateful smile.' },

  /* Aira */
  { id: 'aira-loop-bench', person: 'aira', kind: 'loop', where: 'bench', first: 'aira-bench', len: 6,
    use: 'Throughout her conversation. More photos of Aira will allow reactions too.',
    action: 'She keeps a calm hand on her classmate\'s shoulder and listens, nodding gently while the classmate nods back. A man in an orange shirt stands still at the left edge of the frame.' },

  /* optional */
  { id: 'court-loop-wide', person: 'court', kind: 'loop', first: 'look-court', len: 6, optional: true,
    use: 'The Look screen. Flow trims this 4:3 photo to 16:9, so the Look screen would switch to 16:9 too.',
    text: 'Wide shot of an open-sided covered basketball court on a Philippine campus, ten minutes after an earthquake. Students sit in small groups on the court floor and talk quietly. A man in an orange shirt stands by the gate holding his arm, a student marshal in a teal shirt helps a classmate on a wooden bench, a student in a blue polo stands in the middle with a hand on his chest, and a professor sits still on the bleachers. Everyone makes small natural movements and stays in place, ending in the same positions they started in, so the clip loops seamlessly. ' + TAIL },
  { id: 'mateo-speech-test-tl', person: 'mateo', kind: 'speech', first: 'mateo-exit-panic', len: 8, optional: true, speech: true,
    use: 'Tests whether Flow can voice the lines itself, in Taglish. Turn speech on.',
    text: 'A young Filipino college student, about 19, in a blue polo shirt with a black backpack, stands near the open steel side gate of a covered basketball court, his right hand pressed to his chest, breathing fast and scared. Looking at someone just off camera, he says in Taglish, breathless and shaky: "Hindi ako makahinga... ang sikip ng dibdib ko! Paano kung lumindol ulit?" Photorealistic, soft overcast daylight. Static locked-off camera: no zoom, no pan, no cuts. Keep his face, hair and clothes exactly as in the image. Low crowd murmur in the background. No music, no on-screen text, no subtitles.' },
  { id: 'mateo-speech-test-en', person: 'mateo', kind: 'speech', first: 'mateo-exit-panic', len: 8, optional: true, speech: true,
    use: 'The same test in English. Turn speech on.',
    text: 'A young Filipino college student, about 19, in a blue polo shirt with a black backpack, stands near the open steel side gate of a covered basketball court, his right hand pressed to his chest, breathing fast and scared. Looking at someone just off camera, he says in English with a Filipino accent, breathless and shaky: "I can\'t... my chest feels tight! What if another quake hits?" Photorealistic, soft overcast daylight. Static locked-off camera: no zoom, no pan, no cuts. Keep his face, hair and clothes exactly as in the image. Low crowd murmur in the background. No music, no on-screen text, no subtitles.' }
];

const out = SHOTS.map((s) => ({
  id: s.id, who: NAME[s.person], person: s.person, kind: s.kind, first: s.first, last: s.last || (s.kind === 'loop' ? s.first : null),
  len: s.len, test: !!s.test, optional: !!s.optional, speech: !!s.speech, use: s.use, prompt: prompt(s)
}));

const kindLabel = (s) => (s.kind === 'loop' ? 'Loop' : s.kind === 'react' ? 'Reaction' : 'Speech test');
const block = (s) => [
  '### ' + s.id + '.mp4',
  '',
  '- **For:** ' + s.who + '. ' + s.use,
  '- **Flow settings:** Frames to Video, 16:9, ' + s.len + ' seconds' + (s.speech ? ', speech on' : ''),
  '- **First frame:** `' + s.first + '.jpg`' + (s.last ? '  **Last frame:** `' + s.last + '.jpg`' + (s.last === s.first ? ' (same photo, so it loops)' : '') : ' (no last frame)'),
  '',
  '```text',
  s.prompt,
  '```',
  ''
].join('\n');
const tests = out.filter((s) => s.test);
const groups = ['ben', 'mateo', 'clara', 'aira'];
const md = [
  '# SayKventures FM: Flow shot list',
  '',
  'Generated from `tools/shot-list.js`. Ready-to-paste prompts for Google Flow, using the scene photos as frames. File names match the frames pack.',
  '',
  '> **Newer:** the earthquake\'s director\'s storyboard (`script/SayKventures-FM-Storyboard-Earthquake.docx`) has its own Flow prompt for every scene, with direction notes and the Taglish lines. Use those first; this list keeps the earlier set of shared clips.',
  '',
  '**' + out.filter((s) => !s.optional).length + ' clips** (' + out.filter((s) => s.kind === 'loop' && !s.optional).length + ' loops, ' + out.filter((s) => s.kind === 'react').length + ' reactions), plus ' + out.filter((s) => s.optional).length + ' optional.',
  '',
  '## How to make each clip',
  '',
  '1. In Flow, choose **Frames to Video**, set **16:9** and the length shown.',
  '2. Upload the first frame, and the last frame when one is listed. A loop uses the same photo for both.',
  '3. Paste the prompt and generate. Use a fast model for tests and the best quality for keepers.',
  '4. Download the best take as MP4 (720p or 1080p) and name it as shown.',
  '5. Put the clips in a shared Google Drive folder and send the link.',
  '',
  '**Check each take:** face, hair and clothes match the photo; hands look natural; the background does not warp; a loop has no jump where it repeats; mouths stay closed unless the clip is a speech test; no captions or text on screen.',
  '',
  '## Step 1: test these first',
  '',
  tests.map(block).join('\n'),
  ...groups.map((g) => '## ' + NAME[g] + '\n\n' + out.filter((s) => s.person === g && !s.test && !s.optional).map(block).join('\n')),
  '## Optional',
  '',
  out.filter((s) => s.optional).map(block).join('\n')
].join('\n');
/* run directly to write the files; the storyboard tool requires this file for the shot data */
if (require.main === module) {
  fs.writeFileSync(path.join(root, 'SHOTLIST.md'), md);
  if (process.argv[2]) fs.writeFileSync(process.argv[2], '/* generated by tools/shot-list.js */\nwindow.SHOTS = ' + JSON.stringify(out, null, 1) + ';\n');
  console.log('SHOTLIST.md:', out.length, 'shots');
}
module.exports = { shots: out };
