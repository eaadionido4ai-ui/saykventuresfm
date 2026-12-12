# SayKventures FM

**Learning and Practice for Mental Wellness-Centered Campus Response.** This is the full-motion version of SayKventures, with three campus scenarios. The people on screen react as you talk with them: the camera leans in when they speak, the photo changes as their mood shifts, and the handheld sway settles as their distress drops.

The look is called **Aftershock to Sunrise**: a dark, cinematic screen with coral and gold accents taken from the rising sun in the logo. While someone is very distressed the picture runs cool and stormy; as they settle, it warms.

**Scenarios**

| No. | Scenario | Where | People you meet | Pictures |
|---|---|---|---|---|
| 01 | After the Big Shake (earthquake) | Covered Court | Kuya Ben (injured), Mateo Cruz (acute panic), Prof. Clara (quiet shock), Aira Santos (coping well) | Done |
| 02 | Super Typhoon & Flash Flood | Main Gate and gym shelter | Toby Lim (asthma emergency), Mang Roberto (a frightened, angry parent), Ate Liza (staff member, overwhelmed), Sir Dante (coping well) | Placeholders |
| 03 | Science Wing Fire & Smoke Evacuation | Open Assembly Field | Mang Nestor (smoke inhalation), Jomar Reyes (guilt and shock), Bea Alonzo-Cruz (sensory overload), Ms. Grace (coping well) | Placeholders |

The typhoon and fire scenarios come from the original Gemini version of SayKventures, with the same dialogue, cues and feedback, in the FM design.

**Play:** https://eaadionido4ai-ui.github.io/saykventuresfm/ or open `index.html` in a browser.

## How it plays

The home screen shows the selected scenario over its Look photo, a **Start training** card (it becomes **Continue training** and names who you were talking with), a **Responder settings** row, the three parts, and **Credits** and **About the game**. It closes with the line: *A learning and practice game, not a certification course, for a more mental wellness-centered campus response.*

1. **Learning module.** Four short lessons from the original SayKventures, each ending with a quick check. A pocket guide is also available during training, behind the book icon.
2. **Incident brief** (walkthrough). Starts with the same incident list as Training. Then four short cards for the picked incident: what happened, your responder role on that scene, the four people you have noticed, and your task with how you will be assessed.
3. **Training.** Opens **Choose a scenario** with all three incidents. The incident you pick in the brief or here is remembered and marked Selected in both places, and Home shows it, so the brief and the training stay on the same scenario. Each incident keeps its own progress, so you can leave one halfway, play another, and come back. Then:
   - **Look.** Scan the scene, tap each person, read the cues, and make a call: urgent medical aid, PFA, or coping.
   - **Listen.** The picture sits on top and the conversation runs below it: their lines, the line you chose, and their reaction, with a short coach note between turns (tap *Why?* on an earlier note to read it again). Use actions without words: water, a quieter spot, breathing together, grounding, or sitting quietly. On phones, the first tap opens a long reply in full and **Say it** sends it.
   - **Link.** Connect the person to first aid, the info and headcount desk, the quiet corner, the guidance counselor, or no referral.
   - **Debrief.** See what helped, what made it harder, and how distress and trust moved. The scene report shows each person's outcome, what you did well, the lessons of that scenario, recommended lessons and a copyable report.

**Look and link only.** In the original typhoon and fire scenarios, two people in each have no conversation: the one who needs urgent medical care (Toby, Mang Nestor) and the one who is coping (Sir Dante, Ms. Grace). FM keeps that. After your call you **Get help for** or **Check in with** them, see what you notice up close, and choose the link; the steps bar shows Listen as skipped. Reaching the urgent person late still counts against you. Short conversations can be written for them later.

**Two chances with the hardest people.** As in the original game, the first misstep with Mang Roberto, Ate Liza, Jomar or Bea leads to a tense moment you can recover from. Only a second misstep there makes them walk away.

**Responder settings** sets your role, English or Taglish lines, training or field mode, and full or reduced motion, and shows how you will introduce yourself on the scene. The line about where you were when it happened follows the selected scenario.

A **Home** button sits at the top of every screen. Training progress is saved in the browser as you play, so **Continue training** picks up where you left off, even mid-conversation, after the page is closed. **Start the training over** clears the selected scenario only.

