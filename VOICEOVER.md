# SayKventures FM: voiceover script and specs

This file is generated from the story files (`story.js`, `story-typhoon.js`, `story-fire.js`) by `node tools/voice-script.js`. Regenerate it after any story change so the script and the game stay in step.

**56 character lines per language, 112 recordings for English and Taglish.** Player lines are not voiced (see decisions below).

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
- File name: `audio/<lang>/<line id>.mp3`, for example `audio/tl/mateo.m1.mp3` and `audio/en/ben.b_end.1.mp3`.

## Decisions to make

- Both languages, or start with one?
- Player lines: left unvoiced (recommended). Lines with the role introduction change for each of the four roles, which would multiply the recordings by four.
- Real voice actors or AI voices.
- Optional ambience: crowd murmur and whistles under the court scenes, rain on the gym roof for the typhoon, a distant alarm for the fire.

## Lines

### After the Big Shake

#### Kuya Ben (Maintenance technician)

| Line ID | Mood | English | Taglish |
|---|---|---|---|
| ben.b1 | masking | Oh, I'm fine, really. Just a scratch from the broken window. Go check on the students first. | Ay, okay lang po ako. Gasgas lang 'to sa nabasag na bintana. Unahin niyo na po 'yung mga estudyante. |
| ben.b2 | pain | Hmm... it's still bleeding. I'm a bit dizzy, actually. Maybe I just need to sit for a minute. | Hmm... dumudugo pa rin pala. Medyo nahihilo nga ako. Baka kailangan ko lang umupo sandali. |
| ben.b_worse | worried | I'm... getting really dizzy now... | Medyo... nahihilo na talaga ako... |
| ben.b_end.1 | relieved | Thank you, ha. I thought I could handle it. I'll stay here until the nurse checks me. | Salamat, ha. Akala ko kaya ko pa. Sige, dito muna ako hanggang matingnan ng nurse. |
| ben.b_end.2 | relieved | I'm okay here now. Thanks. | Okay na ako dito. Salamat. |

#### Mateo Cruz (2nd-year student)

| Line ID | Mood | English | Taglish |
|---|---|---|---|
| mateo.m1 | panic | I can't... my chest feels tight! What if another quake hits and this roof falls? I can't reach my sister in the Annex Building! | Hindi ako makahinga... ang sikip ng dibdib ko! Paano kung lumindol ulit at bumagsak 'tong bubong? Hindi ko ma-contact ang kapatid ko sa Annex Building! |
| mateo.m_esc | anxious | You don't even know if she's okay! My hands are tingling... I can't think with all these whistles! | Hindi mo naman alam kung okay siya eh! Namamanhid na kamay ko... ang ingay-ingay pa ng mga pito! |
| mateo.m_mid | calming | Okay... okay. My hands aren't shaking as much now. Thanks for staying. There's still no signal. How can I check if my sister's section got out safely? | Sige... medyo bumabagal na ang hinga ko. Salamat sa paghintay. Wala pa ring signal. Paano ko malalaman kung nakalabas nang maayos ang section ng kapatid ko? |
| mateo.m_end.1 | relieved | That helps a lot. Knowing there's a real list I can check makes me feel less helpless. I'm ready to walk over now. | Malaking tulong po 'yon. Gumaan ang pakiramdam ko na may listahang puwedeng tingnan. Kaya ko nang maglakad. |
| mateo.m_end.2 | anxious | Okay... I'll wait, I guess. I just want to know she's safe. | Sige... maghihintay na lang ako. Gusto ko lang malaman na ligtas siya. |

#### Prof. Clara (Senior faculty member)

| Line ID | Mood | English | Taglish |
|---|---|---|---|
| clara.c1 | shock | ...Oh. Is the bell still ringing? I thought I was still locking the third-floor laboratory... | ...Ay. Tumutunog pa ba ang bell? Akala ko nasa third-floor lab pa ako, nagla-lock ng pinto... |
| clara.c_esc | withdrawn | I'm sorry... I'm supposed to be the teacher in charge, and I can't even keep my hands steady... | Pasensya na... guro ako, dapat ako ang matatag, pero hindi ko man lang mapigilan ang panginginig ng kamay ko... |
| clara.c_mid | softening | Thank you for not rushing me. My mind still feels foggy and heavy... I think I need a quiet place, and maybe someone trained to sit with me for a while. | Salamat at hindi niyo ako minadali. Medyo lutang pa rin ako at mabigat ang pakiramdam... Siguro kailangan ko ng tahimik na lugar, at ng taong sanay na makakausap ko. |
| clara.c_end.1 | grateful | Thank you for walking with me. Having a steady voice beside me made the world stop spinning. | Maraming salamat sa pagsama sa akin. Malaking ginhawa ang may kalmadong kasama. |
| clara.c_end.2 | softening | I'd still like to see the counselor, if that's alright. | Gusto ko pa rin pong makausap ang counselor, kung okay lang. |
| clara.grounding.1 | grounding | The court lines... the roof... the bleachers... the trees... the students. | Ang mga linya ng court... ang bubong... ang bleachers... ang mga puno... ang mga estudyante. |
| clara.grounding.2 | grounding | The cool concrete under me. My ID lace. My shoes. The breeze. | Ang malamig na semento. Ang ID lace ko. Ang sapatos ko. Ang hangin. |
| clara.grounding.3 | grounding | The whistles. People talking. A radio somewhere. | Ang mga pito. Mga taong nag-uusap. May radyo sa malayo. |
| clara.grounding.4 | grounding | Dust... and rain on the pavement. | Alikabok... at ulan sa semento. |
| clara.grounding.5 | grounding | (a long, slow breath) | (isang mahaba at mabagal na hinga) |

