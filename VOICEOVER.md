# SayKventures FM: voiceover script and specs

This file is generated from `story.js` by `node tools/voice-script.js`. Regenerate it after any story change so the script and the game stay in step.

**25 character lines per language, 50 recordings for English and Taglish.** Player lines are not voiced (see decisions below).

## What is needed

1. **Four voices.** Kuya Ben (man, late 40s, warm, plays down his pain), Prof. Clara (woman, mid 50s, soft and slow, in shock), Mateo (young man, about 19, fast and breathless at first), Aira (young woman, about 20, calm and capable).
2. **Consent.** A signed voice release from each speaker for training use, editing, and online publishing. If AI voices are used instead, record which tool and voice, and say so in the About page.
3. **Recordings** of every line below, in English, Taglish, or both.

## Recording specs

- Quiet room, no music, no reverb. One line per file.
- Master: WAV, mono, 48 kHz, 24-bit. Web copy: MP3, mono, 96 kbps.
- Loudness about -16 LUFS, peaks below -1 dBTP. Trim silence to under 0.2 s at both ends.
- File name: `audio/<lang>/<line id>.mp3`, for example `audio/tl/mateo.m1.mp3` and `audio/en/ben.b_end.1.mp3`.

## Decisions to make

- Both languages, or start with one?
- Player lines: left unvoiced (recommended). Lines with the role introduction change for each of the four roles, which would multiply the recordings by four.
- Real voice actors or AI voices.
- Optional ambience: crowd murmur and whistles under the court scenes.

## Lines

### Kuya Ben (Maintenance technician)

| Line ID | Mood | English | Taglish |
|---|---|---|---|
| ben.b1 | masking | Oh, I'm fine, really. Just a scratch from the broken window. Go check on the students first. | Ay, okay lang po ako. Gasgas lang 'to sa nabasag na bintana. Unahin niyo na po 'yung mga estudyante. |
| ben.b2 | pain | Hmm... it's still bleeding. I'm a bit dizzy, actually. Maybe I just need to sit for a minute. | Hmm... dumudugo pa rin pala. Medyo nahihilo nga ako. Baka kailangan ko lang umupo sandali. |
| ben.b_worse | worried | I'm... getting really dizzy now... | Medyo... nahihilo na talaga ako... |
| ben.b_end.1 | relieved | Thank you, ha. I thought I could handle it. I'll stay here until the nurse checks me. | Salamat, ha. Akala ko kaya ko pa. Sige, dito muna ako hanggang matingnan ng nurse. |
| ben.b_end.2 | relieved | I'm okay here now. Thanks. | Okay na ako dito. Salamat. |

### Mateo Cruz (2nd-year student)

| Line ID | Mood | English | Taglish |
|---|---|---|---|
| mateo.m1 | panic | I can't... my chest feels tight! What if another quake hits and this roof falls? I can't reach my sister in the Annex Building! | Hindi ako makahinga... ang sikip ng dibdib ko! Paano kung lumindol ulit at bumagsak 'tong bubong? Hindi ko ma-contact ang kapatid ko sa Annex Building! |
| mateo.m_esc | anxious | You don't even know if she's okay! My hands are tingling... I can't think with all these whistles! | Hindi mo naman alam kung okay siya eh! Namamanhid na kamay ko... ang ingay-ingay pa ng mga pito! |
| mateo.m_mid | calming | Okay... okay. My hands aren't shaking as much now. Thanks for staying. There's still no signal. How can I check if my sister's section got out safely? | Sige... medyo bumabagal na ang hinga ko. Salamat sa paghintay. Wala pa ring signal. Paano ko malalaman kung nakalabas nang maayos ang section ng kapatid ko? |
| mateo.m_end.1 | relieved | That helps a lot. Knowing there's a real list I can check makes me feel less helpless. I'm ready to walk over now. | Malaking tulong po 'yon. Gumaan ang pakiramdam ko na may listahang puwedeng tingnan. Kaya ko nang maglakad. |
| mateo.m_end.2 | anxious | Okay... I'll wait, I guess. I just want to know she's safe. | Sige... maghihintay na lang ako. Gusto ko lang malaman na ligtas siya. |

### Prof. Clara (Senior faculty member)

| Line ID | Mood | English | Taglish |
|---|---|---|---|
| clara.c1 | shock | ...Oh. Is the bell still ringing? I thought I was still locking the third-floor laboratory... | ...Ay. Tumutunog pa ba ang bell? Akala ko nasa third-floor lab pa ako, nagla-lock ng pinto... |
| clara.c_esc | withdrawn | I'm sorry... I'm supposed to be the teacher in charge, and I can't even keep my hands steady... | Pasensya na... guro ako, dapat ako ang matatag, pero hindi ko man lang mapigilan ang panginginig ng kamay ko... |
| clara.c_mid | softening | Thank you for not rushing me. My mind still feels foggy and heavy... I think I need a quiet place, and maybe someone trained to sit with me for a while. | Salamat at hindi niyo ako minadali. Medyo lutang pa rin ako at mabigat ang pakiramdam... Siguro kailangan ko ng tahimik na lugar, at ng taong sanay na makakausap ko. |
| clara.c_end.1 | grateful | Thank you for walking with me. Having a steady voice beside me made the world stop spinning. | Maraming salamat sa pagsama sa akin. Malaking ginhawa ang may kalmadong kasama. |
| clara.c_end.2 | softening | I'd still like to see the counselor, if that's alright. | Gusto ko pa rin pong makausap ang counselor, kung okay lang. |
| clara.grounding.1 | softening | The court lines... the roof... the bleachers... the trees... the students. | Ang mga linya ng court... ang bubong... ang bleachers... ang mga puno... ang mga estudyante. |
| clara.grounding.2 | softening | The cool concrete under me. My ID lace. My shoes. The breeze. | Ang malamig na semento. Ang ID lace ko. Ang sapatos ko. Ang hangin. |
| clara.grounding.3 | softening | The whistles. People talking. A radio somewhere. | Ang mga pito. Mga taong nag-uusap. May radyo sa malayo. |
| clara.grounding.4 | softening | Dust... and rain on the pavement. | Alikabok... at ulan sa semento. |
| clara.grounding.5 | softening | (a long, slow breath) | (isang mahaba at mabagal na hinga) |

### Aira Santos (Student council officer)

| Line ID | Mood | English | Taglish |
|---|---|---|---|
| aira.a1 | helping | We're okay here. Jen got scared, but she's calming down. Is there any news on when we get the all-clear? | Okay lang po kami dito. Natakot si Jen, pero kumakalma na siya. May balita na po ba kung kailan ang all-clear? |
| aira.a_push | focused | Uh... I'm really okay, po. We were told to stay here until the buildings are checked. Jen is the one who got scared earlier. | Ah... okay lang po talaga ako. Ang bilin po sa amin, dito lang hanggang ma-check ang mga building. Si Jen po ang natakot kanina. |
| aira.a2 | steady | We're fine for now. I've counted my block, and everyone's here except two who went to the Info Desk. If there's anything I can help with, just tell me. | Okay lang po kami for now. Nabilang ko na ang block namin, kumpleto maliban sa dalawang pumunta sa Info Desk. Kung may maitutulong po ako, sabihin niyo lang. |
| aira.a_end.1 | warm | Thank you po. We'll stay right here together until the all-clear. | Salamat po. Dito lang po kami, sabay-sabay hanggang all-clear. |
| aira.a_end.2 | steady | Okay po. We'll stay here. | Sige po. Dito lang po kami. |