Training mode shows the meters and allows another try after a poor response. Field mode hides the meters, so players read the person instead. Spoken lines come in English or Taglish.

## Pictures still to come

The typhoon and fire scenarios run with labelled placeholders: each one says *Picture to come* and names the file it is waiting for. **`IMAGES.md`** lists all 44 pictures with what each should show. Drop a `.webp` with the listed name into `img/` and it replaces its placeholder on the next load, with no code change. While a placeholder is on screen, the "AI-generated" label is hidden. When a Look picture arrives, move each person's `pin` and `zoom` to where they stand in it.

## Files

| File | What it holds | About how big |
|---|---|---|
| `index.html` | Page shell, home, About and Credits | 174 lines |
| `style.css` | The whole look, including the motion | 500 lines |
| `game.js` | The engine: Learn, Brief, Look, Listen, Link, Debrief, saves per scenario, picture placeholders, video clips | 1,260 lines |
| `story.js` | The earthquake scenario, plus what all scenarios share: the incident list, roles, calls, help stations, actions, grounding | 525 lines |
| `story-typhoon.js` | Super Typhoon & Flash Flood: briefing, people, dialogue, feedback | 660 lines |
| `story-fire.js` | Science Wing Fire & Smoke Evacuation: briefing, people, dialogue, feedback | 655 lines |
| `lessons.js` | The four lessons of the learning module and the pocket guide, in English and Taglish | 458 lines |
| `clips.js` | The list of video clips the game plays, written by `tools/clip-prep.py` | |
| `clips/` | Earthquake: the court loop and Kuya Ben's six clips (MP4, 1280x720) | 8 MB |
| `img/` | Earthquake: 14 scene photos, 16 mood portraits, 4 briefing crops, logos (WebP) | 2 MB |
| `IMAGES.md` | The typhoon and fire pictures still to make | |
| `VOICEOVER.md` | Recording script and specs for all three scenarios, generated from the story files | |
| `SHOTLIST.md` | Earlier shared Flow clips for the earthquake; the director's storyboard now has a prompt for every scene | |
| `script/` | The Word script, the director's storyboard, the Flow frames pack, the baselines, and lists of imported changes | |
| `tools/` | Script export and import, storyboard and its director's notes, branch maps, voiceover script, Flow shot list, clip preparation (`clip-prep.py`, `clips.json`) | |
| `tests/smoke.js` | Plays every scenario in both languages, on desktop and phone widths, checks each Word script reads back cleanly, checks the director's notes cover every scene, and checks the clips match the storyboard and play where they belong | |

Story edits touch only the story files. Look changes touch only `style.css`. This keeps each edit small.

## Script and storyboard

The `script/` folder holds the Word files for writing and planning, one set per scenario (Earthquake, Typhoon, Fire):

- **`SayKventures-FM-Script-<Scenario>.docx`**, the interactive script. It explains how a branching script works, then sets out every line of the scenario as beat cards: the brief, the roles, Look, each conversation with its branch map, the closing beats, walk-aways, links, actions, grounding and the scene endings. Edit the white boxes and send the file back; `npm run script:import -- <file>` applies only what was edited to the story file (`story.js`, `story-typhoon.js` or `story-fire.js`), in place, and writes a list of the changes to `script/changes/`. A Markdown copy (`pandoc -f docx -t gfm`) imports the same way.
- **`SayKventures-FM-Storyboard-<Scenario>.docx`**, the director's storyboard. It opens with how to make the clips in Google Flow, a visual bible (the world, the people, the places, props) and a shot list. Then every scene that needs a clip gets its own page: the first frame, the line in English and Taglish with how to say each, the director's notes (setting, background movement, what the person feels, what we see, camera, light, sound, continuity), where each reply leads, and a Flow prompt ready to paste, with an optional Taglish speaking take. The brief, Look closer, Link, debrief and scene report are captured from the game as small panels. People with no conversation get one scene, the moment the player reaches them. Pictures not made yet show as labelled placeholders, and a Pictures to make first section gives an image prompt for each. The notes live in `tools/director-<scenario>.js`; the lines come from the story files.
- **`SayKventures-FM-Flow-Frames-<Scenario>.zip`**, the frames pack: each scene picture as a JPG to upload to Flow as the first (and, for loops, last) frame, plus a 16:9 copy of the Look picture. Only the earthquake has one for now; the typhoon and fire packs will follow their pictures.
- **`script/baseline/`** keeps the words as they were when each copy was made, so an import changes only what was edited even if the game moved on in between. Keep these files in git.

