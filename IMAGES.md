# Pictures still needed

The typhoon and fire scenarios run with labelled placeholders. Their director's storyboards (`script/SayKventures-FM-Storyboard-Typhoon.docx` and `-Fire.docx`) have an image prompt for each scene picture, under Pictures to make first. Add each picture to `img/` as a `.webp` file with the name below and it replaces its placeholder on the next load, with no code change. Keep each person in the middle third of the frame, since phones crop the sides.

When a Look picture arrives, update each person's `pin` and `zoom` in `story-typhoon.js` or `story-fire.js` to where they stand in it (in percent of the picture), and the scenario's `pings`, the two pulsing markers on the home photo. Scene pictures use `fx` and `fy` for the point the camera leans in to, usually the person's face.

## Super Typhoon & Flash Flood

| File | What it shows |
|---|---|
| `img/look-typhoon.webp` | Wide scene for Look. Heavy monsoon rains have flooded the street outside the Main Gate, stranding students and staff inside the elevated campus gymnasium. All four people visible at their spots. 1200 by 896. |
| `img/seen-toby.webp` | Toby Lim as first seen from a distance: soaked, shivering and wheezing. Portrait crop, 3:4. |
| `img/toby-scene.webp` | Toby Lim (Grade 11 student), panicked. Setting: Gym doorway. Soaked to the bone and shivering violently near the gym doorway. Scene photo, 16:9, person in the middle third. |
| `img/p-toby-panicked.webp` | Toby Lim, face close-up, panicked. Square. |
| `img/seen-roberto.webp` | Mang Roberto as first seen from a distance: soaked, pacing and shouting. Portrait crop, 3:4. |
| `img/roberto-angry.webp` | Mang Roberto, angry. Setting: Main Gate awning. Rain lashes behind the gate. Mang Roberto raises his voice, gripping his umbrella. Scene photo, 16:9, person in the middle third. |
| `img/p-roberto-angry.webp` | Mang Roberto, face close-up, angry. Square. |
| `img/roberto-anxious.webp` | Mang Roberto, anxious. Setting: Dry porch by the gate. Mang Roberto lowers his umbrella and lets out a long, exhausted breath. Scene photo, 16:9, person in the middle third. |
| `img/p-roberto-anxious.webp` | Mang Roberto, face close-up, anxious. Square. |
| `img/roberto-calm.webp` | Mang Roberto, calm. Setting: Dry porch by the gate. Mang Roberto nods steadily, visibly relieved. Scene photo, 16:9, person in the middle third. |
| `img/p-roberto-calm.webp` | Mang Roberto, face close-up, calm. Square. |
| `img/seen-liza.webp` | Ate Liza as first seen from a distance: crying quietly, holding a dead phone. Portrait crop, 3:4. |
| `img/liza-anxious.webp` | Ate Liza, anxious. Setting: Back gym stairs. Ate Liza quickly wipes her eyes when she notices you approaching on the steps. Scene photo, 16:9, person in the middle third. |
| `img/p-liza-anxious.webp` | Ate Liza, face close-up, anxious. Square. |
| `img/liza-overwhelmed.webp` | Ate Liza, overwhelmed. Setting: Back gym stairs. Ate Liza hugs her knees tightly, her shoulders shaking with quiet sobs. Scene photo, 16:9, person in the middle third. |
| `img/p-liza-overwhelmed.webp` | Ate Liza, face close-up, overwhelmed. Square. |
| `img/liza-calm.webp` | Ate Liza, calm. Setting: Back gym stairs. Ate Liza stands up with noticeably lighter shoulders. Scene photo, 16:9, person in the middle third. |
| `img/p-liza-calm.webp` | Ate Liza, face close-up, calm. Square. |
| `img/seen-dante.webp` | Sir Dante as first seen from a distance: wet and tired, but steady. Portrait crop, 3:4. |
| `img/dante-scene.webp` | Sir Dante (PE coach and admin marshal), calm. Setting: Inside the gym. Looks wet and tired, yet calmly organizing dry mats inside the gym. Scene photo, 16:9, person in the middle third. |
| `img/p-dante-calm.webp` | Sir Dante, face close-up, calm. Square. |

