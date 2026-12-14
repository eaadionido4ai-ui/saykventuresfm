/* SayKventures FM: director's notes for the earthquake storyboard ("After the Big Shake").
   tools/storyboard.js reads this file. The spoken lines are not here: they come from story.js (en and tl),
   so the storyboard always matches the game and the Word script.
   Scene keys: "look" for the Look screen, "<person>.<beat>" for a beat, "<person>.<closing beat>.<version>"
   for a closing version, and "<person>.walk" for a walk-away.
   Fields used in the Flow prompt (write them as what the camera sees, with {he}, {him}, {his} for the person):
     bg (movement in the background), act (what the person does), sfx (extra sounds), mouth (the silent take's last sentence).
   Fields for people only: setting, inner (what the person feels), camera, light, keep (continuity),
     tone (how a speaking take sounds), en and tl (how to say the English and the Taglish line).
   mode: "loop" starts and ends on the scene picture; "once" starts on it and ends on a new held pose. */
'use strict';

/* the prompt's style and sound bed, the continuity example in the checks, the Look clip's name, the placeholder colors */
const style = 'Fictional scene for a training game, with adult actors. Photorealistic, natural and unstaged look, soft even overcast daylight under the court roof, natural colors.';
const bed = 'low crowd murmur and a distant whistle now and then';
const check = "the towel and sling are on Kuya Ben's left arm";
const lookClip = 'quake-look-court';
const palette = { a: '#3B4A3F', b: '#5E6E5A', ink: '#F3F5EE' };

const world = [
  ['The story', `Ten minutes after a magnitude 6.2 earthquake, students and staff wait at the Covered Court, the campus evacuation area. The player is a responder walking through the crowd. The camera is the responder's eyes: people look at the lens when they talk to the player, and the player is never seen.`],
  ['The look', `Photorealistic and grounded, like a documentary shot on a good camera on a tripod. Real faces, a real Philippine state university campus, nothing glossy or staged. No music, no slow motion, no dramatic camera moves. The drama lives in the faces.`],
  ['Time and weather', `9:42 AM on a weekday, ten minutes after 40 seconds of strong shaking. Overcast and humid after an early drizzle. Aftershocks are still possible, no one goes back inside, and phones have no signal.`],
  ['Light', `Soft, even overcast daylight. The roof keeps the court in light shade, while the lawn and sky beyond the open sides are brighter. Natural, slightly cool colors. No sun flares, no golden hour, no colored light.`],
  ['The crowd', `Forty to sixty students and staff sit in small circles on the court floor and along the bleachers. They talk quietly, hold phones up for a signal, share water, fan themselves with folders and glance up at the roof now and then. Marshals in yellow armbands walk slowly along the edges. Nobody runs. Background movement stays small and natural, so a loop repeats without a jump.`],
  ['Sound', `A low murmur of Tagalog and English, a marshal's whistle far off now and then, a two-way radio crackling faintly at the info desk, birds, a light breeze in the trees, the metal roof ticking. No music. Speech only in speaking takes.`],
  ['Camera', `The camera stands where the responder stands: eye level, one or two steps from the person, framed as in each picture. Locked off on a tripod, with no zoom, pan or shake. The game adds its own slow lean-in while a person talks, so the clip itself must not move. Keep the person in the middle third of the frame, because phones crop the sides.`],
  ['Care', `Injuries stay non-graphic: a red stain on a towel, never an open wound in close-up. Phone screens show blurred lists, never readable names. Everyone is fictional.`]
];

const people = {
  ben: {
    name: 'Kuya Ben', role: 'Maintenance technician, late 40s', face: 'p-ben-masking',
    look: `Filipino man in his late forties, medium build, tanned skin, short black hair, a lined, friendly face.`,
    wear: `Orange short-sleeved work shirt, dark grey trousers, black belt, white ID card on a dark lace.`,
    props: `A folded white hand towel pressed to his left forearm, held there by his right hand with his arms folded. At the first aid table: a cream cloth sling on his left arm, and no towel.`,
    voice: `Warm, slightly gravelly baritone. Everyday Manila Taglish with a polite po, and a short laugh when he brushes things off.`,
    key: `He fixes things for other people and is not used to needing help. He hides the pain behind a quick smile and points you to the students. The pain leaks out in small moments: a tighter grip, a held breath, a glance at the towel.`,
    keep: `Towel on the left forearm until first aid, then the sling on the left arm. ID card always visible.`,
    prompt: `A Filipino maintenance technician in his late forties with short black hair and a lined, tanned face, wearing an orange short-sleeved work shirt, dark grey trousers and a white ID card on a dark lace,`,
    arc: `Masking, then pain, then relief.`,
    feel: `The audience goes from liking him to worrying about him, then feels the relief when he finally lets someone help. Each beat strips away a bit more of his act.`
  },
  mateo: {
    name: 'Mateo Cruz', role: '2nd-year student, 19', face: 'p-mateo-panic',
    look: `Slim young Filipino man, about 19, short black hair, light acne on his cheeks.`,
    wear: `Blue short-sleeved polo shirt, dark jeans, black backpack on both shoulders.`,
    props: `His phone, which has no signal. He keeps checking it.`,
    voice: `Young, quick tenor that goes higher and breathier when he panics. Taglish with English words such as contact, signal and Annex Building.`,
    key: `His body is still in alarm: fast, shallow breathing, a hand on his chest, eyes jumping to the roof. Under it all is one fear, his sister in the Annex Building. He calms down with space, slow breathing and a real next step.`,
    keep: `Backpack on in every shot. In panic, his right hand stays pressed to his chest.`,
    prompt: `A slim Filipino university student in his early twenties with short black hair, wearing a blue polo shirt, dark jeans and a black backpack,`,
    arc: `Panic, then calming, then a next step.`,
    feel: `At first the audience should feel the tightness in his chest; later, the slow relief of having a plan. The place changes with him, from the noisy side gate to a quiet corner by the stage.`
  },
  clara: {
    name: 'Prof. Clara', role: 'Senior faculty member, mid 50s', face: 'p-clara-shock',
    look: `Filipina woman in her mid fifties, grey bob with darker roots, round thin-rimmed glasses, a gentle, lined face.`,
    wear: `Beige knit cardigan over a plum dress, dark ID lace with a white ID card, a small wristwatch on her left wrist.`,
    props: `None. Her hands rest flat on her knees.`,
    voice: `Soft, low and measured. Educated Taglish that moves between English and Tagalog. In shock she speaks slowly, as if from far away.`,
    key: `She is frozen, not calm. Part of her is still locking the third-floor lab. As the teacher in charge, she feels shame quickly if anyone rushes her. She comes back slowly when someone sits with her without hurry.`,
    keep: `Glasses on, ID lace visible, seated on the lowest step of the bleachers in every shot.`,
    prompt: `A Filipina professor in her mid fifties with a grey bob, round glasses, a beige cardigan over a plum dress, a dark ID lace and a small wristwatch,`,
    arc: `Shock, then coming back, then a warm handoff.`,
    feel: `The audience should notice how easy she is to miss, and how much patience it takes to bring her back. Rushing her pushes her into shame; silence and time bring her back.`
  },
  aira: {
    name: 'Aira Santos', role: 'Student council officer and marshal, 20', face: 'p-aira-helping',
    look: `Slim young Filipina, about 20, long straight black hair in a low ponytail.`,
    wear: `Teal T-shirt, black pants, a yellow marshal armband on her left upper arm.`,
    props: `Her phone in her back pocket, holding the headcount for her block.`,
    voice: `Clear, friendly and steady, with po for staff. Tired but organized.`,
    key: `She is coping well and helping others: tired and a little shaken, but clear and capable. Her scenes test whether the responder respects that, and still reminds her that helpers need rest.`,
    keep: `Armband always visible. She stays beside Jen at the bench.`,
    prompt: `A Filipina university student volunteer in her early twenties with long black hair in a low ponytail, wearing a teal T-shirt, black pants and a yellow armband on her left arm,`,
    arc: `Steady from start to end.`,
    feel: `Respect. She is coping well, and the right help is a short, warm check-in that also reminds her to rest.`
  }
};

