/* SayKventures FM: director's notes for the typhoon storyboard ("Super Typhoon & Flash Flood").
   Same shape as tools/director-quake.js (see the notes there). The pictures for this scenario are still to come,
   so these notes also describe the look the pictures should have.
   People with no conversation (talk: false) get one scene, "<person>.approach": the moment the player reaches them. */
'use strict';

const style = 'Photorealistic, natural documentary look, grey typhoon daylight outdoors and flat fluorescent light indoors, wet shining surfaces, natural colors.';
const bed = 'heavy rain drumming on the roof and a low murmur of voices';
const check = "Mang Roberto's broken umbrella stays in his right hand";
const palette = { a: '#1C3A5E', b: '#2F5A8A', ink: '#E8F1FF' };

const world = [
  ['The story', `A super typhoon has flooded the street outside the campus Main Gate. Students and staff shelter in the elevated gymnasium, the dry evacuation area, while parents and staff come and go at the gate. The player is a responder at the gate and the gym. The camera is the responder's eyes: people look at the lens when they talk to the player, and the player is never seen.`],
  ['The look', `Photorealistic and grounded, like a documentary shot on a good camera on a tripod during a real storm. Wet, grey and tense, but never a disaster movie: no one is swept away, and the drama lives in the faces.`],
  ['Time and weather', `3:40 PM on a school day, during the heaviest rain. Gusts drive the rain sideways, and the street outside the gate is under knee-deep brown water. Phones are dying, and news comes from the emergency radio desk.`],
  ['Light', `Dim, grey storm light outside, close to dusk under the clouds. Inside the gym, flat cool-white fluorescent light. Wet surfaces shine. No sun at all.`],
  ['The crowd', `Students in damp uniforms and PE shirts sit on mats and bleachers with towels over their shoulders and bags wrapped in plastic. A few marshals in yellow reflective vests move between the gate and the gym. People talk softly; nobody runs. Background movement stays small, so a loop repeats without a jump.`],
  ['Sound', `Rain drumming on metal roofs, wind gusts, floodwater sloshing at the gate, an emergency radio crackling, people talking softly. No music. Speech only in speaking takes.`],
  ['Camera', `The camera stands where the responder stands: eye level, one or two steps from the person, framed as in each picture. Locked off on a tripod, with no zoom, pan or shake. The game adds its own slow lean-in while a person talks, so the clip itself must not move. Keep the person in the middle third of the frame, because phones crop the sides.`],
  ['Care', `The floodwater stays outside the gate, and no one is shown in danger in the water. Toby's breathing trouble shows in effort and posture, with lips only slightly bluish, never gasping horror. Phone screens show no readable names. Everyone is fictional.`]
];