## Science Wing Fire & Smoke Evacuation

| File | What it shows |
|---|---|
| `img/look-fire.webp` | Wide scene for Look. An electrical fault sparked smoke and flames in a Chemistry stockroom. Fire marshals contained the wing and everyone evacuated to the open green field while alarms still echo. All four people visible at their spots. 1200 by 896. |
| `img/seen-nestor.webp` | Mang Nestor as first seen from a distance: soot on his face, coughing hard. Portrait crop, 3:4. |
| `img/nestor-scene.webp` | Mang Nestor (Campus security guard), anxious. Setting: Field fence. Dark soot smudges around his nose and uniform collar after sweeping the hallway. Scene photo, 16:9, person in the middle third. |
| `img/p-nestor-anxious.webp` | Mang Nestor, face close-up, anxious. Square. |
| `img/seen-jomar.webp` | Jomar Reyes as first seen from a distance: head in his hands, gripping lab keys. Portrait crop, 3:4. |
| `img/jomar-anxious.webp` | Jomar Reyes, anxious. Setting: Field curb. Jomar stares down at his lab keys, trembling as fire trucks idle nearby. Scene photo, 16:9, person in the middle third. |
| `img/p-jomar-anxious.webp` | Jomar Reyes, face close-up, anxious. Square. |
| `img/jomar-overwhelmed.webp` | Jomar Reyes, overwhelmed. Setting: Field curb. Jomar grips his knees tightly and pulls away, eyes reddening. Scene photo, 16:9, person in the middle third. |
| `img/p-jomar-overwhelmed.webp` | Jomar Reyes, face close-up, overwhelmed. Square. |
| `img/jomar-calm.webp` | Jomar Reyes, calm. Setting: Shade by the field. Jomar pockets his keys and stands up more steadily. Scene photo, 16:9, person in the middle third. |
| `img/p-jomar-calm.webp` | Jomar Reyes, face close-up, calm. Square. |
| `img/seen-bea.webp` | Bea Alonzo-Cruz as first seen from a distance: hands over her ears, rocking. Portrait crop, 3:4. |
| `img/bea-panicked.webp` | Bea Alonzo-Cruz, panicked. Setting: Beside the alarm speaker. Fire alarms echo across the field. Bea presses her palms hard against her ears. Scene photo, 16:9, person in the middle third. |
| `img/p-bea-panicked.webp` | Bea Alonzo-Cruz, face close-up, panicked. Square. |
| `img/bea-overwhelmed.webp` | Bea Alonzo-Cruz, overwhelmed. Setting: Beside the alarm speaker. Bea curls tighter and pulls back, crying through rapid breaths. Scene photo, 16:9, person in the middle third. |
| `img/p-bea-overwhelmed.webp` | Bea Alonzo-Cruz, face close-up, overwhelmed. Square. |
| `img/bea-anxious.webp` | Bea Alonzo-Cruz, anxious. Setting: Quiet trees at the back. Further from the alarms, Bea lowers her hands slowly from her ears. Scene photo, 16:9, person in the middle third. |
| `img/p-bea-anxious.webp` | Bea Alonzo-Cruz, face close-up, anxious. Square. |
| `img/bea-calm.webp` | Bea Alonzo-Cruz, calm. Setting: Quiet trees at the back. Bea nods with a relaxed posture and steady breathing. Scene photo, 16:9, person in the middle third. |
| `img/p-bea-calm.webp` | Bea Alonzo-Cruz, face close-up, calm. Square. |
| `img/seen-grace.webp` | Ms. Grace as first seen from a distance: calm, checking her roster. Portrait crop, 3:4. |
| `img/grace-scene.webp` | Ms. Grace (Biology instructor), calm. Setting: Shade by the field. Calmly checking off her class roster in the shade away from the smoke. Scene photo, 16:9, person in the middle third. |
| `img/p-grace-calm.webp` | Ms. Grace, face close-up, calm. Square. |
