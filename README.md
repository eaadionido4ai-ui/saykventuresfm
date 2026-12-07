# SayKventures FM

**Learning and Practice for Mental Wellness-Centered Campus Response.** This is a full-motion prototype of one SayKventures scenario. The people on screen react as you talk with them: the camera leans in when they speak, the photo changes as their mood shifts, and the handheld sway settles as their distress drops.

The look is called **Aftershock to Sunrise**: a dark, cinematic screen with coral and gold accents taken from the rising sun in the logo. While someone is very distressed the picture runs cool and stormy; as they settle, it warms.

**Scenario:** After the Big Shake. A magnitude 6.2 earthquake, ten minutes later, at the Covered Court.
**People you meet:** Kuya Ben (maintenance technician, injured), Mateo Cruz (student, acute panic), Prof. Clara (faculty, quiet shock), Aira Santos (student marshal, coping well).

**Play:** https://eaadionido4ai-ui.github.io/saykventuresfm/ (once GitHub Pages is on), or open `index.html` in a browser.

## How it plays

The home screen shows the featured scenario over the court photo, a **Start training** card (it becomes **Continue training** and names who you were talking with), a **Responder settings** row, the three parts, and **Credits** and **About the game**. It closes with the line: *A learning and practice game, not a certification course, for a more mental wellness-centered campus response.*

1. **Learning module.** Four short lessons from the original SayKventures, each ending with a quick check. A pocket guide is also available during training, behind the book icon.
2. **Incident brief** (walkthrough). Starts with the same incident list as Training: the earthquake is ready, and the typhoon and campus fire are marked Coming soon. Then four short cards: what happened, your responder role, the four people you have noticed, and your task with how you will be assessed.
3. **Training.** Opens **Choose a scenario**. The earthquake scenario is ready; Super Typhoon & Flash Flood and Science Wing Fire & Smoke Evacuation (from the original game) are marked Coming soon. The incident you pick in the brief or here is remembered and marked Selected in both places, and Home shows it, so the brief and the training stay on the same scenario. The incident list lives in `catalog` in `story.js`; changing a status from `soon` to `ready` brings it into both lists. The scenario itself:
   - **Look.** Scan the court photo, tap each person, read the cues, and make a call: urgent medical aid, PFA, or coping.
   - **Listen.** The picture sits on top and the conversation runs below it: their lines, the line you chose, and their reaction, with a short coach note between turns (tap *Why?* on an earlier note to read it again). Use actions without words: water, a quieter spot, breathing together, grounding, or sitting quietly. On phones, the first tap opens a long reply in full and **Say it** sends it.
   - **Link.** Connect the person to first aid, the info and headcount desk, the quiet corner, the guidance counselor, or no referral.
   - **Debrief.** See what helped, what made it harder, and how distress and trust moved. The scene report shows each person's outcome, what you did well, recommended lessons and a copyable report.

**Responder settings** (the old "Your setup") sets your role, English or Taglish lines, training or field mode, and full or reduced motion, and shows how you will introduce yourself on the scene.

A **Home** button sits at the top of every screen. Training progress is saved in the browser as you play, so **Continue training** picks up where you left off, even mid-conversation, after the page is closed. **Start the training over** clears it.

Training mode shows the meters and allows another try after a poor response. Field mode hides the meters, so players read the person instead. Spoken lines come in English or Taglish.

## Files

| File | What it holds | About how big |
|---|---|---|
| `index.html` | Page shell, home, scenario page, About and Credits | 190 lines |
| `style.css` | The whole look, including the motion | 471 lines |
| `game.js` | The engine: Learn, Brief, Look, Listen, Link, Debrief | 898 lines |
| `story.js` | Every word: briefing, dialogue, cues, feedback, effects | 504 lines |
| `lessons.js` | The four lessons of the learning module and the pocket guide, in English and Taglish | 458 lines |
| `img/` | 14 scene photos, 16 mood portraits, 4 briefing crops, logos (WebP) | 2 MB |
| `VOICEOVER.md` | Recording script and specs, generated from `story.js` | |
| `tests/smoke.js` | Plays all four conversations in both languages, on desktop and phone widths | |

Story edits touch only `story.js`. Look changes touch only `style.css`. This keeps each edit small.

## How the motion works

The photos are "living stills": no video is needed.

- **Push-in.** While a person speaks, the camera zooms toward their face (`fx`, `fy` in `story.js` mark the face position in each photo), then eases back while you decide.
- **Mood change.** Each line names a photo (`shot`) and a portrait (`face`). The engine crossfades between them.
- **Handheld sway and vignette** speed up and darken with distress, and calm down as distress falls.
- **Breathing portrait.** The close-up portrait breathes faster when the person is tense.
- **Colour temperature.** A cool storm tint while distress is high, warming toward sunrise as it falls. The ring around the portrait shows distress too.
- **Typewriter text**, tap to skip. Reduced motion turns all of this off.

**Ready for full-motion video.** Each moment of a conversation is one beat: a picture now, a short clip later. A progress line runs along the bottom of the picture as the line plays, and **Replay** plays the moment again. No text sits over faces, so clips can drop into the same slot without changing the screen. When making clips in Flow, keep the person in the middle third of the frame, because phones crop the sides.

## Editing the story

Each person in `story.js` has `nodes`. A node has what the person says (`say.en`, `say.tl`), the photo and portrait to show, the actions allowed (`tools`), and the choices. Each choice has its words, a `good` flag, a short `label`, effects on distress (`d`) and trust (`t`), feedback (`fb`), and the `next` node. `{ROLE_INTRO}` becomes the player's role introduction. End nodes pick a variant by final distress or trust.

After editing, run `npm test` (needs `npm install` once), and `npm run voice` to refresh the voiceover script.

## Checks before each release

1. `node --check` on `game.js` and `story.js`
2. Em dash and en dash scan (none allowed)
3. `node tests/smoke.js` (621 checks)

## Credits and notes

Conceptualized and developed with AI assistance by Edward Andrew A. Dionido, Science Research Specialist II, UP Resilience Institute (UPRI).

- SayKventures: Sayantipikong Pagpapaunlad ng Kasanayan sa Sikolohiya ng Pakikitungo sa Panahon ng Sakuna. Working name; a name check is still pending.
- A practice tool, not a certification: the game draws on psychological first aid (PFA) principles, but playing it does not make anyone a PFA provider, counselor or mental health professional.
- Look, Listen, Link follows *Psychological First Aid: Guide for Field Workers* (World Health Organization, War Trauma Foundation and World Vision International, 2011).
- The scene and character pictures are AI-generated to depict the emotions and visual cues a responder may see on the scene, so players can practice spotting them and shaping their response. Every character is fictional. A small "AI-generated" label sits on each scene photo, and the home screen, briefing and Credits page explain why.
- Privacy: nothing leaves the player's device. Settings stay in the browser; the report is shared only if the player copies it. No names are collected (RA 10173).
- Status: prototype, subject for code and content validation. Version 0.2.0 adopts the Aftershock to Sunrise design; 0.2.1 adds the incident list to the brief and carries the picked incident over to training.

The original Gemini version of the game lives in [saykventures](https://github.com/eaadionido4ai-ui/saykventures).