After story changes, rebuild with `npm run script` and `npm run storyboard` (all three scenarios), or run the tool with one scenario, such as `node tools/storyboard.js fire`. The tools need pandoc and Graphviz (`dot`); the storyboard also needs Chrome, `playwright` and `sharp`. Beat names (`title` in the story files) appear in the script and storyboard only.

## How the motion works

The photos are "living stills": they move without video, and video clips play over them where a scene has one (see Video clips).

- **Push-in.** While a person speaks, the camera zooms toward their face (`fx`, `fy` in the story files mark the face position in each photo), then eases back while you decide.
- **Mood change.** Each line names a photo (`shot`) and a portrait (`face`). The engine crossfades between them.
- **Handheld sway and vignette** speed up and darken with distress, and calm down as distress falls.
- **Breathing portrait.** The close-up portrait breathes faster when the person is tense.
- **Colour temperature.** A cool storm tint while distress is high, warming toward sunrise as it falls. The ring around the portrait shows distress too.
- **Typewriter text**, tap to skip. Reduced motion turns all of this off.

**Full-motion video.** Each moment of a conversation is one beat: a picture, or a short clip where one has been made. A progress line runs along the bottom of the picture as the line plays, and **Replay** plays the moment again. When making clips, keep the person in the middle third of the frame, because phones crop the sides.

## Video clips

The earthquake has its first clips: the Covered Court for Look, and Kuya Ben's six scenes (`ben.b1`, `ben.b2`, `ben.b_worse`, both closing versions and the walk-away). Every other moment keeps its living still until its clip is made.

- **One clip per beat, named as in the storyboard.** `clips.js` maps each storyboard scene (`look`, `<person>.<beat>`, `<person>.<closing beat>.<version>`, `<person>.walk`) to its file in `clips/`.
- **Seamless, not a collage.** Each new clip dissolves in over the last frame of the one before (0.6 s), and the picture under it changes with it, so moments flow into each other with no cut and nothing is stitched over a still. The slow push, sway and lean-in move picture and clip together. On a clip, the lean-in is gentler (1.2 instead of 1.42), because the clip already moves.
- **The storyboard's Loop and Plays once.** A silent Loop scene (the court) repeats; the player hides the seam with a short dissolve, and the file itself is cut where its end matches its start. A speaking clip plays its line once, then holds its last frame under the living-still motion while the player reads and chooses, so nobody repeats a line. A Plays once scene (the cold closing, the walk-away) holds its final pose; the walk-away caption comes up when its clip ends.
- **Words follow the voice.** The typed line keeps pace with the speech in the clip (`talk` in `clips.js` marks when the speech starts and ends), so the choices appear when the person finishes talking. Tap the conversation to show the full line at once. The clip speaks in the language it was made in; the text follows the language setting.
- **Your turn.** When you pick a reply while someone is still talking, their voice fades out and the frame holds.
- **Look.** With a Look clip, the stage takes the clip's 16:9 shape and the markers move into the band the clip shows (`band` in `clips.js`), so they stay on the people.
- **Sound.** On by default, with a button on the stage and a setting in Responder settings. If a browser will not play sound before a tap, the clip plays muted and the sound button lights up: tap it to hear the voice.
- **Reduced motion** keeps the stills and plays no clips. Clips rest when you leave their screen or the page.
- **Fetched ahead.** While you read, the clips the conversation can reach next are fetched, so each is ready when it is needed.

### Adding or replacing clips

1. Name each file as the storyboard says (`quake-ben-b2.mp4` and so on); a prefix such as `Scene_13_` is fine.
2. Add a line for it in `tools/clips.json` if it is new: its `key` (the storyboard scene), `mode` (`loop` or `once`), and for a clip voiced separately, `voice` with the reference clip.
3. Run `python3 tools/clip-prep.py --src <folder with the clips>` (needs ffmpeg, numpy, scipy, opencv-python-headless, praat-parselmouth and soundfile). It squares each clip to 16:9 at 1280x720, evens out loudness, matches voices, builds seamless loops, writes `clips/` and rewrites `clips.js`. Use `--only <name>` to redo some clips.
4. Run the tests, then commit `clips/`, `clips.js` and `tools/clips.json`.

