# SayKventures FM

A full-motion prototype of one SayKventures psychological first aid (PFA) training scenario for campus staff. The people on screen react as you talk with them: the camera leans in when they speak, the photo changes as their mood shifts, and the handheld sway settles as their distress drops.

**Scenario:** After the Big Shake. A magnitude 6.2 earthquake, ten minutes later, at the Covered Court.
**People you meet:** Kuya Ben (maintenance technician, injured), Mateo Cruz (student, acute panic), Prof. Clara (faculty, quiet shock), Aira Santos (student marshal, coping well).

**Play:** https://eaadionido4ai-ui.github.io/saykventuresfm/ (once GitHub Pages is on), or open `index.html` in a browser.

## How it plays

1. **Look.** Study the court photo, tap each person, read the cues, and make a triage call: urgent medical aid, PFA, or coping.
2. **Listen.** Choose what to say (A, B or C) and use actions without words: water, a quieter spot, breathing together, grounding, or sitting quietly.
3. **Link.** Connect the person to first aid, the info and headcount desk, the quiet corner, the guidance counselor, or no referral.
4. **Debrief.** See what helped, what made it harder, and how distress and trust moved. A scenario debrief and a copyable report close the session.

Training mode shows the meters and allows another try after a poor response. Field mode hides the meters, so players read the person instead. Spoken lines come in English or Taglish.

## Files

| File | What it holds | About how big |
|---|---|---|
| `index.html` | Page shell, start and About screens | 114 lines |
| `style.css` | The whole look, including the motion | 185 lines |
| `game.js` | The engine: Look, Listen, Link, Debrief | 600 lines |
| `story.js` | Every word: dialogue, cues, feedback, effects | 470 lines |
| `img/` | 14 scene photos, 16 mood portraits, logos (WebP) | 1.9 MB |
| `VOICEOVER.md` | Recording script and specs, generated from `story.js` | |
| `SHOTLIST.md` | Ready-to-paste Google Flow prompts for the full-motion clips (`node tools/shot-list.js`) | 23 clips |
| `tests/smoke.js` | Plays all four conversations in both languages | |

Story edits touch only `story.js`. Look changes touch only `style.css`. This keeps each edit small.

## How the motion works

The photos are "living stills": no video is needed.

- **Push-in.** While a person speaks, the camera zooms toward their face (`fx`, `fy` in `story.js` mark the face position in each photo), then eases back while you decide.
- **Mood change.** Each line names a photo (`shot`) and a portrait (`face`). The engine crossfades between them.
- **Handheld sway and vignette** speed up and darken with distress, and calm down as distress falls.
- **Breathing portrait.** The close-up portrait breathes faster when the person is tense.
- **Typewriter text**, tap to skip. Reduced motion turns all of this off.

A photo slot can later take a short video clip instead of a still.

## Editing the story

Each person in `story.js` has `nodes`. A node has what the person says (`say.en`, `say.tl`), the photo and portrait to show, the actions allowed (`tools`), and the choices. Each choice has its words, a `good` flag, a short `label`, effects on distress (`d`) and trust (`t`), feedback (`fb`), and the `next` node. `{ROLE_INTRO}` becomes the player's role introduction. End nodes pick a variant by final distress or trust.

After editing, run `npm test` (needs `npm install` once), and `npm run voice` to refresh the voiceover script.

## Checks before each release

1. `node --check` on `game.js` and `story.js`
2. Em dash and en dash scan (none allowed)
3. `node tests/smoke.js` (457 checks)

## Credits and notes

Conceptualized and developed with AI assistance by Edward Andrew A. Dionido, Science Research Specialist II, UP Resilience Institute (UPRI).

- SayKventures: Sayantipikong Pagpapaunlad ng Kasanayan sa Sikolohiya ng Pakikitungo sa Panahon ng Panganib. Working name; a name check is still pending.
- Look, Listen, Link follows *Psychological First Aid: Guide for Field Workers* (World Health Organization, War Trauma Foundation and World Vision International, 2011).
- The people and places are AI-generated images made for this prototype. They do not show real people.
- Privacy: nothing leaves the player's device. Settings stay in the browser; the report is shared only if the player copies it. No names are collected (RA 10173).
- Status: prototype, subject for code and content validation.

The original Gemini version of the game lives in [saykventures](https://github.com/eaadionido4ai-ui/saykventures).
