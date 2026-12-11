/* SayKventures FM: director's notes for the fire storyboard ("Science Wing Fire & Smoke Evacuation").
   Same shape as tools/director-quake.js (see the notes there). The pictures for this scenario are still to come,
   so these notes also describe the look the pictures should have.
   People with no conversation (talk: false) get one scene, "<person>.approach": the moment the player reaches them. */
'use strict';

const style = 'Photorealistic, natural documentary look, bright late-morning sun with soft shade under the trees and a light smoke haze in the distance, natural colors.';
const bed = 'a fire alarm ringing in the distance and a low murmur of voices';
const check = "Mang Nestor's soot stays on his face and collar";
const palette = { a: '#3A1F1A', b: '#6B3A2A', ink: '#FFF1E6' };

const world = [
  ['The story', `An electrical fault sparked smoke and flames in a Chemistry stockroom. Fire marshals contained the Science Wing, and students and staff have evacuated to the open green field, the assembly area, while the alarm still rings. The player is a responder on the field. The camera is the responder's eyes: people look at the lens when they talk to the player, and the player is never seen.`],
  ['The look', `Photorealistic and grounded, like a documentary shot on a good camera on a tripod. Hot sun, green grass and a thin column of smoke in the distance: real and tense, never an action movie. The drama lives in the faces.`],
  ['Time and weather', `10:25 AM on a school day, fifteen minutes after the alarm. Hot, bright and humid, with a light breeze. The Science Wing is cordoned off and no one goes back inside. Fire marshals and medics are on site.`],
  ['Light', `Bright late-morning sun on the open field, with hard shadows; soft, dappled shade under the acacia trees. A light grey smoke haze hangs near the Science Wing.`],
  ['The crowd', `Students and staff stand and sit on the grass in class groups between faded white field lines, fanning themselves and sharing water. Fire marshals in orange vests and firefighters in tan gear move near the building. Nobody runs. Background movement stays small, so a loop repeats without a jump.`],
  ['Sound', `The fire alarm still ringing from the building, a fire truck engine idling, radios crackling, a marshal calling out class names, birds in the trees. No music. Speech only in speaking takes.`],
  ['Camera', `The camera stands where the responder stands: eye level, one or two steps from the person, framed as in each picture. Locked off on a tripod, with no zoom, pan or shake. The game adds its own slow lean-in while a person talks, so the clip itself must not move. Keep the person in the middle third of the frame, because phones crop the sides.`],
  ['Care', `Flames are never shown near people: the fire is a thin smoke column far in the background. Soot is a light smudge, never burns. Rosters and phones show no readable names. Everyone is fictional.`]
];

