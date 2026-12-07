/* SayKventures FM: Learn PFA lessons and the field pocket guide.
   Ported from the Gemini version of SayKventures (LEARNING_MODULES). Lesson text follows the language setting:
   en is English and tl is Taglish. Edit the words here; game.js reads this file. */
window.SKV_LESSONS = {
  "lessons": [
    {
      "id": "pfa_foundations",
      "number": "01",
      "duration": "2 min",
      "title": {
        "en": "PFA Foundations & Scope",
        "tl": "Mga Prinsipyo at Saklaw ng PFA"
      },
      "subtitle": {
        "en": "Look · Listen · Link: what campus staff can safely do",
        "tl": "Look · Listen · Link: ang ligtas na papel ng bawat campus staff"
      },
      "summary": {
        "en": "Psychological First Aid (PFA) is humane, practical, and supportive care right after a crisis. Every member of the academic community, guards, janitors, admin, and teachers, can practice it safely.",
        "tl": "Ang Psychological First Aid (PFA) ay makatao at praktikal na pag-alalay pagkatapos ng sakuna. Kahit sino sa campus, guard, janitorial, admin, o guro, ay maaaring magbigay ng ligtas na PFA."
      },
      "points": [
        {
          "tag": {
            "en": "1 · Look",
            "tl": "1 · LOOK (Magmasid)"
          },
          "heading": {
            "en": "Safety & Urgent Needs First",
            "tl": "Kaligtasan at Medikal Muna"
          },
          "body": {
            "en": "Check if the area is safe. Always address bleeding, asthma, or smoke inhalation before emotional support.",
            "tl": "Siguraduhing ligtas ang lugar. Laging unahin ang sugat, hirap sa paghinga, o smoke inhalation bago ang usapang emosyonal."
          }
        },
        {
          "tag": {
            "en": "2 · Listen",
            "tl": "2 · LISTEN (Makinig)"
          },
          "heading": {
            "en": "Calm Presence Without Pressure",
            "tl": "Kalmadong Presensya Nang Walang Pilit"
          },
          "body": {
            "en": "Introduce your campus role gently, listen without interrupting, and never force anyone to recount traumatic details.",
            "tl": "Magpakilala nang mahinahon, makinig nang hindi sumasabat, at huwag pilitin ang tao na ikuwento ang nakakatakot na detalye."
          }
        },
        {
          "tag": {
            "en": "3 · Link",
            "tl": "3 · LINK (Iugnay)"
          },
          "heading": {
            "en": "Practical Help & Boundaries",
            "tl": "Praktikal na Tulong at Tamang Referral"
          },
          "body": {
            "en": "Connect constituents to verified headcount desks, water, loved ones, or counselors. PFA is NOT clinical therapy.",
            "tl": "Ikonekta sila sa verified na impormasyon, tubig, pamilya, o counselor. Ang PFA ay HINDI therapy o pagda-diagnose."
          }
        }
      ],
      "compare": [
        {
          "avoid": {
            "en": "Acting like a therapist or diagnosing PTSD in the field",
            "tl": "Pag-diagnose ng PTSD o pag-aasta na parang therapist"
          },
          "use": {
            "en": "Offering steady presence and warm referral to campus counselors",
            "tl": "Kalmadong alalay at maayos na pag-refer sa guidance counselor"
          },
          "why": {
            "en": "Respecting your scope prevents unintended harm and gets complex cases to licensed specialists.",
            "tl": "Ang pagkilala sa hangganan ng PFA ay umiiwas sa pinsala at nagdadala ng mabibigat na kaso sa propesyonal."
          }
        }
      ],
      "check": {
        "q": {
          "en": "Which statement best describes Psychological First Aid for academic staff?",
          "tl": "Alin sa mga sumusunod ang pinakatamang paglalarawan ng PFA para sa campus staff?"
        },
        "options": [
          {
            "text": {
              "en": "Asking affected students to describe every scary detail immediately.",
              "tl": "Pagpapakuwento sa estudyante ng bawat nakakatakot na detalye agad."
            },
            "ok": false,
            "why": {
              "en": "Forced retelling right after a disaster can worsen trauma responses.",
              "tl": "Ang sapilitang pagpapakuwento ng trauma pagkatapos ng sakuna ay maaaring magpalala ng distress."
            }
          },
          {
            "text": {
              "en": "Providing calm, practical care, lowering distress, and linking people to verified support.",
              "tl": "Pagbibigay ng kalmadong alalay, pagpapababa ng kaba, at pag-uugnay sa tamang tulong."
            },
            "ok": true,
            "why": {
              "en": "Correct! PFA focuses on safety, calm presence, practical help, and empowering next steps.",
              "tl": "Tama! Nakatuon ang PFA sa kaligtasan, kalmadong presensya, praktikal na tulong, at maayos na referral."
            }
          }
        ]
      }
    },
    {
      "id": "reading_cues",
      "number": "02",
      "duration": "2 min",
      "title": {
        "en": "Spotting Distress Signals",
        "tl": "Pagkilala sa mga Palatandaan ng Distress"
      },
      "subtitle": {
        "en": "Loud panic, quiet shock, defensive anger, and medical red flags",
        "tl": "Malakas na panic, tahimik na shock, galit na may takot, at medical red flags"
      },
      "summary": {
        "en": "Distress does not look identical on everyone. Training your eyes to distinguish medical red flags, hyperarousal, quiet shutdown, and adaptive coping prevents missed help.",
        "tl": "Hindi pare-pareho ang hitsura ng distress. Mahalagang makita ang pagkakaiba ng medical emergency, panic, tahimik na pagkatulala, at normal na pag-cope."
      },
      "points": [
        {
          "tag": {
            "en": "Urgent medical",
            "tl": "Unahin ang medikal"
          },
          "heading": {
            "en": "Physical Red Flags",
            "tl": "Pisikal na Red Flags"
          },
          "body": {
            "en": "Active bleeding, pale dizziness, audible wheezing/bluish lips, or soot + hoarse cough ALWAYS go to Medics first.",
            "tl": "Pagdurugo, pamumutla/pagkahilo, hika/asul na labi, o uling at paos na ubo: laging Medics muna bago PFA."
          }
        },
        {
          "tag": {
            "en": "Quiet shutdown",
            "tl": "Tahimik na shock"
          },
          "heading": {
            "en": "Easy to Overlook",
            "tl": "Madalas Hindi Napapansin"
          },
          "body": {
            "en": "Blank staring, stillness, or not reacting to whistles signals dissociation/shock needing gentle grounding.",
            "tl": "Pagkatulala, hindi paggalaw, o kawalan ng reaksyon sa paligid ay palatandaan ng shock."
          }
        },
        {
          "tag": {
            "en": "Defensive anger",
            "tl": "Galit na may takot"
          },
          "heading": {
            "en": "Fear in Disguise",
            "tl": "Takot na Nakakubli sa Galit"
          },
          "body": {
            "en": "Shouting parents are often terrified about their children. Non-defensive validation de-escalates faster than arguing.",
            "tl": "Ang sumisigaw na magulang ay kadalasang sobrang natatakot para sa anak. Ang kalmadong tugon ang nakakapagpababa ng tensyon."
          }
        },
        {
          "tag": {
            "en": "Normal coping",
            "tl": "Normal na pag-cope"
          },
          "heading": {
            "en": "Respect Resilience",
            "tl": "Igalang ang Katatagan"
          },
          "body": {
            "en": "Looking tired while drinking water, talking clearly, and helping peers is healthy adaptive coping.",
            "tl": "Ang pagiging pagod habang maayos namang nakakakilos at nakakatulong ay normal na pag-cope."
          }
        }
      ],
      "compare": [],
      "check": {
        "q": {
          "en": "A security guard has soot on his collar and a hoarse cough while saying \"I'm fine.\" What comes first?",
          "tl": "May uling sa kwelyo at paos ang ubo ng guard pero sabi niya \"Okay lang ako.\" Ano ang dapat unahin?"
        },
        "options": [
          {
            "text": {
              "en": "Move on to crying students since he said he is fine.",
              "tl": "Puntahan na lang ang umiiyak na estudyante dahil sabi niya okay siya."
            },
            "ok": false,
            "why": {
              "en": "Duty-driven responders often minimize urgent symptoms. Soot and hoarseness signal possible smoke inhalation.",
              "tl": "Madalas minamaliit ng staff ang sariling sintomas. Red flag ng smoke inhalation ang uling at paos na ubo."
            }
          },
          {
            "text": {
              "en": "Immediate medical triage at First Aid for possible smoke inhalation.",
              "tl": "Unahin agad ang medikal na pagsusuri sa First Aid para sa smoke inhalation."
            },
            "ok": true,
            "why": {
              "en": "Spot on! Urgent medical needs always come first, even when colleagues insist they are okay.",
              "tl": "Tama! Laging nauuna ang urgent medical need kahit sinasabi ng kasamahan na kaya pa niya."
            }
          }
        ]
      }
    },
    {
      "id": "trigger_watch",
      "number": "03",
      "duration": "3 min",
      "title": {
        "en": "Trigger Watch: Say This, Not That",
        "tl": "Iwas-Trigger: Ano ang Sasabihin at Iiwasan"
      },
      "subtitle": {
        "en": "Avoid well-meaning phrases that accidentally worsen distress",
        "tl": "Iwasan ang mga linyang mukhang nakakatulong pero nakakapagpalala ng kaba"
      },
      "summary": {
        "en": "Many triggering responses come from good intentions. Review each comparison card below to see why common phrases escalate panic or shame, and what works better.",
        "tl": "Maraming nakaka-trigger na linya ay galing sa mabuting intensyon. Tingnan kung bakit nakakasama ang ilang karaniwang salita at ano ang mas ligtas na ipalit."
      },
      "points": [],
      "compare": [
        {
          "avoid": {
            "en": "\"Calm down! You're overreacting.\"",
            "tl": "\"Kumalma ka nga! OA ka na.\""
          },
          "use": {
            "en": "\"That was really scary. I'm right here, let's take one slow breath.\"",
            "tl": "\"Nakakatakot talaga iyon. Nandito lang ako, huminga tayo nang mabagal.\""
          },
          "why": {
            "en": "Commanding someone to calm down invalidates an involuntary survival response.",
            "tl": "Ang pag-utos na kumalma ay nagpaparamdam na mali ang takot nila at nagpapataas ng panic."
          }
        },
        {
          "avoid": {
            "en": "\"At least you're alive, others have it worse!\"",
            "tl": "\"At least buhay ka, mas malala pa ang iba!\""
          },
          "use": {
            "en": "\"It makes complete sense that you're shaken right now.\"",
            "tl": "\"Natural lang na mabigla at manginig ka ngayon.\""
          },
          "why": {
            "en": "Toxic positivity layers guilt and shame on top of fear.",
            "tl": "Ang toxic positivity ay nagdaragdag ng hiya at konsensya sa ibabaw ng takot."
          }
        },
        {
          "avoid": {
            "en": "\"I 100% promise your family is safe.\"",
            "tl": "\"Promise, 100% ligtas na ang pamilya mo.\""
          },
          "use": {
            "en": "\"I won't guess, let's check the verified Info Desk together.\"",
            "tl": "\"Ayaw kong manghula, tingnan natin nang sabay sa verified Info Desk.\""
          },
          "why": {
            "en": "Unverified promises destroy trust if accurate news differs or takes time.",
            "tl": "Ang pangakong walang basehan ay sumisira ng tiwala kapag iba ang lumabas na balita."
          }
        },
        {
          "avoid": {
            "en": "\"Lower your voice or I won't help you!\"",
            "tl": "\"Hinaan mo boses mo kung gusto mong matulungan!\""
          },
          "use": {
            "en": "\"I hear how worried you are for your child. Let's check her log together.\"",
            "tl": "\"Ramdam ko ang pag-aalala mo sa anak mo. I-check natin nang sabay ang section niya.\""
          },
          "why": {
            "en": "Power struggles escalate conflict; validating fear beneath anger dissolves tension.",
            "tl": "Ang pagsasabayan ng galit ay nagpapalala ng gulo; ang pagkilala sa takot ang nagpapakalma."
          }
        }
      ],
      "check": {
        "q": {
          "en": "A panicked student asks, \"What if my sister's building collapsed?!\" Which response avoids triggering panic or false trust?",
          "tl": "Tanong ng kinakabahang estudyante, \"Paano kung gumuho ang building ng kapatid ko?!\" Alin ang pinakaligtas na sagot?"
        },
        "options": [
          {
            "text": {
              "en": "\"I hear how worried you are. I don't have that list yet, so let's walk to the Info Desk together when you're ready.\"",
              "tl": "\"Natural lang na mag-alala ka. Wala pa sa akin ang listahan, kaya samahan kita sa Info Desk pag handa ka na.\""
            },
            "ok": true,
            "why": {
              "en": "Great! Honest information + validating fear + empowering a safe step is gold-standard PFA.",
              "tl": "Magaling! Tapat na impormasyon, pagkilala sa takot, at malinaw na hakbang ang pinakamabisang PFA."
            }
          },
          {
            "text": {
              "en": "\"Don't worry, I'm 100% sure that building didn't even get a scratch!\"",
              "tl": "\"Huwag kang mag-alala, 100% siguradong ni walang gasgas ang building na iyon!\""
            },
            "ok": false,
            "why": {
              "en": "Unverified guarantees risk shattering trust if any damage or delay is reported.",
              "tl": "Delikado ang magbigay ng garantiyang hindi pa beripikado dahil maaari itong makasira ng tiwala."
            }
          }
        ]
      }
    },
    {
      "id": "grounding_care",
      "number": "04",
      "duration": "2 min",
      "title": {
        "en": "Grounding Tools & Staff Self-Care",
        "tl": "Grounding Tools at Pangangalaga sa Sarili"
      },
      "subtitle": {
        "en": "Non-verbal stabilization techniques and caring for campus helpers",
        "tl": "Mga hindi pasalitang paraan ng pagpapakalma at pag-aalaga sa kapwa staff"
      },
      "summary": {
        "en": "Sometimes the strongest Psychological First Aid uses few words: lowering noise, offering water, sitting in calm silence, or pacing slow breaths, while caring for fellow responders too.",
        "tl": "Minsan ang pinakamabisang PFA ay hindi kailangan ng maraming salita: paglipat sa tahimik, pag-aalok ng tubig, kalmadong katahimikan, at pag-aalaga sa kapwa staff."
      },
      "points": [
        {
          "tag": {
            "en": "Paced breathing",
            "tl": "Paced breathing"
          },
          "heading": {
            "en": "Model, Do Not Command",
            "tl": "Sabayan, Huwag Utusan"
          },
          "body": {
            "en": "Invite a hyperventilating person to match a steady 4s Inhale · 2s Hold · 4s Exhale rhythm together.",
            "tl": "Anyayahan ang hinihingal na sumabay sa 4s hinga · 2s pigil · 4s buga imbes na utusan lang."
          }
        },
        {
          "tag": {
            "en": "5-4-3-2-1 grounding",
            "tl": "Sensory grounding"
          },
          "heading": {
            "en": "Anchor Shock to the Present",
            "tl": "Ibalik ang Isip sa Kasalukuyan"
          },
          "body": {
            "en": "For blank staring or fogginess, gently invite them to notice solid things they can see, feel, and hear right now.",
            "tl": "Para sa natulala, marahang ipapansin ang mga bagay na nakikita, nararamdaman, at naririnig ngayon."
          }
        },
        {
          "tag": {
            "en": "Active silence",
            "tl": "Kalmadong katahimikan"
          },
          "heading": {
            "en": "Presence Without Pressure",
            "tl": "Presensya Nang Walang Pilit"
          },
          "body": {
            "en": "Sitting calmly beside a shocked or crying person communicates safety without forcing conversation.",
            "tl": "Ang tahimik na pag-upo sa tabi ng naiiyak o nabigla ay nagpaparamdam ng suporta nang walang pilit."
          }
        },
        {
          "tag": {
            "en": "Peer and self-care",
            "tl": "Alalay sa kapwa staff"
          },
          "heading": {
            "en": "Helpers Are Survivors Too",
            "tl": "Tao Rin ang mga Tumutulong"
          },
          "body": {
            "en": "Faculty, guards, janitors, and admin staff also worry about their own families. Relieve duty guilt and rotate breaks.",
            "tl": "May sariling pamilya ring inaalala ang campus staff. Magtulungan sa pahinga at huminto saglit kapag kailangan."
          }
        }
      ],
      "compare": [],
      "check": {
        "q": {
          "en": "When is \"Active Silence\" especially helpful during Psychological First Aid?",
          "tl": "Kailan lalong nakakatulong ang \"Active Silence\" o tahimik na pakikiupo sa PFA?"
        },
        "options": [
          {
            "text": {
              "en": "When someone is in quiet shock, tearful, or struggling to gather thoughts.",
              "tl": "Kapag ang tao ay natulala sa shock, umiiyak, o nahihirapang mag-ipon ng sasabihin."
            },
            "ok": true,
            "why": {
              "en": "Exactly right! Unhurried silence removes pressure and communicates steady human safety.",
              "tl": "Tama! Tinatanggal ng kalmadong katahimikan ang bigat na sumagot agad."
            }
          },
          {
            "text": {
              "en": "Only when you forget what to say and want to walk away quickly.",
              "tl": "Kapag nakalimutan mo lang ang sasabihin at gusto mo nang umalis agad."
            },
            "ok": false,
            "why": {
              "en": "Active Silence is intentional, attentive presence, staying calm and ready at their pace.",
              "tl": "Ang Active Silence ay sinasadyang pakikinig, nananatiling kalmado at handang umalalay."
            }
          }
        ]
      }
    }
  ],
  "guide": {
    "steps": [
      [
        "Look",
        "Make sure the area is safe. Send bleeding, asthma attacks or smoke inhalation to first aid before PFA."
      ],
      [
        "Listen",
        "Introduce your campus role, stay calm, allow silence, and never force anyone to retell what happened."
      ],
      [
        "Link",
        "Connect people to water, the verified Info Desk logs, quiet shelter, or licensed counselors."
      ]
    ],
    "helpful": [
      "Offer small choices: \"Want to sit somewhere quieter?\"",
      "Be honest about what you know and what you don't",
      "Validate the fear beneath defensive anger"
    ],
    "avoid": [
      "\"Calm down!\" or \"At least nobody died\"",
      "Unverified promises such as \"100% safe!\"",
      "Interrogating or diagnosing like therapy"
    ]
  }
};