#### Aira Santos (Student council officer)

| Line ID | Mood | English | Taglish |
|---|---|---|---|
| aira.a1 | helping | We're okay here. Jen got scared, but she's calming down. Is there any news on when we get the all-clear? | Okay lang po kami dito. Natakot si Jen, pero kumakalma na siya. May balita na po ba kung kailan ang all-clear? |
| aira.a_push | focused | Uh... I'm really okay, po. We were told to stay here until the buildings are checked. Jen is the one who got scared earlier. | Ah... okay lang po talaga ako. Ang bilin po sa amin, dito lang hanggang ma-check ang mga building. Si Jen po ang natakot kanina. |
| aira.a2 | steady | We're fine for now. I've counted my block, and everyone's here except two who went to the Info Desk. If there's anything I can help with, just tell me. | Okay lang po kami for now. Nabilang ko na ang block namin, kumpleto maliban sa dalawang pumunta sa Info Desk. Kung may maitutulong po ako, sabihin niyo lang. |
| aira.a_end.1 | warm | Thank you po. We'll stay right here together until the all-clear. | Salamat po. Dito lang po kami, sabay-sabay hanggang all-clear. |
| aira.a_end.2 | steady | Okay po. We'll stay here. | Sige po. Dito lang po kami. |


### Super Typhoon & Flash Flood

No lines yet for Toby Lim and Sir Dante: in this scenario you look, make your call and link them, without a conversation.

#### Mang Roberto (Parent at the Main Gate)

| Line ID | Mood | English | Taglish |
|---|---|---|---|
| roberto.r_approach | angry | Why won't anyone let me inside?! My daughter Rica is in Grade 8 and nobody is answering the school phone! Are you just going to stand there?! | Bakit ayaw niyo akong papasukin?! Nasa Grade 8 ang anak kong si Rica at walang sumasagot sa telepono ng school! Tatayo lang ba kayo diyan?! |
| roberto.r_escalated | angry | Don't lecture me about my tone when my kid is stuck in a typhoon! Just tell me where Grade 8 is! | Huwag niyo akong pangaralan habang stranded ang anak ko sa bagyo! Sabihin niyo na lang kung nasaan ang Grade 8! |
| roberto.r_middle | anxious | Sorry for yelling... the water rose so fast on our street and my phone died. I just need to know Rica's class is dry and accounted for. | Pasensya na sa pagsigaw ko... ang bilis tumaas ng tubig sa amin tapos namatay pa ang phone ko. Gusto ko lang makita na tuyo at kumpleto ang klase ni Rica. |
| roberto.r_closing.1 | calm | Thank you for staying patient with me. Lead the way, I will follow you calmly. | Salamat sa pasensya mo sa akin. Mauna ka na, susunod ako nang maayos. |

#### Ate Liza (Janitorial staff)

| Line ID | Mood | English | Taglish |
|---|---|---|---|
| liza.l_approach | anxious | Oh, sorry, I'm just taking two seconds! Water reached waist-deep near my mother's house and my battery died... I should get back to mopping the entrance. | Ay, pasensya na, saglit lang po ito! Hanggang baywang na raw ang baha sa bahay ng nanay ko tapos na-lowbat pa phone ko... balik na ako sa pag-mop sa entrance. |
| liza.l_escalated | overwhelmed | I'm sorry... I shouldn't have come to work today, I left my mother alone... | Pasensya na... hindi na dapat ako pumasok ngayon, naiwan kong mag-isa si Nanay... |
| liza.l_middle | anxious | Thank you for understanding... I just wish I could charge my phone or send a message through the emergency radio so I know my mother moved to the second floor. | Salamat sa pag-intindi... sana lang ma-charge ko itong phone o makapag-check sa emergency radio para malaman kong nakaakyat si Nanay sa second floor. |
| liza.l_closing.1 | calm | Thank you so much. Knowing I can reach my family makes it so much easier to breathe. | Maraming salamat talaga. Mas nakakahinga na ako ngayong alam kong makakatawag ako sa amin. |
| liza.grounding.1 | grounding | The gym lights... the stacked mats... the radio table... the rain on the windows... the kids by the bleachers. | Ang ilaw ng gym... ang mga nakapatong na mat... ang mesa ng radyo... ang ulan sa bintana... ang mga bata sa bleachers. |
| liza.grounding.2 | grounding | The cold step under me. My damp uniform. The phone in my hand. My slippers. | Ang malamig na hagdan. Ang basa kong uniporme. Ang phone sa kamay ko. Ang tsinelas ko. |
| liza.grounding.3 | grounding | The rain on the roof. The radio. People talking softly. | Ang ulan sa bubong. Ang radyo. Mga taong mahinang nag-uusap. |
| liza.grounding.4 | grounding | Wet floors... and floor cleaner. | Basang sahig... at floor cleaner. |
| liza.grounding.5 | grounding | (a long, slow breath) | (isang mahaba at mabagal na hinga) |