const people = {
  nestor: {
    name: 'Mang Nestor', role: 'Campus security guard, mid 50s', face: 'p-nestor-anxious',
    look: `Filipino man in his mid fifties, wiry build, short greying hair, a lined, sun-darkened face.`,
    wear: `White security guard uniform shirt with dark shoulder boards and a patch, black trousers, black shoes, a radio clipped to his belt.`,
    props: `Dark soot smudges around his nose and on his collar. One hand braced on a fence post.`,
    voice: `Hoarse and raspy, broken by coughs, with a guard's habit of saying he is fine.`,
    key: `Duty first. He swept the smoky hallway and thinks he is fine; his lungs disagree. He waves off concern between coughs.`,
    keep: `Soot on his face and collar in every shot; radio on his belt.`,
    prompt: `A wiry Filipino security guard in his mid fifties with short greying hair and dark soot smudges around his nose and collar, wearing a white guard uniform shirt with dark shoulder boards and black trousers,`,
    arc: `One moment: a helper hiding an injury.`,
    feel: `Concern. The audience should see past "I'm fine" to the soot and the cough.`
  },
  jomar: {
    name: 'Jomar Reyes', role: 'Lab technician, about 30', face: 'p-jomar-anxious',
    look: `Slim Filipino man about thirty, short black hair, a soft, worried face, a little pale.`,
    wear: `White lab coat over a grey shirt, dark trousers, an ID lace.`,
    props: `A ring of lab keys he grips tightly.`,
    voice: `Quiet and quick, spiraling when anxious. Taglish with lab words such as stockroom and safety log.`,
    key: `Guilt and dread. He locked the stockroom and is sure he will be blamed; every glance feels like an accusation. He settles when someone makes clear they are there to care, not to investigate.`,
    keep: `Lab keys in his hands until he pockets them at the end; lab coat on.`,
    prompt: `A slim Filipino lab technician about thirty with short black hair, wearing a white lab coat over a grey shirt and an ID lace, gripping a ring of keys,`,
    arc: `Anxious, then overwhelmed if questioned, then steadier.`,
    feel: `The audience should feel the weight of the blame he puts on himself, and the relief of being treated as a person, not a suspect.`
  },
  bea: {
    name: 'Bea Alonzo-Cruz', role: '1st-year student, 18', face: 'p-bea-panicked',
    look: `Slim young Filipina, about 18, shoulder-length black hair.`,
    wear: `Loose lavender T-shirt, light jeans, white sneakers, a canvas tote bag beside her.`,
    props: `None. Her hands are over her ears.`,
    voice: `Young and breathless. Panicked Taglish that breaks into short phrases.`,
    key: `Sensory overload. The alarm is physically painful and the world spins; an unexpected touch feels like an attack. She steadies when someone stays where she can see them, keeps their hands to themselves and helps her get away from the noise.`,
    keep: `Same clothes; the tote bag near her; seated on the grass at first.`,
    prompt: `A slim Filipina college freshman, about 18, with shoulder-length black hair, wearing a loose lavender T-shirt, light jeans and white sneakers,`,
    arc: `Panic, then overwhelmed if grabbed, then calmer under the trees.`,
    feel: `The audience should almost hear the alarm through her, and feel the space open up when it fades.`
  },
  grace: {
    name: 'Ms. Grace', role: 'Biology instructor, late 30s', face: 'p-grace-calm',
    look: `Filipina woman in her late thirties, hair in a neat ponytail, a calm, friendly face.`,
    wear: `Light green blouse, dark slacks, flat shoes, an ID lace.`,
    props: `A clipboard with her class roster and a pen.`,
    voice: `Even and warm; a teacher's clear voice.`,
    key: `Steady and in charge. A little tired, but clear-headed and caring for her class. Not every helper needs help.`,
    keep: `Clipboard in hand; her class around her.`,
    prompt: `A Filipina biology instructor in her late thirties with her hair in a neat ponytail, wearing a light green blouse and dark slacks, holding a clipboard,`,
    arc: `One moment: steady and coping.`,
    feel: `Respect for a teacher who is coping well.`
  }
};

const extras = [
  ['Firefighters', `In tan turnout gear by a red fire truck near the Science Wing, rolling hoses and walking the cordon.`],
  ['Fire marshals', `Staff in orange reflective vests along the yellow cordon tape, calling out class names.`],
  ['Medics', `At a white triage tent with a red cross sign at one edge of the field.`],
  ['Classmates and faculty', `Bea's classmates, standing a few steps from her; two faculty members who walk past Jomar.`]
];

const places = {
  field: { name: 'The Open Assembly Field', pic: 'look-fire',
    desc: `A wide green field with faded white lines, ringed by acacia trees, beside the access road. Across the road stands the three-storey concrete Science Wing, cordoned off with yellow tape, with thin grey smoke drifting from one window and a red fire truck idling beside it. An alarm speaker stands on a pole at one edge of the field and a white medics' tent at another.`,
    light: `Bright sun on the grass; soft shade under the trees; a grey haze near the building.` },
  fence: { name: 'Field fence', pic: 'nestor-scene',
    desc: `The chain-link fence at the edge of the field, facing the Science Wing across the grass.`,
    prompt: `stands at the chain-link fence at the edge of a campus field, one hand braced on a fence post. Behind {him}, across the field, a concrete Science Wing building leaks thin grey smoke, and a red fire truck idles beside it.`,
    light: `Hard sun on his face and uniform; the smoke behind him is soft and grey.` },
  curb: { name: 'Field curb', pic: 'jomar-anxious',
    desc: `A concrete curb along the access road at the edge of the field, near the idling fire truck and the cordoned-off building.`,
    prompt: `sits hunched on a concrete curb at the edge of a campus field. Behind {him}, a red fire truck idles on the road, and a Science Wing building stands cordoned off with yellow tape.`,
    light: `Bright sun with hard shadows; his face is half shaded by his bowed head.` },
  speaker: { name: 'Beside the alarm speaker', pic: 'bea-panicked',
    desc: `A grey alarm loudspeaker on a pole at the edge of the field, close to the building and loud.`,
    prompt: `sits on the grass near a grey alarm loudspeaker on a pole at the edge of a campus field, knees pulled up. Behind {her}, classmates stand a few steps away, and thin smoke drifts from a building in the distance.`,
    light: `Bright, flat sun with no shade near the speaker.` },
  trees: { name: 'Quiet trees at the back', pic: 'bea-anxious',
    desc: `Shaded acacia trees at the quiet back edge of the field, the quiet rest corner, with a plastic chair and a crate of bottled water.`,
    prompt: `sits under the shade of acacia trees at the quiet back edge of a campus field. A white plastic chair and a crate of bottled water stand nearby, and the field and the alarm are far away behind {her}.`,
    light: `Soft, dappled shade with moving spots of sun.` },
  shade: { name: 'Shade by the field', pic: 'grace-scene',
    desc: `The shade of the acacia trees along the side of the field, where classes sit on the grass with their teachers.`,
    prompt: `stands in the shade of acacia trees at the edge of a campus field, with students seated on the grass around {her}. The bright, sunny field stretches out behind {her}.`,
    light: `Soft shade on her face; the field behind her is bright.` },
  quiet: { name: 'Shade by the field, away from the crowd', pic: 'jomar-calm',
    desc: `A quiet patch of shade under the acacia trees, away from the road, the crowd and the questions.`,
    prompt: `stands in the quiet shade of acacia trees at the edge of a campus field, away from the crowd. The bright field and the road are far behind {him}.`,
    light: `Soft, dappled shade.` }
};