A clean clip that replaces one with a watermark only needs the same file name and a rerun of step 3.

**Voice matching** brings a separately voiced clip closer to the character's reference clip (for Kuya Ben, `quake-ben-b1`, made in Flow): Praat moves the speaking pitch toward a target (`pitch` in `clips.json`, kept within about 4.5 semitones of the clip's own so it still sounds natural), narrows or widens the pitch range, shifts the voice's resonances (`formant`), then an equalizer moves the average tone toward the reference. Only the speaker's own voiced frames count, not quieter voices in the background. It is an approximation, not a voice clone: the clips should sound like one person, but a voice made in one take will always match best. For Kuya Ben the tone gap to the reference fell from 3.2 to 4.4 dB before matching to 0.8 to 1.7 dB after.

**Encoding.** H.264 with one keyframe per clip (periodic keyframes make a still scene pulse once a second), CRF 24, AAC mono, loudness about -19 LUFS for speech; the court ambience is quieter. Each speaking clip is about 1 MB.

## Editing the story

Each person has `nodes`. A node has what the person says (`say.en`, `say.tl`), the photo and portrait to show, the actions allowed (`tools`), and the choices. Each choice has its words, a `good` flag, a short `label`, effects on distress (`d`) and trust (`t`), feedback (`fb`), and the `next` node. `{ROLE_INTRO}` becomes the player's role introduction. End nodes pick a variant by final distress or trust.

A few more fields:

- `talk: false` with `approach` makes a person look and link only; `approach` is what you see when you reach them.
- `escFrom` lists the moments where reaching top distress makes a person walk away. Without it, top distress ends the talk anywhere (the earthquake people).
- `lateWhy` is the debrief note when an urgent person is reached after others.
- A scenario file can also set its own `stations` descriptions, `tools` reactions, `grounding` lines and `roleDesc` (where each role was when it happened).
- The incident list is `catalog` in `story.js`. A `note` adds a short line to the incident card.

After editing, run `npm test` (needs `npm install` once), and `npm run voice` to refresh the voiceover script.

## Checks before each release

1. `node --check` on `game.js` and the story files
2. Em dash and en dash scan (none allowed)
3. `node tests/smoke.js` (2,077 checks)

## Credits and notes

Conceptualized and developed with AI assistance by Edward Andrew A. Dionido, Science Research Specialist II, UP Resilience Institute (UPRI).

- SayKventures: Sayantipikong Pagpapaunlad ng Kasanayan sa Sikolohiya ng Pakikitungo sa Panahon ng Sakuna. Working name; a name check is still pending.
- A practice tool, not a certification: the game draws on psychological first aid (PFA) principles, but playing it does not make anyone a PFA provider, counselor or mental health professional.
- Look, Listen, Link follows *Psychological First Aid: Guide for Field Workers* (World Health Organization, War Trauma Foundation and World Vision International, 2011).
- The scene and character pictures are AI-generated to depict the emotions and visual cues a responder may see on the scene, so players can practice spotting them and shaping their response. Every character is fictional. A small "AI-generated" label sits on each scene photo, and the home screen, briefing and Credits page explain why. The video clips are AI-generated from the same pictures (Google Flow and Creatify), and the Credits page says so. Clips made on Creatify's free plan carry its watermark; a clean export, or the same scene made again in Flow, replaces them under the same file names.
- Privacy: nothing leaves the player's device. Settings stay in the browser; the report is shared only if the player copies it. No names are collected (RA 10173).
- Status: prototype, subject for code and content validation. Version 0.2.0 adopts the Aftershock to Sunrise design; 0.2.1 adds the incident list to the brief and carries the picked incident over to training; 0.3.0 makes the typhoon and fire scenarios playable, with picture placeholders; 0.3.1 adds the editable Word script and the storyboard for the earthquake, and the storyboard is now a director's shooting script with a Flow prompt and Taglish line for every scene; the typhoon and fire scenarios have their own scripts and storyboards, with picture placeholders; 0.4.0 plays the first video clips (the earthquake's Covered Court and Kuya Ben), with dissolves between moments, typing that follows the voice, a sound setting and voice matching.

The original Gemini version of the game lives in [saykventures](https://github.com/eaadionido4ai-ui/saykventures).
