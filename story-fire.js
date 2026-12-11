/* SayKventures FM: story data for "Science Wing Fire & Smoke Evacuation".
   Ported from the original SayKventures (Gemini) scenario "Science Wing Fire & Smoke Evacuation: Open Assembly Field".
   Dialogue, cues and triage feedback come from that game, with light edits for the FM style. People with
   talk: false have no conversation there, so in FM you look, make your call, then link them to help.
   Converted once from the Gemini version; edit the words here directly from now on.
   Pictures: every img name below is a placeholder until a matching file is added to img/ (see IMAGES.md).
   title: the beat's name in the Word script and the storyboard; the game does not show it. */
window.SKV.scenarios = window.SKV.scenarios || {};
window.SKV.scenarios.fire = {
  "scenario": {
    "id": "fire",
    "title": "Science Wing Fire & Smoke Evacuation",
    "sub": "Stockroom fire · Open Assembly Field",
    "clock": [
      10,
      25
    ],
    "look": "look-fire",
    "lookAlt": "The open assembly field after the Science Wing fire",
    "place": "Open Assembly Field",
    "spot": "field",
    "calm": "The field is calmer.",
    "needs": "The field still needs you.",
    "briefing": {
      "situation": "An electrical fault sparked smoke and flames in a Chemistry stockroom. Fire marshals contained the Science Wing, and everyone evacuated to the open green field while the alarms still echo.",
      "facts": [
        [
          "Time now",
          "10:25 AM, fifteen minutes after the alarm"
        ],
        [
          "Where",
          "The open green field, the assembly area"
        ],
        [
          "Hazard",
          "Smoke near the Science Wing. The alarms are still sounding"
        ],
        [
          "Buildings",
          "The Science Wing is cordoned off. No one goes back inside"
        ],
        [
          "Updates",
          "Fire marshals and medics are on site"
        ]
      ],
      "noticed": "Across the assembly field, four people catch your eye. Some may be hurt, some deeply shaken, and some may be coping well.",
      "aiNote": "Pictures for this scenario are still being made, so labelled placeholders stand in for now. When they arrive, they will be AI-generated to show the emotions and visual cues you may meet on the scene. Everyone here is fictional."
    },
    "teaches": [
      "Smoke exposure comes first. Soot, hoarseness and wheezing need a medic, even when someone says they are fine.",
      "Care is not an investigation. Leave questions about causes to the fire investigators.",
      "Respect space during sensory overload. Stay visible, avoid sudden touch, and move away from the noise together.",
      "Protect people from crowds and rumors. Offer a quiet place or a private talk with a counselor."
    ],
    "pings": [
      [
        26,
        34.5
      ],
      [
        78,
        36.7
      ]
    ]
  },
  "roleDesc": {
    "guard": "You helped clear the hallways when the fire alarm went off.",
    "faculty": "You led your class out of the building to the assembly field.",
    "admin": "You keep the head count and the emergency contact list.",
    "facilities": "You know every shaded spot, water station and exit around the field."
  },
  "stations": {
    "first_aid": {
      "desc": "Medics at the triage tent check smoke exposure, burns, breathing and other injuries."
    },
    "info_desk": {
      "desc": "Verified updates from the fire marshals, class and staff headcount, and phone charging."
    },
    "quiet_corner": {
      "desc": "The shaded trees at the edge of the field, away from the alarm and the crowd, with water and chairs."
    }
  },
  "tools": {
    "quiet_spot": {
      "react": "{Name} walks with you toward the shaded trees, away from the alarm and the crowd."
    }
  },
  "grounding": [
    {
      "ask": {
        "en": "Can you tell me five things you can see?",
        "tl": "Puwede po ba kayong magsabi ng limang bagay na nakikita niyo?"
      },
      "reply": {
        "en": "The grass... the acacia trees... the fire truck... the white field lines... the people under the trees.",
        "tl": "Ang damo... ang mga puno ng acacia... ang fire truck... ang puting linya ng field... ang mga tao sa ilalim ng puno."
      }
    },
    {
      "ask": {
        "en": "Four things you can feel right now?",
        "tl": "Apat na bagay na nararamdaman niyo ngayon?"
      },
      "reply": {
        "en": "The grass under my hands. My shoes. The breeze. The sun on my neck.",
        "tl": "Ang damo sa kamay ko. Ang sapatos ko. Ang hangin. Ang init ng araw sa batok ko."
      }
    },
    {
      "ask": {
        "en": "Three things you can hear?",
        "tl": "Tatlong bagay na naririnig niyo?"
      },
      "reply": {
        "en": "The alarm, farther now. The fire truck engine. Someone calling out names.",
        "tl": "Ang alarm, malayo na. Ang makina ng fire truck. May tumatawag ng mga pangalan."
      }
    },
    {
      "ask": {
        "en": "Two things you can smell?",
        "tl": "Dalawang bagay na naaamoy niyo?"
      },
      "reply": {
        "en": "A little smoke... and cut grass.",
        "tl": "Kaunting usok... at bagong tabas na damo."
      }
    },
    {
      "ask": {
        "en": "And one slow breath with me.",
        "tl": "At isang mahabang hinga, kasabay ko."
      },
      "reply": {
        "en": "(a long, slow breath)",
        "tl": "(isang mahaba at mabagal na hinga)"
      }
    }
  ],
  "people": [
    {
      "id": "nestor",
      "name": "Mang Nestor",
      "short": "Mang Nestor",
      "role": "Campus security guard",
      "tag": "Guard coughing by the fence",
      "seen": "Soot on his face, coughing hard",
      "pr": [
        "he",
        "him",
        "his"
      ],
      "color": "#D6E2F3",
      "pin": {
        "x": 26,
        "y": 34.5
      },
      "zoom": {
        "x": 26,
        "y": 42.5
      },
      "triage": "medical",
      "cues": [
        "Dark soot smudges around his nose and uniform collar after sweeping the hallway.",
        "Hoarse, raspy cough and faint wheezing while insisting, \"I'm fine, check the students!\"",
        "Pausing mid-sentence to catch his breath, hand braced on a fence post."
      ],
      "triageFb": {
        "medical": "Critical save! Soot around the nose, hoarseness, and wheezing are classic red flags of smoke inhalation. Even when duty-driven staff say \"I'm fine,\" medics MUST evaluate them immediately.",
        "pfa": "Look at his physical symptoms: soot around the airway, hoarse voice, and wheezing indicate urgent smoke inhalation, medical care comes first!",
        "coping": "Dangerous trap! Responders frequently minimize their own injuries out of duty. Soot and hoarseness require immediate medical triage."
      },
      "talk": false,
      "approach": "Mang Nestor waves you off between coughs and says he is fine. His voice is hoarse, and he keeps stopping to catch his breath.",
      "lateWhy": "Smoke exposure and wheezing should come first.",
      "stats": {
        "d": 70,
        "t": 40
      },
      "link": {
        "ideal": "first_aid",
        "ok": [],
        "why": "Soot around the nose, a hoarse voice and wheezing are red flags for smoke inhalation. Even when he says he is fine, a medic has to check him now."
      },
      "place": "Field fence",
      "shots": {
        "main": {
          "img": "nestor-scene",
          "fx": 50,
          "fy": 45,
          "place": "Field fence"
        }
      },
      "faces": [
        "anxious"
      ],
      "nodes": {}
    },
    {
      "id": "jomar",
      "name": "Jomar Reyes",
      "short": "Jomar",
      "role": "Lab technician",
      "tag": "Man on the curb with keys",
      "seen": "Head in his hands, gripping lab keys",
      "pr": [
        "he",
        "him",
        "his"
      ],
      "color": "#D6E2F3",
      "pin": {
        "x": 40,
        "y": 54.6
      },
      "zoom": {
        "x": 40,
        "y": 62.6
      },
      "triage": "pfa",
      "cues": [
        "Hunched on the field curb with his head in his hands, gripping lab keys tightly.",
        "Muttering, \"What if I left a circuit on? Everyone is going to blame me...\"",
        "Flinches and shrinks inward whenever faculty walk past."
      ],
      "triageFb": {
        "medical": "Jomar was outside when smoke began and has no physical injury or soot, his distress is intense guilt and fear of blame.",
        "pfa": "Correct! Staff involved near an incident often spiral into painful self-blame. Offer non-judgmental PFA without interrogating him.",
        "coping": "Jomar is visibly trembling and overwhelmed by shame, he needs supportive, non-interrogative PFA."
      },
      "stats": {
        "d": 74,
        "t": 22
      },
      "start": "j_approach",
      "link": {
        "ideal": "counselor",
        "ok": [
          "quiet_corner"
        ],
        "why": "Acute guilt and incident-related shock benefit from a quiet, judgment-free space and a warm check-in with a guidance counselor."
      },
      "place": "Field curb",
      "shots": {
        "anxious": {
          "img": "jomar-anxious",
          "fx": 50,
          "fy": 42,
          "place": "Field curb"
        },
        "overwhelmed": {
          "img": "jomar-overwhelmed",
          "fx": 50,
          "fy": 42,
          "place": "Field curb"
        },
        "calm": {
          "img": "jomar-calm",
          "fx": 50,
          "fy": 42,
          "place": "Shade by the field"
        }
      },
      "faces": [
        "anxious",
        "overwhelmed",
        "calm"
      ],
      "esc": {
        "shot": "overwhelmed",
        "face": "overwhelmed",
        "title": "Jomar walked away",
        "text": "He pockets his keys and walks off alone, head down. A counselor is now following up with him."
      },
      "escFrom": [
        "j_escalated"
      ],
      "nodes": {
        "j_approach": {
          "title": "I ruined the whole wing",
          "face": "anxious",
          "shot": "anxious",
          "note": "Jomar stares down at his lab keys, trembling as fire trucks idle nearby.",
          "say": {
            "en": "I locked that stockroom an hour ago... what if I missed a faulty socket? Everyone's staring at me, I ruined the whole wing!",
            "tl": "Ako nag-lock ng stockroom isang oras ang nakalipas... paano kung may nakaligtaan akong saksakan? Lahat nakatingin sa akin, kasalanan ko ito!"
          },
          "tools": [
            "quiet_spot",
            "water",
            "silence"
          ],
          "choices": [
            {
              "id": "j1_good",
              "good": true,
              "label": "Non-judgmental presence",
              "d": -20,
              "t": 26,
              "next": "j_middle",
              "say": {
                "en": "Jomar, {ROLE_INTRO} I'm not here to investigate or blame you, fire investigators handle causes later. Right now I just want to make sure you're okay. Want to sit in the shade away from the crowd?",
                "tl": "Jomar, {ROLE_INTRO} Hindi ako nandito para mag-imbestiga o manisi, trabaho ng fire investigators iyon mamaya. Ang mahalaga ngayon ay ligtas ka. Gusto mo bang umupo muna sa lilim malayo sa tao?"
              },
              "fb": "Clearly separating PFA care from incident investigation lifts immediate fear and builds deep trust."
            },
            {
              "id": "j1_bad_interrogate",
              "label": "Interrogating during distress",
              "d": 24,
              "t": -24,
              "next": "j_escalated",
              "say": {
                "en": "Be honest with me right now: did you unplug the incubator and sign the safety log before leaving?",
                "tl": "Maging tapat ka nga ngayon: binunot mo ba ang incubator at pumirma ka ba sa safety log bago ka umalis?"
              },
              "fb": "Turning PFA into a fact-finding interrogation spikes shame and triggers emotional withdrawal."
            }
          ]
        },
        "j_escalated": {
          "title": "Even you think it's my fault",
          "face": "overwhelmed",
          "shot": "overwhelmed",
          "note": "Jomar grips his knees tightly and pulls away, eyes reddening.",
          "say": {
            "en": "See? Even you think it's my fault! Please just leave me alone...",
            "tl": "Kita mo na? Pati ikaw iniisip na kasalanan ko! Iwanan mo na lang muna ako..."
          },
          "tools": [
            "silence",
            "water",
            "quiet_spot"
          ],
          "choices": [
            {
              "id": "j_esc_good",
              "good": true,
              "label": "Apology and clear support role",
              "d": -24,
              "t": 24,
              "next": "j_middle",
              "say": {
                "en": "I'm really sorry, Jomar, asking that was unfair and not my role. Nobody has blamed you, and everyone evacuated safely. Let's just step into the shade and catch our breath.",
                "tl": "Pasensya na talaga, Jomar, mali na tinanong ko iyon. Walang naninisi sa iyo, at ligtas na nakalabas ang lahat. Puwede tayong maupo muna sa lilim para makahinga ka."
              },
              "fb": "Apologizing promptly and clarifying that your only role is human care helps repair safety."
            }
          ]
        },
        "j_middle": {
          "title": "Thanks for not grilling me",
          "face": "anxious",
          "shot": "anxious",
          "note": "Jomar loosens his grip on the keys and exhales heavily.",
          "say": {
            "en": "Thanks for not grilling me... my stomach is still in knots and I feel exhausted. I don't think I can face a crowd of questions right now.",
            "tl": "Salamat dahil hindi mo ako ginisa... naninikip pa rin ang tiyan ko at nanghihina ako. Parang hindi ko kayang humarap sa maraming tanong ngayon."
          },
          "tools": [
            "water",
            "grounding"
          ],
          "choices": [
            {
              "id": "j2_good",
              "good": true,
              "label": "Protective rest and support",
              "d": -18,
              "t": 20,
              "next": "j_closing",
              "say": {
                "en": "You don't have to face any crowd right now. Let's walk over to the Quiet Rest Corner or check in privately with our campus counselor so you can decompress first.",
                "tl": "Hindi mo kailangang humarap sa kahit kanino ngayon. Samahan kita sa Quiet Rest Corner o sa campus counselor para makapagpahinga ka nang tahimik."
              },
              "fb": "Shielding a shaken staff member from rumor/crowds and offering private counselor support protects wellbeing."
            }
          ]
        },
        "j_closing": {
          "title": "Like a human being",
          "end": true,
          "variants": [
            {
              "face": "calm",
              "shot": "calm",
              "note": "Jomar pockets his keys and stands up more steadily.",
              "say": {
                "en": "I really appreciate you standing by me. Having one person treat me like a human being instead of a suspect helped so much.",
                "tl": "Maraming salamat sa pag-alalay mo. Malaking ginhawa na may nakaintindi sa akin."
              }
            }
          ]
        }
      }
    },
    {
      "id": "bea",
      "name": "Bea Alonzo-Cruz",
      "short": "Bea",
      "role": "1st-year student",
      "tag": "Student covering her ears",
      "seen": "Hands over her ears, rocking",
      "pr": [
        "she",
        "her",
        "her"
      ],
      "color": "#D6E2F3",
      "pin": {
        "x": 78,
        "y": 36.7
      },
      "zoom": {
        "x": 78,
        "y": 44.7
      },
      "triage": "pfa",
      "cues": [
        "Sitting on the grass near the loud fire alarm speaker, hands clamped tightly over both ears.",
        "Rocking back and forth with eyes squeezed shut, breathing fast.",
        "Flinches sharply when a classmate taps her shoulder unexpectedly."
      ],
      "triageFb": {
        "medical": "Bea was on the ground floor away from smoke and has no burns or wheezing, she is experiencing severe sensory overload.",
        "pfa": "Spot on! Loud alarms and startling touch trigger sensory overwhelm. Approach visibly from the front, lower noise, and avoid sudden touch.",
        "coping": "Bea is covering her ears, rocking, and shutting out her surroundings due to acute sensory panic, she needs gentle PFA."
      },
      "stats": {
        "d": 78,
        "t": 20
      },
      "start": "b_approach",
      "link": {
        "ideal": "quiet_corner",
        "ok": [
          "counselor"
        ],
        "why": "Moving Bea away from sirens into the quiet rest corner with drinking water directly addresses sensory overload."
      },
      "place": "Beside the alarm speaker",
      "shots": {
        "panicked": {
          "img": "bea-panicked",
          "fx": 50,
          "fy": 42,
          "place": "Beside the alarm speaker"
        },
        "overwhelmed": {
          "img": "bea-overwhelmed",
          "fx": 50,
          "fy": 42,
          "place": "Beside the alarm speaker"
        },
        "anxious": {
          "img": "bea-anxious",
          "fx": 50,
          "fy": 42,
          "place": "Quiet trees at the back"
        },
        "calm": {
          "img": "bea-calm",
          "fx": 50,
          "fy": 42,
          "place": "Quiet trees at the back"
        }
      },
      "faces": [
        "panicked",
        "overwhelmed",
        "anxious",
        "calm"
      ],
      "esc": {
        "shot": "overwhelmed",
        "face": "overwhelmed",
        "title": "Bea ran off",
        "text": "She bolts across the field, hands still over her ears. A marshal is now walking with her."
      },
      "escFrom": [
        "b_escalated"
      ],
      "nodes": {
        "b_approach": {
          "title": "Make it stop",
          "face": "panicked",
          "shot": "panicked",
          "note": "Fire alarms echo across the field. Bea presses her palms hard against her ears.",
          "say": {
            "en": "Make it stop, it's too loud! Don't touch me, please, everything is spinning!",
            "tl": "Patigilin niyo, ang sakit sa tainga! Huwag niyo akong hawakan, umiikot ang paligid!"
          },
          "tools": [
            "quiet_spot",
            "breathing",
            "grounding"
          ],
          "choices": [
            {
              "id": "b1_good",
              "good": true,
              "label": "Respecting space and reducing noise",
              "d": -20,
              "t": 24,
              "next": "b_middle",
              "say": {
                "en": "Hi Bea, {ROLE_INTRO} I won't touch you, I'm staying right in front where you can see me. The alarm is really piercing here. When you're ready, we can move together to those quiet trees further back.",
                "tl": "Hi Bea, {ROLE_INTRO} Hindi kita hahawakan, dito lang ako sa harap kung saan mo ako nakikita. Sobrang sakit talaga sa tainga ng sirena dito. Pag handa ka na, lipat tayo sa tahimik na lilim doon sa malayo."
              },
              "fb": "Respecting physical boundaries (no startling touch), staying visible, and reducing noise are essential for sensory overload."
            },
            {
              "id": "b1_bad_touch",
              "label": "Startling touch and info overload",
              "d": 22,
              "t": -24,
              "next": "b_escalated",
              "say": {
                "en": "(Firmly grab her shoulders) Hey! Look at me, listen to all the evacuation announcements right now!",
                "tl": "(Hawakan nang mahigpit ang balikat niya) Hoy! Tumingin ka sa akin, makinig ka sa lahat ng announcements ngayon!"
              },
              "fb": "Grabbing someone who is in sensory overload or flooding them with instructions worsens panic."
            }
          ]
        },
        "b_escalated": {
          "title": "Stop grabbing me",
          "face": "overwhelmed",
          "shot": "overwhelmed",
          "note": "Bea curls tighter and pulls back, crying through rapid breaths.",
          "say": {
            "en": "Stop grabbing me! I can't hear anything except the siren!",
            "tl": "Huwag mo akong hawakan! Wala na akong marinig kundi yung sirena!"
          },
          "tools": [
            "quiet_spot",
            "breathing",
            "grounding"
          ],
          "choices": [
            {
              "id": "b_esc_good",
              "good": true,
              "label": "Immediate space and safety",
              "d": -22,
              "t": 24,
              "next": "b_middle",
              "say": {
                "en": "I'm stepping back right now, hands off, you're safe. Take your time. Whenever you want, just follow me slowly away from the speaker.",
                "tl": "Aatras ako ngayon, hindi kita hahawakan, ligtas ka. Huwag kang magmadali. Pag kaya mo na, sunod ka lang nang dahan-dahan palayo sa speaker."
              },
              "fb": "Stepping back immediately and restoring personal control lets an overwhelmed student decompress safely."
            }
          ]
        },
        "b_middle": {
          "title": "Quieter over here",
          "face": "anxious",
          "shot": "anxious",
          "note": "Further from the alarms, Bea lowers her hands slowly from her ears.",
          "say": {
            "en": "Okay... the ringing is quieter over here. Thank you for not grabbing me or shouting. My throat feels dry and my heart is still racing a little.",
            "tl": "Okay... mas mahina na yung ingay dito. Salamat dahil hindi mo ako hinawakan o sinigawan. Tuyo lang lalamunan ko at mabilis pa konti tibok ng puso ko."
          },
          "tools": [
            "water",
            "breathing"
          ],
          "choices": [
            {
              "id": "b2_good",
              "good": true,
              "label": "Sensory-safe next step",
              "d": -18,
              "t": 18,
              "next": "b_closing",
              "say": {
                "en": "You did great walking over here. Let's get you a bottle of water at the Quiet Rest Corner so you can sit peacefully until the alarms are shut off.",
                "tl": "Ang galing mo dahil nakalakad ka rito. Kuha tayo ng tubig sa Quiet Rest Corner para makaupo ka nang payapa hanggang mamatay ang sirena."
              },
              "fb": "Offering hydration and a low-stimulation rest corner completes gentle stabilization."
            }
          ]
        },
        "b_closing": {
          "title": "What I actually needed",
          "end": true,
          "variants": [
            {
              "face": "calm",
              "shot": "calm",
              "note": "Bea nods with a relaxed posture and steady breathing.",
              "say": {
                "en": "That sounds really good. Thank you for listening to what I actually needed.",
                "tl": "Maganda po iyon. Salamat dahil pinakinggan mo ang kailangan ko."
              }
            }
          ]
        }
      }
    },
    {
      "id": "grace",
      "name": "Ms. Grace",
      "short": "Ms. Grace",
      "role": "Biology instructor",
      "tag": "Teacher with a class roster",
      "seen": "Calm, checking her roster",
      "pr": [
        "she",
        "her",
        "her"
      ],
      "color": "#D6E2F3",
      "pin": {
        "x": 64,
        "y": 55.8
      },
      "zoom": {
        "x": 64,
        "y": 63.8
      },
      "triage": "coping",
      "cues": [
        "Calmly checking off her class roster in the shade away from the smoke.",
        "Speaking in an even voice while reminding students to drink water.",
        "No signs of physical symptoms, disorientation, or panic."
      ],
      "triageFb": {
        "medical": "Ms. Grace has no smoke exposure or medical symptoms.",
        "pfa": "Ms. Grace is steady, clear-headed, and managing her class well, no active PFA intervention needed.",
        "coping": "Correct! Recognizing adaptive coping keeps campus response resources focused where they matter most."
      },
      "talk": false,
      "approach": "Ms. Grace looks up from her roster and tells you her whole class is here. She has already reminded everyone to drink water.",
      "stats": {
        "d": 25,
        "t": 60
      },
      "link": {
        "ideal": "none",
        "ok": [],
        "why": "She is coping well and caring for her class. A short check-in is enough: thank her and tell her where help is."
      },
      "place": "Shade by the field",
      "shots": {
        "main": {
          "img": "grace-scene",
          "fx": 50,
          "fy": 45,
          "place": "Shade by the field"
        }
      },
      "faces": [
        "calm"
      ],
      "nodes": {}
    }
  ]
};