### Science Wing Fire & Smoke Evacuation

No lines yet for Mang Nestor and Ms. Grace: in this scenario you look, make your call and link them, without a conversation.

#### Jomar Reyes (Lab technician)

| Line ID | Mood | English | Taglish |
|---|---|---|---|
| jomar.j_approach | anxious | I locked that stockroom an hour ago... what if I missed a faulty socket? Everyone's staring at me, I ruined the whole wing! | Ako nag-lock ng stockroom isang oras ang nakalipas... paano kung may nakaligtaan akong saksakan? Lahat nakatingin sa akin, kasalanan ko ito! |
| jomar.j_escalated | overwhelmed | See? Even you think it's my fault! Please just leave me alone... | Kita mo na? Pati ikaw iniisip na kasalanan ko! Iwanan mo na lang muna ako... |
| jomar.j_middle | anxious | Thanks for not grilling me... my stomach is still in knots and I feel exhausted. I don't think I can face a crowd of questions right now. | Salamat dahil hindi mo ako ginisa... naninikip pa rin ang tiyan ko at nanghihina ako. Parang hindi ko kayang humarap sa maraming tanong ngayon. |
| jomar.j_closing.1 | calm | I really appreciate you standing by me. Having one person treat me like a human being instead of a suspect helped so much. | Maraming salamat sa pag-alalay mo. Malaking ginhawa na may nakaintindi sa akin. |
| jomar.grounding.1 | grounding | The grass... the acacia trees... the fire truck... the white field lines... the people under the trees. | Ang damo... ang mga puno ng acacia... ang fire truck... ang puting linya ng field... ang mga tao sa ilalim ng puno. |
| jomar.grounding.2 | grounding | The grass under my hands. My shoes. The breeze. The sun on my neck. | Ang damo sa kamay ko. Ang sapatos ko. Ang hangin. Ang init ng araw sa batok ko. |
| jomar.grounding.3 | grounding | The alarm, farther now. The fire truck engine. Someone calling out names. | Ang alarm, malayo na. Ang makina ng fire truck. May tumatawag ng mga pangalan. |
| jomar.grounding.4 | grounding | A little smoke... and cut grass. | Kaunting usok... at bagong tabas na damo. |
| jomar.grounding.5 | grounding | (a long, slow breath) | (isang mahaba at mabagal na hinga) |

#### Bea Alonzo-Cruz (1st-year student)

| Line ID | Mood | English | Taglish |
|---|---|---|---|
| bea.b_approach | panicked | Make it stop, it's too loud! Don't touch me, please, everything is spinning! | Patigilin niyo, ang sakit sa tainga! Huwag niyo akong hawakan, umiikot ang paligid! |
| bea.b_escalated | overwhelmed | Stop grabbing me! I can't hear anything except the siren! | Huwag mo akong hawakan! Wala na akong marinig kundi yung sirena! |
| bea.b_middle | anxious | Okay... the ringing is quieter over here. Thank you for not grabbing me or shouting. My throat feels dry and my heart is still racing a little. | Okay... mas mahina na yung ingay dito. Salamat dahil hindi mo ako hinawakan o sinigawan. Tuyo lang lalamunan ko at mabilis pa konti tibok ng puso ko. |
| bea.b_closing.1 | calm | That sounds really good. Thank you for listening to what I actually needed. | Maganda po iyon. Salamat dahil pinakinggan mo ang kailangan ko. |
| bea.grounding.1 | grounding | The grass... the acacia trees... the fire truck... the white field lines... the people under the trees. | Ang damo... ang mga puno ng acacia... ang fire truck... ang puting linya ng field... ang mga tao sa ilalim ng puno. |
| bea.grounding.2 | grounding | The grass under my hands. My shoes. The breeze. The sun on my neck. | Ang damo sa kamay ko. Ang sapatos ko. Ang hangin. Ang init ng araw sa batok ko. |
| bea.grounding.3 | grounding | The alarm, farther now. The fire truck engine. Someone calling out names. | Ang alarm, malayo na. Ang makina ng fire truck. May tumatawag ng mga pangalan. |
| bea.grounding.4 | grounding | A little smoke... and cut grass. | Kaunting usok... at bagong tabas na damo. |
| bea.grounding.5 | grounding | (a long, slow breath) | (isang mahaba at mabagal na hinga) |