const extras = [
  ['Jen', `Aira's classmate, about 19: teal T-shirt, jeans, long hair. Sits on the bench, calming down, and nods along. Never speaks.`],
  ['First aider', `Young man in his early twenties: grey T-shirt, white armband, jeans. Works at the first aid table, and helps Kuya Ben in his walk-away.`],
  ['Guidance counselor', `Calm Filipina in her forties: light blue blouse, ID lace. Appears only in Prof. Clara's walk-away, sitting down beside her.`],
  ['The crowd', `Students in casual clothes and a few uniforms, IDs on laces, backpacks. A few marshals in yellow armbands.`]
];

const places = {
  court: { name: 'The Covered Court', pic: 'look-court',
    desc: `An open-sided covered basketball court: dark corrugated metal roof on steel trusses and slim grey columns, tall steel-bar fences and gates along the sides, a pale grey-green concrete floor with faded white and yellow lines. A raised cream concrete stage closes the far end, with a folding table on it. Grey concrete bleachers run along the right side. Outside: wet lawn, trees and long one-storey white classroom buildings.`,
    light: `Even shade under the roof; the lawn and sky beyond the open sides are brighter.` },
  gate: { name: 'Main gate', pic: 'ben-gate-calm',
    desc: `Front left of the court, where Kuya Ben stands just inside the tall steel-bar gate. Lawn, trees and a long white classroom building show through the bars; the court and the stage stretch away behind him.`,
    prompt: `stands just inside the tall steel-bar main gate of an open-sided covered basketball court on a Philippine university campus. Behind {him}, the pale concrete court with faded lines stretches to a cream concrete stage, and small groups of adult students and staff sit on the floor.`,
    light: `Even shade from the roof edge falls on his face; the lawn and sky through the bars are brighter.` },
  exit: { name: 'Side gate', pic: 'mateo-exit-panic',
    desc: `The open steel side gate where Mateo stands at first. Behind him: circles of students on the floor and three students standing with their phones held up for a signal.`,
    prompt: `stands at the open steel side gate of an open-sided covered basketball court on a Philippine university campus. Behind {him}, young adults sit in small groups on the court floor, and three of them stand holding their phones up, looking for a signal.`,
    light: `Flat, soft light on his face; the bright lawn shows beyond the gate on the left.` },
  chair: { name: 'Quiet corner by the stage', pic: 'mateo-chair-calming',
    desc: `A white plastic chair against the side wall of the concrete stage, a few steps from the crowd. A few students sit on the bleachers in the distance, with a tree and a classroom building beyond.`,
    prompt: `sits on a white plastic chair against the side wall of the concrete stage of a covered basketball court, a few steps away from the crowd. Behind {him}, a few young adults sit on grey concrete bleachers, with a tree and a one-storey campus building beyond.`,
    light: `Softer than the court: the stage wall shades him, and the open side behind him is bright.` },
  bleachers: { name: 'Far end of the bleachers', pic: 'clara-shock',
    desc: `The lowest step at the far end of the grey concrete bleachers, with the fence and trees behind. The court floor, with its circles of students, stretches away toward the stage.`,
    prompt: `sits alone on the lowest step at the far end of the grey concrete bleachers of a covered basketball court. Behind {her}, small groups of young adults sit on the court floor, and a cream concrete stage stands at the far end.`,
    light: `Even, slightly cool shade; daylight from the open side falls softly on her face and glasses.` },
  bench: { name: 'Wooden bench by the fence', pic: 'aira-bench',
    desc: `A wooden bench along the steel fence near the main gate, with backpacks underneath. Kuya Ben's orange shirt shows at the left edge of the frame.`,
    prompt: `bends toward a friend in her early twenties seated on a wooden bench along the steel fence of a covered basketball court. A man in an orange shirt stands still at the left edge of the frame, and small groups of young adults sit on the court floor behind them.`,
    light: `Soft daylight from the fence side; the court behind them is in even shade.` },
  aid: { name: 'First aid table', pic: 'ben-firstaid',
    desc: `A white folding table near the stage, used as the first aid station, with a white cooler box, gauze, tape and bottled water. White plastic chairs beside it.`,
    prompt: `sits on a white plastic chair beside a white folding table with boxes of supplies and bottled water near the stage of a covered basketball court. Behind {him}, a volunteer in his twenties in a grey T-shirt and white armband sorts supplies beside a white cooler box.`,
    light: `Soft shade by the stage, with daylight from the open side on the left.` }
};