const people = {
  toby: {
    name: 'Toby Lim', role: 'Grade 11 student, 17', face: 'p-toby-panicked',
    look: `Slim Filipino teenager, about 17, short black hair plastered flat by the rain.`,
    wear: `Senior high school uniform, a white polo shirt and dark slacks, soaked through; rubber shoes; a wet backpack at his feet.`,
    props: `An empty blue asthma inhaler on his lap.`,
    voice: `Barely heard: he can only get out two words at a time between wheezes.`,
    key: `He is cold, scared and short of breath, and trying not to make a scene. His body tells the story: shivering, shoulders rising with every breath, lips slightly bluish.`,
    keep: `Soaked uniform and the empty inhaler on his lap. The bluish lips stay subtle.`,
    prompt: `A slim Filipino teenage boy, about 17, with short black hair plastered by rain, wearing a soaked white school polo shirt and dark slacks,`,
    arc: `One moment: a breathing emergency the player has to spot.`,
    feel: `Urgency. The audience should see at once that this is a medical emergency, not panic.`
  },
  roberto: {
    name: 'Mang Roberto', role: 'Parent at the Main Gate, mid 40s', face: 'p-roberto-angry',
    look: `Filipino father in his mid forties, stocky build, short black hair dripping wet, a weathered face.`,
    wear: `Soaked grey collared shirt, dark trousers wet to the knees, rubber slippers.`,
    props: `A broken black umbrella with a bent rib, in his right hand.`,
    voice: `Rough, loud baritone. Manila Tagalog with English words such as Grade 8. Cracks when he says his daughter's name.`,
    key: `Terror dressed as anger. He waded through a flood, his phone is dead, and no one can tell him that Rica is safe. Once someone stops arguing and helps, the anger drains into exhaustion.`,
    keep: `Umbrella in his right hand; clothes soaked; trousers wet to the knees.`,
    prompt: `A stocky Filipino father in his mid forties with short black hair dripping wet, wearing a soaked grey collared shirt, dark trousers wet to the knees and rubber slippers, holding a broken black umbrella,`,
    arc: `Anger, then exhaustion, then calm cooperation.`,
    feel: `At first the audience should feel his heat; then, as he lowers the umbrella, the fear underneath it.`
  },
  liza: {
    name: 'Ate Liza', role: 'Janitorial staff, early 40s', face: 'p-liza-anxious',
    look: `Filipina woman in her early forties, slim, hair pulled back in a low bun, a tired, kind face.`,
    wear: `Light blue janitorial uniform shirt with a campus patch, dark pants, rubber boots, all damp from the rain.`,
    props: `A phone with a dead black screen. A mop and a yellow bucket nearby.`,
    voice: `Soft, quick and apologetic. Everyday Tagalog with English words such as mop and lowbat.`,
    key: `She is a survivor too: her mother's house is flooding and her phone is dead. She feels guilty for sitting down, so she apologizes, wipes her eyes and reaches for the mop.`,
    keep: `Dead phone in her hand; the mop and bucket beside her; damp uniform.`,
    prompt: `A slim Filipina janitor in her early forties with her hair in a low bun, wearing a damp light blue janitorial uniform shirt, dark pants and rubber boots,`,
    arc: `Anxious, then overwhelmed if dismissed, then lighter.`,
    feel: `The audience should see a colleague who carries everyone else's work, and feel the relief when someone gives her permission to stop.`
  },
  dante: {
    name: 'Sir Dante', role: 'PE coach and admin marshal, late 30s', face: 'p-dante-calm',
    look: `Filipino man in his late thirties, athletic build, short hair, a calm, tired face.`,
    wear: `Damp navy track jacket over a white shirt, a yellow reflective marshal vest, rubber shoes, a whistle on a lanyard.`,
    props: `Blue foam mats; a cup of warm water nearby.`,
    voice: `Steady and warm; a coach's voice that does not need to shout.`,
    key: `Tired, wet and steady. He paces himself and knows when to rotate off duty. Not every helper needs help.`,
    keep: `Vest and whistle always on.`,
    prompt: `An athletic Filipino PE coach in his late thirties with short hair, wearing a damp navy track jacket, a yellow reflective vest and a whistle on a lanyard,`,
    arc: `One moment: steady and coping.`,
    feel: `Respect for a helper who is coping well.`
  }
};

const extras = [
  ['Rica', `Mang Roberto's daughter, Grade 8. She is safe in a dry room inside the gym and is never seen.`],
  ['Students in the gym', `Teenagers in damp uniforms and PE shirts, towels on their shoulders, bags wrapped in plastic.`],
  ['Gate marshal', `A staff member in a yellow reflective vest under the gate awning, calm and patient with parents.`],
  ['Counselor', `Calm Filipina in her forties in a raincoat and ID lace. Appears only in Mang Roberto's walk-away.`]
];