const props = `A ring of lab keys; a clipboard with a class roster; a grey alarm loudspeaker on a pole; yellow cordon tape; a red fire truck; a white medics' tent with a red cross; orange reflective vests; bottled water and a crate; white plastic chairs; a canvas tote bag; a guard's radio.`;

const scenes = {
  look: {
    mode: 'loop', at: 'field', pic: 'look-fire',
    setting: `The whole assembly field from the road side. Mang Nestor stands at the fence on the left, Jomar sits on the curb in front, Bea sits near the alarm speaker on the right, and Ms. Grace stands in the shade with her class.`,
    body: `Wide shot of an open green assembly field on a Philippine university campus, fifteen minutes after a fire alarm. Class groups stand and sit on the grass between faded white lines, acacia trees shade the edges, and across the road a three-storey concrete Science Wing leaks thin grey smoke from one window while a red fire truck idles beside it.`,
    bg: `Grey smoke drifts slowly from the building, a firefighter walks along the cordon tape, class groups shift and murmur, and acacia leaves move in a hot breeze.`,
    inner: `Uneasy waiting after a fire: the danger is contained, but the alarm will not stop. The four people are in plain sight but not singled out: spotting them is the player's job.`,
    act: `A security guard by the fence on the left coughs and braces a hand on a post. A man in a white lab coat sits hunched on the curb with his head in his hands. A young student near an alarm speaker on the right sits on the grass with her hands over her ears. A teacher in the shade checks a clipboard.`,
    camera: `Wide, locked off at standing eye level from the road side of the field. The Look picture is 4:3 and Flow makes 16:9, which trims the sky and the grass.`,
    sfx: `a fire truck engine idling`,
    mouth: `No one speaks to the camera; voices stay a low murmur under the alarm.`,
    keep: `Everyone stands where they are in their own scenes: Mang Nestor at the fence, Jomar on the curb, Bea by the speaker, Ms. Grace in the shade.`
  },

  /* Mang Nestor: look and link */
  'nestor.approach': {
    mode: 'loop', at: 'fence',
    setting: `Mang Nestor stands at the chain-link fence at the edge of the field, one hand braced on a fence post. Behind him, across the field, the Science Wing leaks thin smoke and a red fire truck idles.`,
    bg: `Smoke drifts slowly from one window of the building. A firefighter in tan gear walks along the cordon tape, and a line of students crosses the field behind a marshal.`,
    inner: `Duty first. He swept the smoky hallway and thinks he is fine; his lungs disagree. He brushes off concern.`,
    act: `{He} coughs hard into {his} fist, a hoarse, raspy cough, then braces {his} hand on the fence post to catch {his} breath. {He} waves the responder off with a tired hand and tries to straighten up, breathing with effort.`,
    camera: `Medium shot at standing eye level. Locked off.`,
    sfx: `a hoarse cough`,
    mouth: `{He} coughs, but {he} does not speak.`,
    keep: `Soot on his face and collar; radio on his belt.`
  },

  /* Jomar */
  'jomar.j_approach': {
    mode: 'loop', at: 'curb', paren: 'shaking, to himself',
    setting: `Jomar sits hunched on the concrete curb at the edge of the field, gripping a ring of lab keys. Behind him, a red fire truck idles on the road, and the Science Wing stands cordoned off with yellow tape.`,
    bg: `The fire truck's lights flash slowly. Two faculty members walk past along the road and glance at {him}, and the smoke thins above the building.`,
    inner: `Guilt and dread. He locked the stockroom and is sure he will be blamed. Every look feels like an accusation.`,
    act: `{He} stares down at the keys in {his} trembling hands, turning them over. When two people walk past behind {him}, {he} flinches and shrinks inward, then looks up at the lens with frightened, red-rimmed eyes.`,
    camera: `Medium shot, slightly above his eye level, as if you are standing beside the curb. Locked off.`,
    sfx: `a fire truck engine idling`,
    tone: `shakily and quickly, spiraling, breaking at the end`,
    en: `Shaky and spiraling. A long pause after "an hour ago...". "Everyone's staring at me" rises; "I ruined the whole wing!" breaks.`,
    tl: `Shaky and fast. A pause after "isang oras ang nakalipas...". "Lahat nakatingin sa akin" rises; "kasalanan ko ito!" breaks.`,
    keep: `Keys in his hands; lab coat on.`
  },
  'jomar.j_escalated': {
    mode: 'loop', at: 'curb',
    setting: `The same curb. The responder's questions felt like an interrogation.`,
    bg: `The fire truck idles, and a marshal calls out class names in the distance.`,
    inner: `Shame and hurt. Even the person who came to help seems to blame him.`,
    act: `{He} grips {his} knees tightly and pulls away from the lens, turning {his} shoulder toward the responder, {his} eyes reddening. {He} shakes {his} head slowly.`,
    camera: `Same framing. He turns away from the lens.`,
    sfx: `a marshal calling names in the distance`,
    tone: `hurt and sharp at first, then dropping to almost a whisper`,
    en: `Hurt and sharp on "See?", then the voice drops: "Please just leave me alone..." is almost a whisper.`,
    tl: `Hurt and sharp on "Kita mo na?", then soft: "Iwanan mo na lang muna ako..." is almost a whisper.`,
    keep: `Keys in one hand.`
  },
  'jomar.j_middle': {
    mode: 'loop', at: 'curb',
    setting: `The same curb, calmer. The responder has made clear they are not there to investigate.`,
    bg: `The smoke above the building has thinned, and a firefighter rolls up a hose.`,
    inner: `Relief mixed with exhaustion. The knot in his stomach is still there.`,
    act: `{He} loosens {his} grip on the keys and lets out a heavy breath, {his} shoulders dropping. {He} rubs {his} stomach with one hand and looks at the lens, exhausted.`,
    camera: `Same framing. He meets the lens.`,
    sfx: `a fire truck engine idling`,
    tone: `tiredly and quietly, a little relieved`,
    en: `Tired and quiet. "Thanks for not grilling me" carries a small, tired relief. The rest is low and honest.`,
    tl: `Tired and quiet. "Salamat dahil hindi mo ako ginisa" with a small relief; the rest is low and honest.`,
    keep: `Keys in his hands.`
  },
  'jomar.j_closing.1': {
    mode: 'loop', at: 'quiet',
    setting: `In the quiet shade of the acacia trees at the edge of the field, away from the crowd and the road.`,
    bg: `Leaves move overhead and dappled sun shifts on the grass; the field and the crowd are far behind {him}.`,
    inner: `Steadier and grateful. Someone treated him as a person, not a suspect.`,
    act: `{He} stands in the quiet shade with the keys put away in {his} pocket, steadier now, and gives the responder a small, grateful nod. {He} takes a slow breath and {his} shoulders relax.`,
    camera: `Medium shot at standing eye level. Locked off.`,
    sfx: `birds in the trees`,
    tone: `warmly and gratefully, steadier`,
    en: `Warm and steadier. "Like a human being instead of a suspect" is said with feeling.`,
    tl: `Warm. "Maraming salamat sa pag-alalay mo" is sincere; "Malaking ginhawa" comes with a breath.`,
    keep: `Lab coat on; the keys are in his pocket.`
  },

  /* Bea */
  'bea.b_approach': {
    mode: 'loop', at: 'speaker',
    setting: `Bea sits on the grass near a grey alarm loudspeaker on a pole at the edge of the field, knees pulled up. Behind her, classmates stand a few steps away, and thin smoke drifts from the Science Wing in the distance.`,
    bg: `Classmates behind {her} look over, unsure; one starts to reach toward {her} and stops. The loudspeaker on the pole blares.`,
    inner: `Sensory overload. The noise is physically painful and everything spins. Touch feels like an attack.`,
    act: `{She} presses {her} palms hard against {her} ears, eyes squeezed shut, rocking back and forth on the grass with fast, shallow breaths. {She} flinches at a sudden sound and curls tighter.`,
    camera: `Medium shot at seated eye level, from the front where she can see you. Locked off.`,
    sfx: `a harsh fire alarm close by`,
    mouth: `{Her} lips stay pressed together between fast breaths and {she} does not speak.`,
    tone: `in a panic, fast and breathless, pleading`,
    en: `Panicked, loud, then breaking. "Make it stop" is a plea. "Don't touch me, please" is sharp and scared.`,
    tl: `Panicked. "Patigilin niyo" is a plea. "Huwag niyo akong hawakan" is sharp and scared.`,
    keep: `Hands over her ears; seated on the grass; the tote bag beside her.`
  },
  'bea.b_escalated': {
    mode: 'loop', at: 'speaker',
    setting: `The same spot by the speaker. Being grabbed made everything worse.`,
    bg: `The classmates step back, and the loudspeaker keeps blaring.`,
    inner: `Fear and anger at being grabbed. She needs space, now.`,
    act: `{She} curls tighter and pulls back from the lens, crying through rapid breaths, one arm raised to shield {herself} and the other hand still over one ear.`,
    camera: `Same framing. She pulls away from the lens.`,
    sfx: `a harsh fire alarm close by`,
    mouth: `{She} cries without words and does not speak.`,
    tone: `crying and frightened, the voice breaking`,
    en: `Crying and frightened. "Stop grabbing me!" is sharp; the rest is lost in rapid breaths.`,
    tl: `Crying. "Huwag mo akong hawakan!" is sharp; the rest breaks.`,
    keep: `The tote bag beside her.`
  },
  'bea.b_middle': {
    mode: 'loop', at: 'trees',
    setting: `Under the quiet acacia trees at the back of the field, far from the speaker.`,
    bg: `Leaves move in the breeze and dappled light shifts on the grass. Far behind {her}, the field and the alarm are small and distant.`,
    inner: `Coming down from the overload. Still shaky, but she can think and talk.`,
    act: `{Her} hands have come down from {her} ears and rest near {her} neck. {She} blinks, takes a slow breath and looks at the responder in front of {her}, touching {her} throat lightly.`,
    camera: `Medium shot at seated eye level. Locked off.`,
    sfx: `birds and a breeze, with the alarm far off`,
    tone: `shakily but more steadily, grateful`,
    en: `Shaky but steadier. "Okay..." is a breath out. "Thank you for not grabbing me or shouting" is sincere.`,
    tl: `Shaky but steadier. "Okay..." is a breath out. "Salamat dahil hindi mo ako hinawakan" is sincere.`,
    keep: `The tote bag on her lap.`
  },
  'bea.b_closing.1': {
    mode: 'loop', at: 'trees',
    setting: `The quiet trees, with a bottle of water at hand.`,
    bg: `Dappled light moves on the grass. In the distance, a marshal sets down another crate of water.`,
    inner: `Calm returning. She feels heard.`,
    act: `{She} nods with a relaxed posture and steady breathing, {her} hands resting in {her} lap, and gives a small, tired smile.`,
    camera: `Same framing.`,
    sfx: `birds and a breeze`,
    tone: `calmly and gratefully`,
    en: `Calm and grateful. "What I actually needed" is said with feeling.`,
    tl: `Calm. "Salamat dahil pinakinggan mo ang kailangan ko" is warm.`,
    keep: `The tote bag on her lap.`
  },

  /* Ms. Grace: look and link */
  'grace.approach': {
    mode: 'loop', at: 'shade',
    setting: `Ms. Grace stands in the shade of the acacia trees with her class seated on the grass around her, her roster on a clipboard.`,
    bg: `Her students sit in rows on the grass and pass water bottles; one raises a hand when she calls a name. The field beyond is bright with sun.`,
    inner: `Steady and in charge. A little tired, but clear-headed and caring for her class.`,
    act: `{She} checks a name off {her} roster, looks up at the responder with a calm, friendly nod, and gestures toward {her} seated class as if to say everyone is here.`,
    camera: `Medium shot at standing eye level. Locked off.`,
    sfx: `birds in the trees`,
    keep: `Clipboard in hand; the roster shows no readable names.`
  }
};

module.exports = { style, bed, check, palette, world, people, extras, places, props, scenes };