const props = `Folded white hand towel with a small red stain; cream cloth sling; white ID cards on dark laces; phones held up for a signal; yellow marshal armbands; whistles (heard more than seen); a two-way radio at the info desk (heard); white plastic chairs; a white folding table with a white cooler box, gauze, tape and bottled water; backpacks; folders used as fans.`;

const scenes = {
  look: {
    mode: 'loop', at: 'court', pic: 'look-court',
    setting: `The whole Covered Court, seen from just inside the main gate ten minutes after the shaking. Kuya Ben stands at the far left by the gate, holding his arm. Aira bends over Jen at the wooden bench. Mateo paces in the middle with a hand on his chest. Prof. Clara sits alone at the far end of the bleachers on the right. Small circles of students sit on the floor between them.`,
    body: `Wide shot of an open-sided covered basketball court on a Philippine university campus, used as the assembly area during a campus evacuation, seen from just inside the main gate. Adult students and staff sit calmly in small groups on the pale concrete floor and along grey concrete bleachers, under a dark metal roof on steel trusses, with a cream concrete stage at the far end.`,
    bg: `Students in the circles talk quietly and shift where they sit; a girl fans herself with a folder; a few glance up at the roof trusses. Outside, the trees move in a light breeze.`,
    inner: `The uneasy quiet after a big quake. Nobody is screaming, but everyone is waiting. The four people are in plain sight but not singled out: spotting them is the player's job, so the clip must not point anyone out.`,
    act: `A man in an orange shirt by the gate on the left tightens his grip on his arm. A student marshal in teal pats a classmate's shoulder on a wooden bench. A student in a blue polo paces two steps and back with his hand on his chest. A professor in a beige cardigan sits very still at the far end of the bleachers.`,
    camera: `Wide, locked off at standing eye level from just inside the main gate. The picture is 4:3 and Flow makes 16:9, which trims the roof and the floor; use look-court-16x9.jpg from the frames pack so you control the trim.`,
    sfx: `the metal roof ticking in the breeze`,
    mouth: `No one speaks to the camera; voices stay a low, unclear murmur.`,
    keep: `Everyone stands where they stand in their own scenes: Kuya Ben at the gate, Aira at the bench, Mateo in the middle, Prof. Clara at the far end of the bleachers.`
  },

  /* Kuya Ben */
  'ben.b1': {
    mode: 'loop', at: 'gate', paren: 'brushing it off',
    setting: `Kuya Ben stands just inside the tall steel-bar main gate, the court behind him. Through the bars on the left: wet lawn, trees and a long white classroom building. Behind him, circles of students sit on the court floor, and the cream stage closes the far end.`,
    bg: `Two students walk slowly behind {him} from left to right toward the stage. In the circles, students talk quietly and pass a water bottle. Leaves stir outside the gate.`,
    inner: `He is hurt and a little scared, but he is the one who fixes things for everyone else. Asking for help feels like being a burden, so he plays it down. The audience should like him at once, and worry about him a second later.`,
    act: `{He} holds a polite, practiced smile, arms crossed over a folded white towel pressed to {his} left forearm, and looks straight into the lens. {He} gives a small nod, as if to say it is nothing. Every few seconds the smile slips: {his} jaw tightens, {his} right hand presses the towel harder and {he} shifts {his} weight. Then the smile comes back.`,
    camera: `Medium shot from the responder's eye level, framed as in the picture. He looks straight into the lens. Locked off.`,
    sfx: `the steel gate creaking once in the breeze`,
    tone: `brightly and a little too quickly, brushing it off with a short laugh`,
    en: `Bright and quick, a little too cheerful. A short laugh on "Oh". He waves off "just a scratch" and points you to the students.`,
    tl: `Light and quick, smiling. A short laugh on "Ay". Lean on "lang" in "okay lang" and "gasgas lang" to make it sound small. The last sentence comes faster, as if he wants you to go.`,
    keep: `Towel on his left forearm, held by his right hand. ID card visible. Only a small red stain on the towel.`
  },
  'ben.b2': {
    mode: 'loop', at: 'gate',
    setting: `The same spot by the main gate, a moment later. He has just lifted the towel and seen the cut.`,
    bg: `A marshal in a yellow armband walks along the outside of the fence, glancing in. A girl in one of the circles looks over at {him} for a moment, then turns back to her friends.`,
    inner: `The act has dropped. He saw the blood, and the dizziness is real. He is embarrassed and a little frightened, and still trying to be polite.`,
    act: `{He} lifts the edge of the towel a little, glances at {his} forearm and winces. {He} presses the towel back down hard, closes {his} eyes for a second and breathes out slowly through {his} nose. {He} leans very slightly toward the steel bars, as if light-headed, then straightens up.`,
    camera: `Same framing as the last scene, so the two feel like one moment. His eyes go from the lens to his arm and back.`,
    sfx: `a slow breath out through the nose`,
    tone: `quietly and slowly, a little embarrassed, as if admitting it for the first time`,
    en: `Quieter and slower. A thoughtful "Hmm" as he checks the towel. "I'm a bit dizzy, actually" sounds like a confession. The last sentence trails off.`,
    tl: `Soft and slow. "Hmm" while he checks the towel. "Medyo nahihilo nga ako" sounds like he is admitting it for the first time. Say "baka" as baká (maybe), not báka (cow). Let "sandali" trail off.`,
    keep: `Towel still on the left forearm. Paler than before, with a little sweat on his forehead.`
  },
  'ben.b_worse': {
    mode: 'loop', at: 'gate',
    setting: `The same spot by the main gate. Time has passed, and help has not come.`,
    bg: `The crowd stays calm in their circles, which makes {him} look more alone. A student nearby half stands, looks over, unsure whether to come closer, and sits back down.`,
    inner: `Fear is taking over. His body is giving up before his pride does. The audience should feel the clock ticking.`,
    act: `{He} looks down at the towel on {his} forearm with a worried frown. {He} sways slightly, rests {his} shoulder against the steel bars to steady {himself} and blinks slowly, as if the ground is tilting. {He} takes one shaky breath and steadies again.`,
    camera: `Same framing. His eyes drift down and away from the lens, and it takes effort for him to look back up.`,
    sfx: `the crowd sounding slightly muffled, as if heard through dizziness`,
    tone: `weakly and breathlessly, with long pauses, the voice fading at the end`,
    en: `Weak and breathy, with long pauses at the dots. The voice drops away at the end.`,
    tl: `Weak and out of breath. Pause at each "...". "Talaga" carries the only weight; the rest fades.`,
    keep: `Pale and sweaty. The stain on the towel is bigger, but the wound is never shown.`
  },
  'ben.b_end.1': {
    mode: 'loop', at: 'aid',
    setting: `Kuya Ben sits on a white plastic chair beside the first aid table near the stage. His cut is bandaged and his left arm rests in a cream cloth sling.`,
    bg: `Behind {him}, a young first aider in a grey T-shirt and white armband sorts gauze and tape at the folding table, beside a white cooler box. Farther back, students sit in the shade near the stage, and one walks past with a water bottle.`,
    inner: `Relief, a little embarrassment and real gratitude. He let someone help him, and it was okay.`,
    act: `{He} wears a tired, warm smile and looks into the lens. {He} breathes out slowly, settles the sling with {his} right hand and gives a small, grateful nod. {His} shoulders relax.`,
    camera: `Medium shot at seated eye level, framed as in the picture. Locked off.`,
    sfx: `tape tearing softly at the table behind {him}`,
    tone: `warmly and a little sheepishly, with a small laugh at himself`,
    en: `Warm and a little sheepish. "Thank you, ha" is soft and sincere. A small laugh on "I thought I could handle it".`,
    tl: `Warm and a little shy. "Salamat, ha" is soft and sincere. "Akala ko kaya ko pa" comes with a small laugh at himself. "Sige" is steady, like a decision.`,
    keep: `Sling on the left arm, no towel. Same orange shirt and ID card.`
  },
  'ben.b_end.2': {
    mode: 'once', at: 'aid',
    setting: `The same chair at the first aid table, arm in the sling. He has been treated, but the way he was handled stays with him.`,
    bg: `The first aider keeps working at the table behind {him}. Students in the distance sit and talk.`,
    inner: `Safe, but he feels brushed aside. Polite and closed off.`,
    act: `{His} small smile fades. {He} looks away from the lens toward the first aid table, gives a short, polite nod without a smile and keeps {his} eyes down, holding still.`,
    camera: `Same framing as version 1. He avoids the lens.`,
    sfx: `tape tearing softly at the table behind {him}`,
    tone: `flatly and briefly, polite but closed`,
    en: `Flat and short. Polite, but the "Thanks" closes the door.`,
    tl: `Short and flat. "Salamat" is polite, but it ends the talk.`,
    keep: `Sling on the left arm, no towel.`
  },
  'ben.walk': {
    mode: 'once', at: 'gate',
    setting: `By the main gate. In this version of the story, help came too late.`,
    bg: `Students nearby turn their heads, and one stands up.`,
    inner: `This is the cost of waiting. The audience should feel a jolt, not horror.`,
    act: `{His} knees buckle and {he} slides slowly down against the steel gate, still pressing the towel to {his} arm. A young first aider in a grey T-shirt and white armband hurries in from the right, kneels beside {him}, presses on the towel and helps {him} sit on the ground.`,
    camera: `Locked off; the action stays in the middle of the frame. No slow motion and no dramatic angle.`,
    sfx: `a sharp gasp nearby and the gate rattling once`,
    mouth: `Nobody speaks.`,
    keep: `Non-graphic: no wound shown. The first aider is the same young man as at the first aid table.`
  },

  /* Mateo */
  'mateo.m1': {
    mode: 'loop', at: 'exit',
    setting: `Mateo stands at the open steel side gate. Behind him, students sit in circles on the court floor, and three students stand with their phones held up, looking for a signal. The stage and the bleachers are in the background.`,
    bg: `The three standing students turn slowly, holding their phones up; one shakes hers and frowns. Somewhere outside the frame a whistle blows twice, and a few heads turn toward it.`,
    inner: `Panic. His body believes the danger is still happening: the roof above him feels like a threat, and his sister is out of reach. He is not being dramatic; he is terrified.`,
    act: `{His} right hand is pressed flat on {his} chest. {He} breathes fast and shallow, {his} shoulders rising and falling quickly. {His} wide eyes dart up to the roof trusses, then back to the lens. {He} swallows hard and stays where {he} is.`,
    camera: `Medium shot at eye level, locked off. He looks into the lens between glances at the roof.`,
    sfx: `fast breathing and a whistle blowing twice`,
    mouth: `{His} lips stay slightly parted from fast breathing, but {he} does not speak.`,
    tone: `fast, breathless and shaky, close to tears`,
    en: `Fast and breathless, high in the chest. The words tumble; "this roof falls" cracks. "My sister" is the heart of the line.`,
    tl: `Fast and out of breath. A break after "Hindi ako makahinga...". The voice rises on "bubong" and cracks on "kapatid ko". Keep "ma-contact" and "Annex Building" in English, the way students say them.`,
    keep: `Backpack on both shoulders, right hand on his chest.`
  },
  'mateo.m_esc': {
    mode: 'once', at: 'exit',
    setting: `The same side gate. What the responder said first made it worse.`,
    bg: `The students with phones notice, glance over and look away. A whistle blows again, closer this time.`,
    inner: `He feels dismissed and less safe. Trust is cracking, and he wants to get away from the noise and from you.`,
    act: `{He} takes one step back from the lens, shaking {his} head, and {his} breathing gets even faster. {He} looks down at {his} trembling hands and rubs {his} fingers together, then presses {his} palms over {his} ears for a moment as a whistle blows.`,
    camera: `Same framing as the last scene. He backs away but stays inside the frame.`,
    sfx: `a whistle blowing closer than before`,
    mouth: `{His} lips stay slightly parted from fast breathing, but {he} does not speak.`,
    tone: `sharp and hurt, frightened and frustrated`,
    en: `Frightened anger. "You don't even know" is sharp and hurt. "My hands are tingling" is fast and scared. "All these whistles" rises in frustration.`,
    tl: `Angry and scared. "Hindi mo naman alam" is sharp, and the "eh" at the end bites. "Namamanhid na kamay ko" is fast and scared. "Ang ingay-ingay" rises.`,
    keep: `Backpack on. He ends a step farther from the lens than he started.`
  },
  'mateo.m_mid': {
    mode: 'loop', at: 'chair',
    setting: `Mateo sits on a white plastic chair against the side wall of the stage, a few steps from the crowd. Behind him: a few students on the bleachers, a tree and a classroom building beyond. It is noticeably quieter here.`,
    bg: `Far behind {him}, two students on the bleachers talk quietly and one stretches. A breeze moves the tree outside.`,
    inner: `The panic is easing. He can think again, and the next fear arrives: how to find his sister. He is grateful and still worried.`,
    act: `{He} breathes slower and deeper, and {his} shoulders drop. {He} glances down at {his} hands, then back up at the person just to the right of the lens, serious and listening, and gives one small nod.`,
    camera: `Medium shot at seated eye level, as if you sat down near him. Locked off. He looks just to the right of the lens.`,
    sfx: `the crowd quieter and farther away`,
    tone: `slower and still shaky, but steadier, urgent at the end`,
    en: `Slower, still shaky but steadier. "Okay... okay" is him talking himself down. "Thanks for staying" is sincere. The question at the end is urgent but controlled.`,
    tl: `Slower, still a little shaky. "Sige..." is a breath out. "Salamat sa paghintay" is sincere. The question is urgent but controlled; lean on "kapatid ko".`,
    keep: `Backpack still on. The same chair by the stage wall in every later scene.`
  },
  'mateo.m_end.1': {
    mode: 'loop', at: 'chair',
    setting: `The quiet corner by the stage. He is ready to walk to the Info and Headcount Desk.`,
    bg: `Students on the bleachers behind {him} sit quietly. A marshal walks past far in the background.`,
    inner: `Hope. He has a plan he can act on, and he is not alone in it.`,
    act: `{He} takes one steady breath and gives a small, relieved smile toward the person just to the right of the lens. {He} nods slightly and rests {his} hands on {his} knees, as if getting ready to stand.`,
    camera: `Same framing as the last scene. Locked off.`,
    sfx: `a light breeze`,
    tone: `lighter, with a small relieved smile in the voice`,
    en: `Lighter, with a smile you can hear. "That helps a lot" is honest relief. "I'm ready" is steady.`,
    tl: `Lighter. "Malaking tulong po 'yon" with real relief. "Kaya ko nang maglakad" is steady and a little brave.`,
    keep: `Backpack on.`
  },
  'mateo.m_end.2': {
    mode: 'once', at: 'chair',
    setting: `The quiet corner by the stage. He agrees to wait, but he is not settled.`,
    bg: `Students on the bleachers behind {him} sit quietly. A marshal walks past far in the background.`,
    inner: `He accepts waiting, but he feels alone with the worry.`,
    act: `{He} nods, but {his} eyes drop. {He} pulls {his} phone from {his} pocket and stares at the screen, {his} thumb hovering, one knee bouncing nervously.`,
    camera: `Same framing. He stops looking toward you.`,
    sfx: `a distant murmur`,
    tone: `small and flat, cracking a little at the end`,
    en: `Small and flat. "I'll wait, I guess" sounds resigned. "I just want to know she's safe" cracks a little.`,
    tl: `Small and flat. "Maghihintay na lang ako" is resigned; "ligtas siya" cracks a little.`,
    keep: `The phone screen shows no readable text.`
  },
  'mateo.walk': {
    mode: 'once', at: 'exit',
    setting: `At the side gate. He has had enough.`,
    bg: `The students with phones stop and watch {him} go.`,
    inner: `He felt unsafe with the responder and left. The audience should feel the missed chance.`,
    act: `{He} shakes {his} head and backs away from the lens, then turns and hurries out through the open side gate on the left, out of the frame. The camera holds on the empty gate for the last second.`,
    camera: `Locked off. Let him leave the frame, and hold on the empty gate for the last second.`,
    sfx: `quick footsteps on concrete`,
    mouth: `Nobody speaks.`,
    keep: `Same clothes and backpack.`
  },

  /* Prof. Clara */
  'clara.c1': {
    mode: 'loop', at: 'bleachers',
    setting: `Prof. Clara sits alone on the lowest step at the far end of the grey concrete bleachers. Behind her are the fence and trees; to one side, the court floor stretches away with its circles of students, and the stage is far off.`,
    bg: `In the circles, students talk and shift; one group laughs nervously, then goes quiet. A student with a clipboard walks along a court line, glances at {her} and keeps walking.`,
    inner: `Shock. Part of her is still in the third-floor lab, locking the door. She is not calm; she is frozen. The audience should feel how easy she is to miss.`,
    act: `{Her} hands lie flat on {her} knees. {She} stares at the floor with an unfocused, blank gaze. Only {her} slow, shallow breathing and a rare slow blink show {she} is present. Once, {her} fingers tighten on {her} knee and relax again.`,
    camera: `Medium shot framed as in the picture, as if you stopped a respectful step away. Locked off. She does not look at the lens.`,
    sfx: `the crowd sounding far away`,
    tone: `slowly and softly, far away and confused`,
    en: `Slow, soft and far away, as if half awake. A long pause after "...Oh". The question about the bell is real confusion.`,
    tl: `Slow, soft, far away. A long pause after "Ay". "Tumutunog pa ba ang bell?" is a real, confused question. "Nagla-lock ng pinto" fades out.`,
    keep: `Glasses on, ID lace visible, watch on her left wrist, hands on her knees.`
  },
  'clara.c_esc': {
    mode: 'loop', at: 'bleachers',
    setting: `The same step on the bleachers. Being rushed pushed her further in.`,
    bg: `Behind {her}, the circles carry on as normal, which makes {her} look more alone. A whistle blows far off.`,
    inner: `Shame. Being rushed made her feel she failed as the teacher in charge. She is close to tears and holding herself together.`,
    act: `{Her} arms are folded tight across {her} chest and {her} face is turned slightly away from the lens, {her} eyes glistening. {She} swallows, presses {her} lips together and tightens {her} arms. {Her} hands tremble a little. {She} does not cry openly.`,
    camera: `Same framing. She avoids the lens.`,
    sfx: `a whistle far off`,
    tone: `fragile, almost a whisper, the voice shaking on the last words`,
    en: `Fragile and apologetic. "I'm sorry..." is almost a whisper. "Keep my hands steady" breaks a little.`,
    tl: `Breaking and ashamed. "Pasensya na..." is almost a whisper. Lean on "guro ako". Let "panginginig ng kamay ko" shake.`,
    keep: `Arms folded, glasses on.`
  },
  'clara.c_mid': {
    mode: 'loop', at: 'bleachers',
    setting: `The same step on the bleachers. The responder has sat with her quietly for a while.`,
    bg: `The circles behind {her} are calm; one student hands another a bottle of water.`,
    inner: `She is coming back to the present: grateful, tired and honest about needing help. Her dignity is intact.`,
    act: `{She} blinks slowly and turns {her} face toward the person just off camera, breathing slowly. {Her} face softens and {she} gives a tiny nod. {Her} hands rest open on {her} knees.`,
    camera: `Same framing. She looks just off the lens, toward where the responder sits.`,
    sfx: `birds outside`,
    tone: `steadier, soft and clear`,
    en: `Steadier, soft and clear. "Thank you for not rushing me" is warm. "Foggy and heavy" is slow. The request for help is calm and sure.`,
    tl: `Steadier and gentle. "Salamat at hindi niyo ako minadali" is warm. "Lutang" and "mabigat" are slow. The last sentence is calm and sure.`,
    keep: `Glasses on, hands on her knees.`
  },
  'clara.c_end.1': {
    mode: 'loop', at: 'bleachers',
    setting: `The same step on the bleachers, just before you walk with her to the guidance counselor.`,
    bg: `The court behind {her} is calm. A marshal walks slowly along the far side.`,
    inner: `Relief and gratitude. The world has stopped spinning.`,
    act: `{She} sits up a little straighter and gives a small, tired, grateful smile toward the lens. {Her} shoulders relax; {she} breathes calmly and nods once.`,
    camera: `Same framing. She meets the lens.`,
    sfx: `birds outside`,
    tone: `warmly and sincerely, tired but at peace`,
    en: `Warm, tired and sincere. A small breath before "made the world stop spinning".`,
    tl: `Warm and heartfelt. "Maraming salamat" is unhurried. "Kalmadong kasama" comes with a small smile.`,
    keep: `Glasses on, ID lace visible.`
  },
  'clara.c_end.2': {
    mode: 'loop', at: 'bleachers',
    setting: `The same step on the bleachers. She agrees to see the counselor, but she is still far away.`,
    bg: `The court behind {her} carries on quietly.`,
    inner: `Calmer, but not back yet. Polite and distant.`,
    act: `{She} nods slowly, {her} eyes drifting past the lens toward the court. {She} stays still and calm, still a little far away.`,
    camera: `Same framing.`,
    sfx: `a soft murmur`,
    tone: `quietly and politely, a little distant`,
    en: `Quiet and polite, a little distant.`,
    tl: `Quiet and polite, her eyes still far away.`,
    keep: `Glasses on.`
  },
  'clara.walk': {
    mode: 'once', at: 'bleachers',
    setting: `The same step on the bleachers. She has closed off.`,
    bg: `The circles behind {her} carry on.`,
    inner: `The responder pushed too hard, and trained help takes over. The audience should feel the door close.`,
    act: `{She} turns {her} face further away and stops responding, staring at the fence. After a moment, a calm Filipina guidance counselor in her forties, in a light blue blouse with an ID lace, walks in from the right and sits down beside {her} at a respectful distance, hands in her lap, saying nothing.`,
    camera: `Locked off. Leave room in the frame for the counselor to sit down.`,
    sfx: `soft footsteps`,
    mouth: `Nobody speaks.`,
    keep: `Glasses on, arms folded.`
  },

  /* Aira */
  'aira.a1': {
    mode: 'loop', at: 'bench',
    setting: `Aira bends toward her classmate Jen, who sits on the wooden bench by the fence near the main gate. Another student sits farther along the bench. Kuya Ben's orange shirt shows at the left edge of the frame.`,
    bg: `Behind them, circles of students sit on the court floor and talk quietly. A marshal at the far end raises a hand, counting heads. Leaves move outside the fence.`,
    inner: `Tired and a little shaken, but clear and in control. She is looking after her block and wants real news.`,
    act: `{She} keeps a calm hand on {her} classmate's shoulder and listens, nodding gently, while the classmate nods back. {She} glances up at the person just off camera with a polite, tired smile, then turns back to {her} classmate.`,
    camera: `Medium-wide shot framed as in the picture. Locked off.`,
    sfx: `a quiet murmur`,
    tone: `clearly and kindly, a little tired`,
    en: `Clear, friendly and a little tired. The all-clear question is practical, not scared.`,
    tl: `Clear and polite, a little tired. "Natakot si Jen" is gentle. The all-clear question is practical.`,
    keep: `Yellow armband on her left arm. Kuya Ben stays still at the left edge.`
  },
  'aira.a_push': {
    mode: 'loop', at: 'bench',
    setting: `The same bench. The responder has just treated her like a patient.`,
    bg: `The circles behind them stay quiet; the student farther along the bench looks up, curious.`,
    inner: `Confused and a little uncomfortable at being treated as a patient. She knows the rules and stands by them, politely.`,
    act: `{She} pauses with {her} hand still on {her} classmate's shoulder and looks unsure. {She} glances at {her} classmate, then at the person just off camera with a polite, uncertain half smile, gives a small shake of the head and turns back.`,
    camera: `Same framing.`,
    sfx: `a quiet murmur`,
    tone: `politely but firmly, a little unsure`,
    en: `Polite but firm. A hesitant "Uh...". "We were told to stay here" is matter-of-fact.`,
    tl: `Polite but firm. A soft "Ah...". "Ang bilin po sa amin" is matter-of-fact; "Si Jen po" is gentle.`,
    keep: `Armband visible.`
  },
  'aira.a2': {
    mode: 'once', at: 'bench',
    setting: `The same bench. She is ready to report.`,
    bg: `{Her} classmate sits up straighter on the bench. The circles behind them carry on quietly.`,
    inner: `Capable, and quietly proud of her work. Ready to help more.`,
    act: `{She} straightens up, takes {her} phone from {her} back pocket and holds it out toward the lens, the screen showing a short, blurred list. {She} gives a small, confident nod.`,
    camera: `Same framing. The phone comes toward the lens but the list stays blurred: it reads as a list, never as names.`,
    sfx: `a quiet murmur`,
    tone: `steadily and in a businesslike way, warm at the end`,
    en: `Steady and businesslike, then warm on "just tell me".`,
    tl: `Calm and organized; "sabihin niyo lang" is warm and sincere.`,
    keep: `The phone shows a blurred list with no readable names.`
  },
  'aira.a_end.1': {
    mode: 'loop', at: 'bench',
    setting: `The same bench, at the end of the check-in.`,
    bg: `The circles behind them are calm. A marshal walks along the far side.`,
    inner: `Warm and grateful: seen, supported and ready to keep her block together.`,
    act: `{She} looks up at the person just off camera with a warm smile and nods, then turns back to {her} classmate and pats {her} shoulder.`,
    camera: `Same framing.`,
    sfx: `a quiet murmur`,
    tone: `warmly and gratefully`,
    en: `Warm and grateful. "Together" carries the line.`,
    tl: `Warm and grateful. Lean on "sabay-sabay".`,
    keep: `Armband visible.`
  },
  'aira.a_end.2': {
    mode: 'loop', at: 'bench',
    setting: `The same bench, at the end of the check-in.`,
    bg: `The circles behind them are calm.`,
    inner: `Polite and a little closed. She will be fine, but the check-in did not help much.`,
    act: `{She} gives the person just off camera a polite nod without much warmth and turns back to {her} classmate.`,
    camera: `Same framing.`,
    sfx: `a quiet murmur`,
    tone: `politely and briefly`,
    en: `Polite and short.`,
    tl: `Polite and short.`,
    keep: `Armband visible.`
  }
};

