/* SayKventures FM: story data for "Super Typhoon & Flash Flood".
   Ported from the original SayKventures (Gemini) scenario "Super Typhoon & Flash Flood: Main Gate & Gym Shelter".
   Dialogue, cues and triage feedback come from that game, with light edits for the FM style. People with
   talk: false have no conversation there, so in FM you look, make your call, then link them to help.
   Converted once from the Gemini version; edit the words here directly from now on.
   Pictures: every img name below is a placeholder until a matching file is added to img/ (see IMAGES.md).
   title: the beat's name in the Word script and the storyboard; the game does not show it. */
window.SKV.scenarios = window.SKV.scenarios || {};
window.SKV.scenarios.typhoon = {
  "scenario": {
    "id": "typhoon",
    "title": "Super Typhoon & Flash Flood",
    "sub": "Flash flood at the Main Gate · Gym shelter",
    "clock": [
      15,
      40
    ],
    "look": "look-typhoon",
    "lookAlt": "The Main Gate and the gym shelter during the flash flood",
    "place": "Main Gate and Gym",
    "spot": "gym",
    "calm": "The gym is calmer.",
    "needs": "The gym still needs you.",
    "briefing": {
      "situation": "Heavy monsoon rains from a super typhoon have flooded the street outside the Main Gate. Students and staff are stranded inside the elevated campus gymnasium, the designated dry shelter.",
      "facts": [
        [
          "Time now",
          "3:40 PM, during the heaviest rain"
        ],
        [
          "Where",
          "The Main Gate awning and the gym stairs"
        ],
        [
          "Hazard",
          "Knee-deep floodwater outside the gate"
        ],
        [
          "Shelter",
          "The elevated gym is dry and open"
        ],
        [
          "Updates",
          "Phones are dying. The emergency radio desk relays news"
        ]
      ],
      "noticed": "Near the gate awning and the gym stairs, four people catch your eye. Some may be hurt, some deeply shaken, and some may be coping well.",
      "aiNote": "Pictures for this scenario are still being made, so labelled placeholders stand in for now. When they arrive, they will be AI-generated to show the emotions and visual cues you may meet on the scene. Everyone here is fictional."
    },
    "teaches": [
      "Breathing problems come first. Wheezing, bluish lips and an empty inhaler mean the medics, now.",
      "Anger often hides fear. Do not argue back. Connect around what the person wants most: knowing their child is safe.",
      "Staff are survivors too. Give colleagues permission to pause, and help them reach their family.",
      "Link to real information. A verified headcount, a radio or a charger calms worry faster than reassurance."
    ],
    "pings": [
      [
        45,
        35.6
      ],
      [
        66,
        33.4
      ]
    ]
  },
  "roleDesc": {
    "guard": "You were posted at the Main Gate when the floodwater started rising.",
    "faculty": "You moved your class into the gym when the rain got worse.",
    "admin": "You keep the head count and the emergency radio log.",
    "facilities": "You know where the dry rooms, towels and drinking water are."
  },
  "stations": {
    "first_aid": {
      "desc": "First aiders and the campus nurse check breathing, chills, cuts and dizziness."
    },
    "info_desk": {
      "desc": "Verified flood updates, class and staff headcount by emergency radio, and phone charging."
    },
    "quiet_corner": {
      "desc": "A dry, quiet corner of the gym away from the crowd, with water, chairs and dry towels."
    }
  },
  "tools": {
    "quiet_spot": {
      "react": "{Name} walks with you to a drier, quieter corner, away from the crowd at the doors."
    }
  },
  "grounding": [
    {
      "ask": {
        "en": "Can you tell me five things you can see?",
        "tl": "Puwede po ba kayong magsabi ng limang bagay na nakikita niyo?"
      },
      "reply": {
        "en": "The gym lights... the stacked mats... the radio table... the rain on the windows... the kids by the bleachers.",
        "tl": "Ang ilaw ng gym... ang mga nakapatong na mat... ang mesa ng radyo... ang ulan sa bintana... ang mga bata sa bleachers."
      }
    },
    {
      "ask": {
        "en": "Four things you can feel right now?",
        "tl": "Apat na bagay na nararamdaman niyo ngayon?"
      },
      "reply": {
        "en": "The cold step under me. My damp uniform. The phone in my hand. My slippers.",
        "tl": "Ang malamig na hagdan. Ang basa kong uniporme. Ang phone sa kamay ko. Ang tsinelas ko."
      }
    },
    {
      "ask": {
        "en": "Three things you can hear?",
        "tl": "Tatlong bagay na naririnig niyo?"
      },
      "reply": {
        "en": "The rain on the roof. The radio. People talking softly.",
        "tl": "Ang ulan sa bubong. Ang radyo. Mga taong mahinang nag-uusap."
      }
    },
    {
      "ask": {
        "en": "Two things you can smell?",
        "tl": "Dalawang bagay na naaamoy niyo?"
      },
      "reply": {
        "en": "Wet floors... and floor cleaner.",
        "tl": "Basang sahig... at floor cleaner."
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
      "id": "toby",
      "name": "Toby Lim",
      "short": "Toby",
      "role": "Grade 11 student",
      "tag": "Student by the gym doors",
      "seen": "Soaked, shivering and wheezing",
      "pr": [
        "he",
        "him",
        "his"
      ],
      "color": "#D6E2F3",
      "pin": {
        "x": 66,
        "y": 33.4
      },
      "zoom": {
        "x": 66,
        "y": 41.4
      },
      "triage": "medical",
      "cues": [
        "Soaked to the bone and shivering violently near the gym doorway.",
        "Audible wheezing on every exhale; lips look slightly bluish.",
        "Empty asthma inhaler lying on his lap; struggling to finish a two-word sentence."
      ],
      "triageFb": {
        "medical": "Excellent triage! Audible wheezing, bluish lips, and an empty inhaler signal an acute asthma emergency plus cold shock, get him to the first aid station immediately!",
        "pfa": "Look closely at Toby's physical red flags: audible wheezing, bluish lips, and an empty inhaler require urgent medical treatment before PFA.",
        "coping": "Urgent miss! Difficulty speaking with audible wheezing and bluish lips is a medical emergency requiring nurses immediately."
      },
      "talk": false,
      "approach": "You crouch beside Toby and keep your voice low. He can only get out two words at a time between wheezes, and his inhaler is empty.",
      "lateWhy": "Wheezing and bluish lips should come first.",
      "stats": {
        "d": 70,
        "t": 40
      },
      "link": {
        "ideal": "first_aid",
        "ok": [],
        "why": "Wheezing, bluish lips and an empty inhaler, on top of cold shock, mean an asthma emergency. Walk him to the first aid station now and tell the medics about the inhaler."
      },
      "place": "Gym doorway",
      "shots": {
        "main": {
          "img": "toby-scene",
          "fx": 50,
          "fy": 45,
          "place": "Gym doorway"
        }
      },
      "faces": [
        "panicked"
      ],
      "nodes": {}
    },
    {
      "id": "roberto",
      "name": "Mang Roberto",
      "short": "Mang Roberto",
      "role": "Parent at the Main Gate",
      "tag": "Man shouting at the gate",
      "seen": "Soaked, pacing and shouting",
      "pr": [
        "he",
        "him",
        "his"
      ],
      "color": "#D6E2F3",
      "pin": {
        "x": 24,
        "y": 50.2
      },
      "zoom": {
        "x": 24,
        "y": 58.2
      },
      "triage": "pfa",
      "cues": [
        "Waded through knee-deep floodwater; pacing under the gate awning shouting at staff.",
        "Jaw clenched, waving a broken umbrella while demanding to enter the wet courtyard.",
        "Voice cracks with terror whenever he mentions his Grade 8 daughter, Rica."
      ],
      "triageFb": {
        "medical": "Mang Roberto is wet and exhausted, but shows no acute injury or medical emergency, his shouting is driven by intense parental fear.",
        "pfa": "Right call! Fear often shows up as anger during disasters. Non-defensive PFA de-escalation keeps everyone safe and helps him reunite calmly.",
        "coping": "Mang Roberto is highly agitated and at risk of rushing into unsafe flooded corridors, he needs calm de-escalation now."
      },
      "stats": {
        "d": 82,
        "t": 15
      },
      "start": "r_approach",
      "link": {
        "ideal": "info_desk",
        "ok": [
          "quiet_corner"
        ],
        "why": "Guiding Mang Roberto to the Info and Headcount Desk gives him verified confirmation of his daughter's dry room inside the gym while keeping gate safety intact."
      },
      "place": "Main Gate awning",
      "shots": {
        "angry": {
          "img": "roberto-angry",
          "fx": 50,
          "fy": 42,
          "place": "Main Gate awning"
        },
        "anxious": {
          "img": "roberto-anxious",
          "fx": 50,
          "fy": 42,
          "place": "Dry porch by the gate"
        },
        "calm": {
          "img": "roberto-calm",
          "fx": 50,
          "fy": 42,
          "place": "Dry porch by the gate"
        }
      },
      "faces": [
        "angry",
        "anxious",
        "calm"
      ],
      "esc": {
        "shot": "angry",
        "face": "angry",
        "title": "Mang Roberto pushed past you",
        "text": "He storms back toward the flooded gate, shouting into the rain. A marshal and a counselor are now with him."
      },
      "escFrom": [
        "r_escalated"
      ],
      "nodes": {
        "r_approach": {
          "title": "Why won't anyone let me in?",
          "face": "angry",
          "shot": "angry",
          "note": "Rain lashes behind the gate. Mang Roberto raises his voice, gripping his umbrella.",
          "say": {
            "en": "Why won't anyone let me inside?! My daughter Rica is in Grade 8 and nobody is answering the school phone! Are you just going to stand there?!",
            "tl": "Bakit ayaw niyo akong papasukin?! Nasa Grade 8 ang anak kong si Rica at walang sumasagot sa telepono ng school! Tatayo lang ba kayo diyan?!"
          },
          "tools": [
            "quiet_spot",
            "water",
            "silence"
          ],
          "choices": [
            {
              "id": "r1_good",
              "good": true,
              "label": "Non-defensive validation",
              "d": -20,
              "t": 25,
              "next": "r_middle",
              "say": {
                "en": "Sir, {ROLE_INTRO} I hear how worried you are about Rica after wading through this flood. Let's step out of the rain right under this dry porch so I can check her section log with you.",
                "tl": "Sir, {ROLE_INTRO} Ramdam ko po kung gaano kayo nag-aalala kay Rica lalo't lumusong pa kayo sa baha. Silong muna po tayo dito sa tuyo para ma-check natin nang sabay ang section niya."
              },
              "fb": "Acknowledging the love and fear beneath his anger, without arguing back, instantly lowers defensive tension."
            },
            {
              "id": "r1_bad_power",
              "label": "Power struggle escalation",
              "d": 20,
              "t": -25,
              "next": "r_escalated",
              "say": {
                "en": "Lower your voice right now, Sir! If you keep shouting at staff, I won't help you look for your daughter!",
                "tl": "Hinaan niyo boses niyo ngayon din, Sir! Kapag sumigaw pa kayo sa staff, hindi ko kayo tutulungan hanapin ang anak niyo!"
              },
              "fb": "Matching anger with threats or authority battles triggers escalation and puts both responder and parent at risk."
            }
          ]
        },
        "r_escalated": {
          "title": "Don't lecture me",
          "face": "angry",
          "shot": "angry",
          "note": "Mang Roberto steps forward, flushed and breathing heavily.",
          "say": {
            "en": "Don't lecture me about my tone when my kid is stuck in a typhoon! Just tell me where Grade 8 is!",
            "tl": "Huwag niyo akong pangaralan habang stranded ang anak ko sa bagyo! Sabihin niyo na lang kung nasaan ang Grade 8!"
          },
          "tools": [
            "silence",
            "quiet_spot",
            "water"
          ],
          "choices": [
            {
              "id": "r_esc_good",
              "good": true,
              "label": "De-escalate and align goal",
              "d": -24,
              "t": 26,
              "next": "r_middle",
              "say": {
                "en": "You're right, Sir, you're a father trying to make sure your child is safe, and I shouldn't have argued. I want to help you confirm Rica is okay right now. Come with me out of the rain.",
                "tl": "Tama po kayo, Sir, magulang kayong nag-aalala sa anak at hindi ako dapat nakipagtalo. Gusto ko pong makita niyo agad na ligtas si Rica. Halika po dito sa tuyo."
              },
              "fb": "Dropping defensiveness and aligning around the shared goal (his child's safety) dissolves anger quickly."
            },
            {
              "id": "r_esc_bad",
              "label": "Shaming comparison",
              "d": 20,
              "t": -20,
              "next": "r_escalated",
              "say": {
                "en": "Other parents are waiting patiently, why can't you follow simple rules like everyone else?",
                "tl": "Yung ibang magulang marunong maghintay, bakit hindi kayo marunong sumunod sa patakaran?"
              },
              "fb": "Comparing a frightened parent unfavorably to others escalates hostility and destroys rapport."
            }
          ]
        },
        "r_middle": {
          "title": "Sorry for yelling",
          "face": "anxious",
          "shot": "anxious",
          "note": "Mang Roberto lowers his umbrella and lets out a long, exhausted breath.",
          "say": {
            "en": "Sorry for yelling... the water rose so fast on our street and my phone died. I just need to know Rica's class is dry and accounted for.",
            "tl": "Pasensya na sa pagsigaw ko... ang bilis tumaas ng tubig sa amin tapos namatay pa ang phone ko. Gusto ko lang makita na tuyo at kumpleto ang klase ni Rica."
          },
          "tools": [
            "water",
            "silence"
          ],
          "choices": [
            {
              "id": "r2_good",
              "good": true,
              "label": "Practical verified next step",
              "d": -18,
              "t": 20,
              "next": "r_closing",
              "say": {
                "en": "No need to apologize, Sir, anyone would be terrified. Let's walk to the Info and Headcount Desk inside the dry gym so you can verify Rica's room log and grab a dry towel.",
                "tl": "Ayos lang po iyon, Sir, kahit sino kakabahan sa ganitong bagyo. Samahan ko po kayo sa Info and Headcount Desk sa loob ng gym para ma-verify ang kuwarto ni Rica at makakuha ng tuyong tuwalya."
              },
              "fb": "Pairing practical relief (dry shelter) with verified headcount information turns fear into calm cooperation."
            }
          ]
        },
        "r_closing": {
          "title": "Lead the way",
          "end": true,
          "variants": [
            {
              "face": "calm",
              "shot": "calm",
              "note": "Mang Roberto nods steadily, visibly relieved.",
              "say": {
                "en": "Thank you for staying patient with me. Lead the way, I will follow you calmly.",
                "tl": "Salamat sa pasensya mo sa akin. Mauna ka na, susunod ako nang maayos."
              }
            }
          ]
        }
      }
    },
    {
      "id": "liza",
      "name": "Ate Liza",
      "short": "Ate Liza",
      "role": "Janitorial staff",
      "tag": "Staff member on the gym stairs",
      "seen": "Crying quietly, holding a dead phone",
      "pr": [
        "she",
        "her",
        "her"
      ],
      "color": "#D6E2F3",
      "pin": {
        "x": 45,
        "y": 35.6
      },
      "zoom": {
        "x": 45,
        "y": 43.6
      },
      "triage": "pfa",
      "cues": [
        "Hunched on the back gym stairs wiping away tears while holding a dead phone.",
        "Saw a neighbor's post that floodwater reached waist-level in her barangay.",
        "Whispers that she feels guilty sitting down while floors still need mopping."
      ],
      "triageFb": {
        "medical": "Ate Liza is not physically injured, she is experiencing intense emotional overwhelm and caregiver guilt.",
        "pfa": "Great awareness! Campus staff are disaster survivors too. Peer-to-peer PFA protects colleagues from silent burnout.",
        "coping": "Ate Liza is quietly crying and blaming herself while worrying about her family, she needs warm peer support."
      },
      "stats": {
        "d": 72,
        "t": 30
      },
      "start": "l_approach",
      "link": {
        "ideal": "info_desk",
        "ok": [
          "quiet_corner",
          "counselor"
        ],
        "why": "Connecting Ate Liza to the Info, Radio and Charging Station lets her charge her phone or relay a barangay check-in while taking a short break."
      },
      "place": "Back gym stairs",
      "shots": {
        "anxious": {
          "img": "liza-anxious",
          "fx": 50,
          "fy": 42,
          "place": "Back gym stairs"
        },
        "overwhelmed": {
          "img": "liza-overwhelmed",
          "fx": 50,
          "fy": 42,
          "place": "Back gym stairs"
        },
        "calm": {
          "img": "liza-calm",
          "fx": 50,
          "fy": 42,
          "place": "Back gym stairs"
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
        "title": "Ate Liza shut down",
        "text": "She turns away and goes back to mopping, crying quietly. A supervisor is now with her."
      },
      "escFrom": [
        "l_escalated"
      ],
      "nodes": {
        "l_approach": {
          "title": "Just two seconds",
          "face": "anxious",
          "shot": "anxious",
          "note": "Ate Liza quickly wipes her eyes when she notices you approaching on the steps.",
          "say": {
            "en": "Oh, sorry, I'm just taking two seconds! Water reached waist-deep near my mother's house and my battery died... I should get back to mopping the entrance.",
            "tl": "Ay, pasensya na, saglit lang po ito! Hanggang baywang na raw ang baha sa bahay ng nanay ko tapos na-lowbat pa phone ko... balik na ako sa pag-mop sa entrance."
          },
          "tools": [
            "silence",
            "water",
            "grounding"
          ],
          "choices": [
            {
              "id": "l1_good",
              "good": true,
              "label": "Peer validation and relief",
              "d": -18,
              "t": 24,
              "next": "l_middle",
              "say": {
                "en": "Ate Liza, {ROLE_INTRO} Please don't rush back to work, the floors can wait. Hearing about flooding near your mom's house is terrifying. Can I sit here with you for a minute?",
                "tl": "Ate Liza, {ROLE_INTRO} Huwag ka munang magmadali sa pag-mop, makakapaghintay ang sahig. Nakakatakot talaga yung balita sa bahay ng nanay mo. Puwede ba akong umupo saglit sa tabi mo?"
              },
              "fb": "Reminding fellow personnel that their humanity comes before chores relieves deep duty guilt."
            },
            {
              "id": "l1_bad_guilt",
              "label": "Minimizing peer distress",
              "d": 22,
              "t": -22,
              "next": "l_escalated",
              "say": {
                "en": "Come on, we all have flooded houses right now, let's stay professional and finish our shift first.",
                "tl": "Naku, lahat naman tayo binabaha ngayon, maging professional muna tayo at tapusin ang trabaho."
              },
              "fb": "Dismissing a colleague's family fear with \"everyone has it tough\" deepens isolation and self-blame."
            }
          ]
        },
        "l_escalated": {
          "title": "I left my mother alone",
          "face": "overwhelmed",
          "shot": "overwhelmed",
          "note": "Ate Liza hugs her knees tightly, her shoulders shaking with quiet sobs.",
          "say": {
            "en": "I'm sorry... I shouldn't have come to work today, I left my mother alone...",
            "tl": "Pasensya na... hindi na dapat ako pumasok ngayon, naiwan kong mag-isa si Nanay..."
          },
          "tools": [
            "silence",
            "water",
            "grounding"
          ],
          "choices": [
            {
              "id": "l_esc_good",
              "good": true,
              "label": "Empathetic repair",
              "d": -22,
              "t": 24,
              "next": "l_middle",
              "say": {
                "en": "I'm so sorry I spoke harshly, Ate Liza. You didn't do anything wrong, none of us knew the flood would rise this fast. Let's pause here together and figure out a way to charge your phone.",
                "tl": "Pasensya na kung naging mabigat ang nasabi ko, Ate Liza. Wala kang kasalanan, walang may alam na ganito kabilis tataas ang tubig. Pahinga muna tayo saglit at hanapan natin ng charger ang phone mo."
              },
              "fb": "Removing blame and shifting to practical care restores a colleague's sense of support."
            }
          ]
        },
        "l_middle": {
          "title": "If I could just charge my phone",
          "face": "anxious",
          "shot": "anxious",
          "note": "Ate Liza wipes her cheeks and takes a steadier breath.",
          "say": {
            "en": "Thank you for understanding... I just wish I could charge my phone or send a message through the emergency radio so I know my mother moved to the second floor.",
            "tl": "Salamat sa pag-intindi... sana lang ma-charge ko itong phone o makapag-check sa emergency radio para malaman kong nakaakyat si Nanay sa second floor."
          },
          "tools": [
            "water"
          ],
          "choices": [
            {
              "id": "l2_good",
              "good": true,
              "label": "Practical peer link",
              "d": -18,
              "t": 20,
              "next": "l_closing",
              "say": {
                "en": "Let's walk over to the Info, Radio and Charging Desk right now, we have backup power banks there, and I'll let our team know you're taking a short break.",
                "tl": "Tara sa Info, Radio and Charging Desk ngayon din, may backup power bank doon, at ako na magsasabi sa team na magpapahinga ka muna saglit."
              },
              "fb": "Handling shift cover while linking a colleague to communication tools is practical, compassionate PFA."
            }
          ]
        },
        "l_closing": {
          "title": "Easier to breathe",
          "end": true,
          "variants": [
            {
              "face": "calm",
              "shot": "calm",
              "note": "Ate Liza stands up with noticeably lighter shoulders.",
              "say": {
                "en": "Thank you so much. Knowing I can reach my family makes it so much easier to breathe.",
                "tl": "Maraming salamat talaga. Mas nakakahinga na ako ngayong alam kong makakatawag ako sa amin."
              }
            }
          ]
        }
      }
    },
    {
      "id": "dante",
      "name": "Sir Dante",
      "short": "Sir Dante",
      "role": "PE coach and admin marshal",
      "tag": "Coach laying out mats",
      "seen": "Wet and tired, but steady",
      "pr": [
        "he",
        "him",
        "his"
      ],
      "color": "#D6E2F3",
      "pin": {
        "x": 80,
        "y": 53.5
      },
      "zoom": {
        "x": 80,
        "y": 61.5
      },
      "triage": "coping",
      "cues": [
        "Looks wet and tired, yet calmly organizing dry mats inside the gym.",
        "Checking in on students with a steady, reassuring tone.",
        "Already drank warm water and says he'll rotate off-duty in 15 minutes."
      ],
      "triageFb": {
        "medical": "Sir Dante shows no medical red flags.",
        "pfa": "Sir Dante is tired, which is normal, but clearly oriented, pacing himself, and coping effectively.",
        "coping": "Accurate! Sir Dante is practicing healthy adaptive coping and pacing his shifts."
      },
      "talk": false,
      "approach": "You thank Sir Dante for setting up the mats. He says he is tired but fine. He already had some warm water, and he will rotate off duty in fifteen minutes.",
      "stats": {
        "d": 25,
        "t": 60
      },
      "link": {
        "ideal": "none",
        "ok": [],
        "why": "He is coping well and pacing his shift. Thank him, tell him where help is, and check back later."
      },
      "place": "Inside the gym",
      "shots": {
        "main": {
          "img": "dante-scene",
          "fx": 50,
          "fy": 45,
          "place": "Inside the gym"
        }
      },
      "faces": [
        "calm"
      ],
      "nodes": {}
    }
  ]
};