const places = {
  grounds: { name: 'The Main Gate and the gym', pic: 'look-typhoon',
    desc: `A rain-soaked courtyard between the campus Main Gate and the elevated gymnasium. The gate has a metal awning, and beyond it the street lies under brown floodwater. Concrete stairs lead up to the gym's wide doorway; inside, students shelter on mats and bleachers under fluorescent lights.`,
    light: `Dim, grey storm light outside; warm-white light spilling from the gym doorway.` },
  gate: { name: 'Main Gate awning', pic: 'roberto-angry',
    desc: `Under the metal awning of the Main Gate. Through the steel bars, the street is under knee-deep brown water and the rain blows sideways.`,
    prompt: `stands under the metal awning of a campus main gate during a super typhoon. Behind {him}, the steel gate and the street beyond are under knee-deep brown floodwater, and heavy rain blows sideways.`,
    light: `Flat grey light under the awning; the rain beyond it is a bright grey wall.` },
  porch: { name: 'Dry porch by the gate', pic: 'roberto-anxious',
    desc: `A covered concrete porch beside the gate, out of the rain. Water pours off the edge of its roof, and the flooded street shows through the gate bars.`,
    prompt: `stands on a covered concrete porch beside a campus main gate, out of the heavy rain. Behind {him}, rain pours off the edge of the porch roof, and a flooded street shows through the gate bars.`,
    light: `Soft grey light, a little warmer than at the gate; his face is out of the rain.` },
  doorway: { name: 'Gym doorway', pic: 'toby-scene',
    desc: `The top of the concrete steps at the gym's wide double doors. Inside, students huddle under fluorescent lights; outside, the rain falls in sheets.`,
    prompt: `sits on the top step just inside the wide doorway of an elevated campus gymnasium during a typhoon. Behind {him}, students huddle with towels on mats and bleachers under fluorescent lights, and beyond the doorway rain falls in sheets.`,
    light: `Cool fluorescent light from inside on one side of his face, grey daylight from the doorway on the other.` },
  stairs: { name: 'Back gym stairs', pic: 'liza-anxious',
    desc: `The narrow concrete back stairs of the gym, wet in places, with a mop and a yellow bucket against the wall and a window streaked with rain.`,
    prompt: `sits on the narrow concrete back stairs of a campus gymnasium during a typhoon, a mop and a yellow bucket beside {her}, under a window streaked with rain.`,
    light: `Dim and grey from the rainy window, with a little fluorescent light from the gym above.` },
  gym: { name: 'Inside the gym', pic: 'dante-scene',
    desc: `The gym floor turned shelter: rows of blue foam mats, wooden bleachers, students with towels and bags, high windows streaming with rain, and the radio table near the entrance.`,
    prompt: `lays out blue foam mats on the floor of a campus gymnasium used as a typhoon shelter. Behind {him}, students sit on mats and wooden bleachers with towels and bags under fluorescent lights, and rain beats on the high windows.`,
    light: `Flat, cool-white fluorescent light; grey daylight at the high windows.` }
};

const props = `Broken black umbrella; empty blue asthma inhaler; towels; blue foam mats; a two-way radio at the info desk; power banks and a charging strip; a phone with a dead screen; a mop and a yellow bucket; rubber slippers and boots; backpacks wrapped in plastic bags; yellow reflective vests.`;