/* Flow-safe wording. Flow checks every prompt (and the first frame) with an automatic safety filter, so the prompt
   says each moment in calm, non-graphic words: no blood, wounds, fainting or collapse, and every person reads as an
   adult. The director's notes above keep the full story. A field here replaces the same field in the prompt only.
   say: a Flow-safe wording of the spoken line for the speaking take (the game keeps its own line until EA approves). */
const flow = {
  look: {
    bg: `People in the groups talk quietly and shift where they sit; a young woman fans herself with a folder; a few glance up at the roof trusses. Outside, the trees move in a light breeze.`,
    act: `A man in an orange shirt by the gate on the left holds a folded white towel on his forearm. A young woman in a teal shirt with a yellow armband pats a friend's shoulder on a wooden bench. A young man in a blue polo paces two steps and back with a hand on his chest. A woman in a beige cardigan sits very still at the far end of the bleachers.`
  },
  'ben.b1': {
    bg: `Two people walk slowly behind {him} from left to right toward the stage. In the groups, people talk quietly and pass a water bottle. Leaves stir outside the gate.`,
    act: `{He} holds a polite, practiced smile, arms crossed over a folded white towel held on {his} left forearm, and looks straight into the lens. {He} gives a small nod, as if to say it is nothing. Every few seconds the smile slips: {his} jaw tightens and {he} shifts {his} weight. Then the smile comes back.`
  },
  'ben.b2': {
    bg: `A marshal in a yellow armband walks along the outside of the fence, glancing in. A young woman in one of the groups looks over at {him} for a moment, then turns back to her friends.`,
    act: `{He} lifts the edge of the towel a little, glances down at {his} forearm with a worried frown and lowers the towel again. {He} closes {his} eyes for a second and breathes out slowly through {his} nose, then rests one hand on the steel bars and straightens up, looking tired.`,
    say: `Hmm... hindi pa pala humihinto. Medyo nahihilo nga ako. Baka kailangan ko lang umupo sandali.`
  },
  'ben.b_worse': {
    bg: `The crowd stays calm in their groups, which makes {him} look more alone. A young man nearby half stands, looks over, unsure whether to come closer, and sits back down.`,
    act: `{He} looks down at the towel on {his} forearm with a worried frown. {He} leans one shoulder against the steel bars of the gate and blinks slowly, looking pale and very tired. {He} takes one slow breath and looks back up at the lens.`,
    sfx: `the crowd murmur sounding a little softer`,
    tone: `slowly and quietly, sounding very tired, with long pauses`
  },
  'ben.b_end.1': {
    bg: `Behind {him}, a volunteer in a grey T-shirt and white armband sorts supplies at the folding table, beside a white cooler box. Farther back, people sit in the shade near the stage, and one walks past with a water bottle.`,
    act: `{He} wears a tired, warm smile and looks into the lens. {He} breathes out slowly, settles the cream cloth arm sling with {his} right hand and gives a small, grateful nod. {His} shoulders relax.`,
    sfx: `soft rustling of supplies at the table behind {him}`
  },
  'ben.b_end.2': {
    bg: `The volunteer keeps working at the table behind {him}. People in the distance sit and talk.`,
    act: `{His} small smile fades. {He} looks away from the lens toward the table, gives a short, polite nod without a smile and keeps {his} eyes down, holding still.`,
    sfx: `soft rustling of supplies at the table behind {him}`
  },
  'ben.walk': {
    bg: `People nearby turn their heads, and one young man stands up.`,
    act: `{He} slowly lowers {himself} to sit on the ground with {his} back against the steel gate, still holding the towel on {his} forearm, looking exhausted. A volunteer in his twenties in a grey T-shirt and white armband walks in quickly from the right, crouches beside {him} and puts a steadying hand on {his} shoulder, speaking calmly.`,
    sfx: `quick footsteps on concrete`
  },
  'mateo.m1': {
    bg: `The three people standing turn slowly, holding their phones up; one shakes hers and frowns. Somewhere outside the frame a whistle blows twice, and a few heads turn toward it.`,
    act: `{He} keeps {his} right hand flat on {his} chest and breathes quickly, {his} shoulders rising and falling. {He} looks anxious and glances up at the roof trusses, then back at the lens. {He} swallows and stays where {he} is.`,
    sfx: `quick breathing and a whistle blowing twice`,
    mouth: `{His} lips stay slightly parted from quick breathing, but {he} does not speak.`,
    tone: `quickly and nervously, a little out of breath`,
    say: `Ang bilis ng hinga ko... ang sikip ng dibdib ko! Paano kung lumindol ulit? Hindi ko ma-contact ang kapatid ko sa Annex Building!`
  },
  'mateo.m_esc': {
    bg: `The people with phones notice, glance over and look away. A whistle blows again, closer this time.`,
    act: `{He} takes one step back from the lens, shaking {his} head, and breathes even faster. {He} looks down at {his} hands and rubs {his} fingers together, then covers {his} ears with {his} palms for a moment as a whistle blows.`,
    mouth: `{His} lips stay slightly parted from quick breathing, but {he} does not speak.`,
    tone: `upset and frustrated, a little scared`
  },
  'mateo.m_mid': {
    bg: `Far behind {him}, two people on the bleachers talk quietly and one stretches. A breeze moves the tree outside.`,
    tone: `slower and steadier, still a little nervous, urgent at the end`
  },
  'mateo.m_end.1': {
    bg: `People on the bleachers behind {him} sit quietly. A marshal walks past far in the background.`
  },
  'mateo.m_end.2': {
    bg: `People on the bleachers behind {him} sit quietly. A marshal walks past far in the background.`
  },
  'mateo.walk': {
    bg: `The people with phones stop and watch {him} go.`
  },
  'clara.c1': {
    bg: `In the groups, people talk and shift; one group laughs nervously, then goes quiet. A young man with a clipboard walks along a court line, glances at {her} and keeps walking.`,
    act: `{Her} hands lie flat on {her} knees. {She} stares at the floor with a distant, unfocused gaze. Only {her} slow breathing and a rare slow blink show {she} is present. Once, {her} fingers tighten on {her} knee and relax again.`
  },
  'clara.c_esc': {
    bg: `Behind {her}, the groups carry on as normal, which makes {her} look more alone. A whistle blows far off.`,
    act: `{Her} arms are folded tight across {her} chest and {her} face is turned slightly away from the lens, {her} eyes glistening. {She} swallows, presses {her} lips together and tightens {her} arms. {Her} hands are a little unsteady. {She} does not cry.`,
    tone: `softly, almost a whisper, the voice a little unsteady at the end`
  },
  'clara.c_mid': {
    bg: `The groups behind {her} are calm; one person hands another a bottle of water.`
  },
  'clara.walk': {
    bg: `The groups behind {her} carry on.`
  },
  'aira.a1': {
    bg: `Behind them, small groups of young adults sit on the court floor and talk quietly. A marshal at the far end raises a hand, counting heads. Leaves move outside the fence.`,
    act: `{She} keeps a calm hand on {her} friend's shoulder and listens, nodding gently, while the friend nods back. {She} glances up at the person just off camera with a polite, tired smile, then turns back to {her} friend.`
  },
  'aira.a_push': {
    bg: `The groups behind them stay quiet; the person farther along the bench looks up, curious.`,
    act: `{She} pauses with {her} hand still on {her} friend's shoulder and looks unsure. {She} glances at {her} friend, then at the person just off camera with a polite, uncertain half smile, gives a small shake of the head and turns back.`
  },
  'aira.a2': {
    bg: `{Her} friend sits up straighter on the bench. The groups behind them carry on quietly.`
  },
  'aira.a_end.1': {
    bg: `The groups behind them are calm. A marshal walks along the far side.`,
    act: `{She} looks up at the person just off camera with a warm smile and nods, then turns back to {her} friend and pats {her} friend's shoulder.`
  },
  'aira.a_end.2': {
    bg: `The groups behind them are calm.`,
    act: `{She} gives the person just off camera a polite nod without much warmth and turns back to {her} friend.`
  }
};

const flowTip = "For Kuya Ben's scenes, the red mark on the towel in the first-frame picture can trip the check too. If a short prompt still fails, ask me for a frame with a plain towel.";

module.exports = { style, bed, check, lookClip, palette, world, people, extras, places, props, scenes, flow, flowTip };