const scenes = {
  look: {
    mode: 'loop', at: 'grounds', pic: 'look-typhoon',
    setting: `The Main Gate and the gym during the flash flood, seen from under the eaves of the gym. On the left, Mang Roberto paces under the gate awning with the flooded street beyond. In the middle, Ate Liza sits hunched on the gym stairs. Toby shivers by the gym doorway, and on the right, inside, Sir Dante lays out mats.`,
    body: `Wide shot across a rain-soaked campus courtyard during a super typhoon, seen from under the eaves of an elevated gymnasium. On the left, a main gate with a metal awning, and beyond it a street under brown floodwater. In the middle and on the right, the gym's concrete stairs and wide doorway, with students sheltering inside under fluorescent lights.`,
    bg: `Sheets of rain blow across the courtyard, water pours off the awning and ripples in the flooded street, and people inside the gym shift on mats and bleachers.`,
    inner: `Tension under a roaring storm. The four people are in plain sight but not singled out: spotting them is the player's job, so the clip must not point anyone out.`,
    act: `A soaked man under the gate awning paces and waves a broken umbrella. A woman in a light blue uniform sits hunched on the gym stairs. A soaked teenage boy shivers by the gym doorway. A coach in a yellow vest lays out mats inside the gym.`,
    camera: `Wide, locked off at standing eye level from under the gym eaves. The Look picture is 4:3 and Flow makes 16:9, which trims the sky and the ground.`,
    sfx: `wind gusts and water pouring off the awning`,
    mouth: `No one speaks to the camera; voices are lost in the rain.`,
    keep: `Everyone stands where they are in their own scenes: Mang Roberto at the gate, Ate Liza on the stairs, Toby by the doorway, Sir Dante inside.`
  },

  /* Toby: look and link */
  'toby.approach': {
    mode: 'loop', at: 'doorway',
    setting: `Toby sits on the top step just inside the wide gym doorway, out of the rain but soaked through. Behind him, students huddle on mats and bleachers under fluorescent lights; beyond the doorway, rain falls in sheets.`,
    bg: `Students behind {him} pull towels around their shoulders, and one looks over with concern. Outside, rain blows across the steps and a marshal in a yellow vest hurries past with an umbrella.`,
    inner: `Fear and exhaustion. He is cold, he cannot get enough air, and his inhaler is empty. He does not want to make a scene.`,
    act: `{He} shivers hard, arms wrapped around {himself}, {his} shoulders rising with each labored breath. {His} lips look slightly bluish. An empty blue inhaler lies on {his} lap; {he} glances at it, then up at the lens with frightened eyes, working to breathe.`,
    camera: `Medium shot at crouching eye level, as if you crouched beside him. Locked off.`,
    sfx: `a faint wheeze on each breath out`,
    mouth: `{His} lips stay slightly parted as {he} breathes, but {he} does not speak.`,
    keep: `Soaked uniform and the empty inhaler on his lap. The bluish lips stay subtle.`
  },

  /* Mang Roberto */
  'roberto.r_approach': {
    mode: 'loop', at: 'gate', paren: 'shouting over the rain',
    setting: `Mang Roberto stands under the metal awning of the Main Gate, soaked to the skin. Behind him, the steel gate and the street beyond are under knee-deep brown floodwater, and the rain blows sideways.`,
    bg: `Rain blows in sheets past the awning and floodwater ripples against the gate. At the far end of the awning, a marshal in a yellow vest raises both hands in a calm gesture to another parent.`,
    inner: `Terror dressed as anger. He waded through a flood, his phone is dead, and nobody can tell him his daughter is safe. The shouting is fear for Rica.`,
    act: `{He} paces two steps and back under the awning, jaw clenched, and jabs the broken umbrella toward the lens as {he} glares. {His} chest heaves and water drips from {his} hair. For a moment {his} face cracks with fear, then hardens again.`,
    camera: `Medium shot at standing eye level, a respectful step back. Locked off. He looks straight into the lens.`,
    sfx: `floodwater sloshing against the gate`,
    mouth: `{His} mouth is set in a hard line and {he} does not speak.`,
    tone: `loudly and angrily, the voice cracking with fear on his daughter's name`,
    en: `Loud and fast, close to shouting. The anger is real, but the voice cracks on "my daughter Rica". The last question is a challenge.`,
    tl: `Loud and fast. The voice cracks on "anak kong si Rica". "Tatayo lang ba kayo diyan?!" is a challenge that rises at the end.`,
    keep: `Broken umbrella in his right hand; soaked shirt; trousers wet to the knees.`
  },
  'roberto.r_escalated': {
    mode: 'once', at: 'gate',
    setting: `The same spot under the awning. The responder's tone made it worse.`,
    bg: `The marshal at the far end of the awning turns to watch. Rain keeps hammering the metal roof.`,
    inner: `Lectured while his child is stranded: humiliation piles on top of the fear.`,
    act: `{He} steps toward the lens, flushed and breathing heavily, {his} free hand open in an angry, pleading gesture. {He} shakes {his} head and wipes the rain from {his} face with the back of {his} hand.`,
    camera: `Same framing. He comes a step closer but stays inside the frame.`,
    sfx: `rain hammering the metal awning`,
    mouth: `{His} mouth is set in a hard line and {he} does not speak.`,
    tone: `angrily and hurt, close to shouting`,
    en: `Hurt and loud. "Don't lecture me" is sharp. "Just tell me where Grade 8 is!" is a plea that comes out as a shout.`,
    tl: `Hurt and loud. "Huwag niyo akong pangaralan" is sharp. "Sabihin niyo na lang" is a plea that comes out as a shout.`,
    keep: `Umbrella in his right hand.`
  },
  'roberto.r_middle': {
    mode: 'loop', at: 'porch',
    setting: `Mang Roberto stands on the dry porch beside the gate, out of the rain at last. Behind him, rain pours off the porch roof and the flooded street shows through the gate bars.`,
    bg: `Rain falls off the edge of the porch roof in a steady curtain. A marshal walks past behind {him} with a radio.`,
    inner: `The anger drains into exhaustion and embarrassment. Now he can say what he really needs.`,
    act: `{He} lowers the broken umbrella and lets out a long, exhausted breath. {His} shoulders drop; {he} rubs {his} face with one hand and looks at the lens with tired, worried eyes.`,
    camera: `Medium shot at standing eye level. Locked off.`,
    sfx: `rain pouring off the porch roof`,
    tone: `tiredly and apologetically, a little broken`,
    en: `Quieter and embarrassed. "Sorry for yelling..." trails off. The last sentence is a plain, tired plea.`,
    tl: `Quieter and ashamed. "Pasensya na sa pagsigaw ko..." trails off. Lean on "tuyo at kumpleto".`,
    keep: `Umbrella lowered in his right hand; still soaked.`
  },
  'roberto.r_closing.1': {
    mode: 'loop', at: 'porch',
    setting: `The dry porch, ready to walk to the Info and Headcount Desk inside the gym.`,
    bg: `Rain still falls beyond the porch. In the distance, the gym doorway glows with light and people move inside.`,
    inner: `Relief, and a little embarrassment. He trusts the plan.`,
    act: `{He} nods steadily, visibly relieved, and gestures with an open hand for the responder to lead the way. {He} breathes calmly.`,
    camera: `Same framing. He meets the lens.`,
    sfx: `rain pouring off the porch roof`,
    tone: `calmly and gratefully, a little sheepish`,
    en: `Calm and steady. "Thank you for staying patient with me" is sincere. "Lead the way" is an offer, not an order.`,
    tl: `Calm. "Salamat sa pasensya mo sa akin" is sincere; "Mauna ka na" is warm.`,
    keep: `Umbrella folded at his side.`
  },
  'roberto.walk': {
    mode: 'once', at: 'gate',
    setting: `Under the gate awning. He is done waiting.`,
    bg: `The marshal at the far end of the awning starts toward {him}.`,
    inner: `He felt fought rather than helped. The audience should feel the danger of a frightened parent heading back toward the floodwater.`,
    act: `{He} turns away from the lens and storms back toward the flooded gate, shouting into the rain and waving the broken umbrella. A marshal in a yellow vest and a counselor in a raincoat hurry after {him} and stop {him} at the gate.`,
    camera: `Locked off. Keep the action at the gate; nobody goes into the water.`,
    sfx: `wind gusts and raised voices lost in the rain`,
    mouth: `{He} shouts into the rain, but no words can be made out.`,
    keep: `Nobody steps into the floodwater.`
  },

  /* Ate Liza */
  'liza.l_approach': {
    mode: 'loop', at: 'stairs',
    setting: `Ate Liza sits on the narrow concrete back stairs of the gym, hunched over a phone with a dead screen. A mop leans against the wall beside her yellow bucket, and a window above is streaked with rain.`,
    bg: `Rain streams down the window. Through the doorway at the top of the stairs, students move about inside the gym, and a shadow passes on the wall.`,
    inner: `Fear for her mother and guilt for stopping work. She is embarrassed to be caught crying.`,
    act: `{She} quickly wipes {her} eyes with the back of {her} hand as {she} notices the responder, and forces a small, apologetic smile toward the lens. {She} glances at the dead phone, then at the mop, as if about to stand.`,
    camera: `Medium shot, a little above her eye level, as if you are coming down the stairs. Locked off.`,
    sfx: `rain streaming down the window`,
    tone: `in a flustered, apologetic rush, close to tears`,
    en: `Flustered and quick, apologizing too much. The news about her mother's house comes out in a rush. "I should get back to mopping" is half to herself.`,
    tl: `Flustered and rushing. "Ay, pasensya na" is apologetic. "Hanggang baywang na raw ang baha" breaks a little. "Balik na ako" is half to herself.`,
    keep: `Dead phone in her hand; the mop and yellow bucket beside her; damp uniform.`
  },
  'liza.l_escalated': {
    mode: 'loop', at: 'stairs',
    setting: `The same stairs. The responder's words landed hard.`,
    bg: `Rain keeps streaming down the window above {her}. Footsteps pass at the top of the stairs without stopping.`,
    inner: `Guilt takes over. She blames herself for leaving her mother alone.`,
    act: `{She} hugs {her} knees tightly, {her} shoulders shaking with quiet sobs, {her} face half hidden against {her} arms. {She} rocks very slightly.`,
    camera: `Same framing. She hides from the lens.`,
    sfx: `rain on the window and quiet sobs`,
    mouth: `{Her} face stays half hidden and {she} does not speak.`,
    tone: `almost in a whisper, breaking through tears`,
    en: `Whispered through tears, with long pauses at the dots. "I left my mother alone" barely comes out.`,
    tl: `Almost a whisper through tears. "Naiwan kong mag-isa si Nanay" barely comes out.`,
    keep: `The dead phone in her lap.`
  },
  'liza.l_middle': {
    mode: 'loop', at: 'stairs',
    setting: `The same stairs, a little calmer. The responder is sitting with her.`,
    bg: `The rain on the window has eased a little. Inside the gym, someone laughs softly.`,
    inner: `Steadier. The fear is still there, but she can name what she needs.`,
    act: `{She} wipes {her} cheeks with the back of {her} hand and takes a steadier breath, holding the dead phone in both hands and looking up at the responder.`,
    camera: `Same framing.`,
    sfx: `softer rain on the window`,
    tone: `softly and more steadily, still worried`,
    en: `Softer. "Thank you for understanding..." is grateful. The wish is practical and urgent.`,
    tl: `Softer and steadier. "Salamat sa pag-intindi" is grateful; lean on "Nanay".`,
    keep: `Phone held in both hands.`
  },
  'liza.l_closing.1': {
    mode: 'loop', at: 'stairs',
    setting: `The back stairs. She is on her feet now, ready to walk to the Info, Radio and Charging Desk.`,
    bg: `Light from the gym doorway falls down the stairs, and the rain on the window is softer.`,
    inner: `Lighter. Someone gave her permission to stop, and a way to reach her family.`,
    act: `{She} stands on the step with noticeably lighter shoulders, holding the phone close to {her} chest, and gives a grateful smile toward the lens. {She} takes a deep, easy breath and nods.`,
    camera: `Same framing; she is standing now.`,
    sfx: `soft rain`,
    tone: `gratefully and more lightly, almost smiling`,
    en: `Lighter and grateful. "Easier to breathe" comes with a real breath.`,
    tl: `Lighter. "Maraming salamat talaga" is heartfelt. "Mas nakakahinga na ako" comes with a real breath.`,
    keep: `The mop and bucket stay behind on the stairs.`
  },

  /* Sir Dante: look and link */
  'dante.approach': {
    mode: 'loop', at: 'gym',
    setting: `Sir Dante works inside the gym, laying blue foam mats in a neat row. Behind him, students sit on mats and wooden bleachers with towels and bags under fluorescent lights.`,
    bg: `Students settle onto the new mats, a girl hands out bottled water, and rain beats on the high windows.`,
    inner: `Tired but steady. He paces himself and knows when to rest. Not every helper needs help.`,
    act: `{He} straightens up from the mats, wipes {his} damp forehead with {his} sleeve and gives the responder a calm, tired nod and a small thumbs up, then bends to straighten a mat.`,
    camera: `Medium shot at standing eye level. Locked off.`,
    sfx: `rain on the high windows and the hum of fluorescent lights`,
    keep: `Yellow vest and whistle on.`
  }
};

module.exports = { style, bed, check, palette, world, people, extras, places, props, scenes };
