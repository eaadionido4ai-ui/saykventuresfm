/* SayKventures FM: story data for "After the Big Shake" (earthquake, Covered Court), plus what all incidents share:
   the incident list, roles, triage calls, help stations, tools and grounding steps.
   The typhoon and fire incidents live in story-typhoon.js and story-fire.js.
   Edit the words here; game.js reads this file and never needs to change for story edits.
   Spoken lines have en (English) and tl (Taglish). Narration, cues and feedback are English.
   {ROLE_INTRO} is replaced by the player's role introduction.
   Effects: d = change in distress, t = change in trust (0 to 100 scale).
   Voiceover line IDs (for later): <person>.<node> for what the character says,
   and <person>.<node>.<choice id> for what the player says.
   title: the beat's name in the Word script (script/SayKventures-FM-Script-Earthquake.docx); the game does not show it. */
window.SKV = {
  version: "0.3.1",
  /* Every incident in the game. Only "ready" ones with story data can be briefed and played; the rest show as Coming soon.
     The incident picked in the brief or on the training page carries over to the other.
     note: a short line on the incident card, such as pictures still to come. */
  catalog: [
    { id: "quake", no: "01", kind: "Earthquake", title: "After the Big Shake", meta: "Magnitude 6.2 earthquake · Covered Court evacuation", people: "4 people to check", status: "ready", img: "look-court" },
    { id: "typhoon", no: "02", kind: "Super Typhoon", title: "Super Typhoon & Flash Flood", meta: "Flash flood at the Main Gate · Gym shelter", people: "4 people to check", status: "ready", img: "look-typhoon", art: "typhoon", note: "Pictures to come: labelled placeholders for now" },
    { id: "fire", no: "03", kind: "Campus Fire", title: "Science Wing Fire & Smoke Evacuation", meta: "Stockroom fire · Open Assembly Field", people: "4 people to check", status: "ready", img: "look-fire", art: "fire", note: "Pictures to come: labelled placeholders for now" }
  ],
  scenario: {
    id: "quake",
    title: "After the Big Shake",
    sub: "Magnitude 6.2 earthquake · Covered Court",
    clock: [9, 42],
    /* the Look picture, where it is, and the words the game uses for it */
    look: "look-court", lookAlt: "The Covered Court ten minutes after the earthquake",
    place: "Covered Court", spot: "court",
    /* scene report headlines: 3 or 4 people settled, 1 or 2 settled, none settled */
    calm: "The court is calmer.", some: "Some people are steadier.", needs: "The court still needs you.",
    pings: [[51.8, 49], [33.9, 52]], /* the two pulsing markers on the home photo, in percent */
    teaches: [
      "Safety and urgent medical needs come first. A wound that keeps bleeding cannot wait.",
      "Not everyone needs PFA. A short, respectful check-in is enough for people who are coping.",
      "Calm, honest and unhurried works. No orders to calm down, no promises you cannot keep, no pushing for details.",
      "Link, do not take over. Walk people to the help they need, and know the limits of your role."
    ],
    brief: {
      en: "It is 9:42 AM, ten minutes after a magnitude 6.2 earthquake shook the academic buildings. Students and staff have gathered at the Covered Court. Aftershocks are still possible. Look around first and decide who needs help most, then listen and link.",
      tl: "9:42 AM, sampung minuto matapos ang magnitude 6.2 na lindol. Nagtipon ang mga estudyante at staff sa Covered Court. Posible pa ang aftershocks. Tumingin muna sa paligid at alamin kung sino ang uunahin, saka makinig at i-link sila sa tamang tulong."
    },
    /* the incident briefing shown before Look; narration stays in English */
    briefing: {
      situation: "At 9:32 AM, a magnitude 6.2 earthquake shook the campus for about 40 seconds. Classes were evacuated, and students and staff have gathered at the Covered Court, the designated evacuation area.",
      facts: [
        ["Time now", "9:42 AM, ten minutes after the shaking"],
        ["Where", "Covered Court, the evacuation area"],
        ["Hazard", "Aftershocks are still possible"],
        ["Buildings", "Not yet inspected. No one goes back inside"],
        ["Updates", "Phone signal is down. News comes by radio"]
      ],
      noticed: "From where you stand, four people catch your eye. Some may be hurt, some deeply shaken, and some may be coping well.",
      discreet: "Check on them discreetly. Watch from a short distance without staring or crowding them, and decide what each person needs before you approach.",
      steps: [
        ["Look", "Observe each person and make a call: urgent medical aid, psychological first aid (PFA), or coping and monitor only."],
        ["Listen", "Approach calmly, introduce yourself and listen. Use your words and simple actions such as water, a quieter spot or breathing together."],
        ["Link", "Connect each person to the help they need, or let them be if they are coping."]
      ],
      assessed: [
        "Your call for each person: medical aid, PFA, or coping",
        "Who you go to first",
        "What you say and do, and how it changes their distress and trust",
        "Where you link each person"
      ],
      lookHint: "Observe each person from where you are. Tap someone to look closer, then make your call before you approach.",
      aiNote: "These pictures are AI-generated to show the emotions and visual cues you may meet on the scene, so you can practice reading them. Everyone here is fictional."
    }
  },

  roles: [
    { id: "guard", label: "Security guard", you: "You are a campus security guard on duty.", strength: "Your uniform makes you a calm, visible safety figure. People look to you for direction.",
      desc: "You were posted at the main gate when the shaking stopped.",
      intro: { en: "I'm one of the campus security officers on duty.", tl: "Isa po ako sa mga campus security officer na naka-duty ngayon." } },
    { id: "faculty", label: "Faculty", you: "You are a faculty member.", strength: "Students and colleagues know you, and a familiar, steady face helps people settle.",
      desc: "You led your class out of the building and down to the court.",
      intro: { en: "I'm a faculty member here on campus.", tl: "Isa po akong guro dito sa campus." } },
    { id: "admin", label: "Admin staff", you: "You are part of the campus admin staff.", strength: "You know where verified updates and headcounts come from, so you can link people to real information.",
      desc: "You keep the head count and the emergency contact list.",
      intro: { en: "I'm with the campus admin staff helping coordinate today.", tl: "Kasama po ako sa campus admin staff na tumutulong mag-coordinate ngayon." } },
    { id: "facilities", label: "Facilities staff", you: "You are part of the campus facilities team.", strength: "You can quickly find a quiet spot, water or a chair for someone who needs it.",
      desc: "You know every quiet corner, water station and exit on campus.",
      intro: { en: "I'm part of the campus facilities team, looking out for everyone.", tl: "Kasama po ako sa facilities team dito sa campus." } }
  ],

  triage: {
    medical: "Urgent medical aid first",
    pfa: "Needs psychological first aid",
    coping: "Coping, monitor only"
  },

  stations: [
    { id: "first_aid", name: "First aid station", desc: "First aiders and the campus nurse treat cuts, dizziness and other injuries." },
    { id: "info_desk", name: "Info and headcount desk", desc: "Verified advisories, class and staff headcount by radio, and phone charging." },
    { id: "quiet_corner", name: "Quiet rest corner", desc: "A sheltered spot away from the crowd and whistles, with water and chairs." },
    { id: "counselor", name: "Guidance counselor", desc: "Licensed counselors for shock that does not lift, confusion, grief or crisis." },
    { id: "none", name: "No referral needed", desc: "For people coping well: thank them, say where help is, and check back later." }
  ],

  tools: {
    quiet_spot: { label: "Offer a quieter spot", d: -12, t: 10, react: "{Name} walks with you, away from the whistles and the crowd." },
    water: { label: "Offer water", d: -8, t: 10, react: "{Name} takes the bottle with both hands and sips slowly." },
    breathing: { label: "Breathe together", d: -16, t: 12, react: "{Name} follows your pace. {His} breaths grow slower and longer." },
    grounding: { label: "Grounding, 5-4-3-2-1", d: -15, t: 14, react: "{Name} names a few things around {him}. {His} eyes start to focus." },
    silence: { label: "Sit quietly nearby", d: -12, t: 14, react: "You stay close without talking. After a while, {Name} glances at you." }
  },

  grounding: [
    { ask: { en: "Can you tell me five things you can see?", tl: "Puwede po ba kayong magsabi ng limang bagay na nakikita niyo?" },
      reply: { en: "The court lines... the roof... the bleachers... the trees... the students.", tl: "Ang mga linya ng court... ang bubong... ang bleachers... ang mga puno... ang mga estudyante." } },
    { ask: { en: "Four things you can feel right now?", tl: "Apat na bagay na nararamdaman niyo ngayon?" },
      reply: { en: "The cool concrete under me. My ID lace. My shoes. The breeze.", tl: "Ang malamig na semento. Ang ID lace ko. Ang sapatos ko. Ang hangin." } },
    { ask: { en: "Three things you can hear?", tl: "Tatlong bagay na naririnig niyo?" },
      reply: { en: "The whistles. People talking. A radio somewhere.", tl: "Ang mga pito. Mga taong nag-uusap. May radyo sa malayo." } },
    { ask: { en: "Two things you can smell?", tl: "Dalawang bagay na naaamoy niyo?" },
      reply: { en: "Dust... and rain on the pavement.", tl: "Alikabok... at ulan sa semento." } },
    { ask: { en: "And one slow breath with me.", tl: "At isang mahabang hinga, kasabay ko." },
      reply: { en: "(a long, slow breath)", tl: "(isang mahaba at mabagal na hinga)" } }
  ],

  people: [
    {
      id: "ben", name: "Kuya Ben", short: "Kuya Ben", role: "Maintenance technician", tag: "Man by the gate",
      seen: "Holding one arm close against his body",
      pr: ["he", "him", "his"], color: "#F8DCC6",
      pin: { x: 11.4, y: 46.4 }, zoom: { x: 11.5, y: 60 },
      triage: "medical",
      cues: [
        "Keeps a folded towel pressed hard on his left forearm and won't lift it.",
        "His face looks pale and sweaty. Now and then he leans on the gate.",
        "Tells a passing student: 'Okay lang ako, gasgas lang 'to.'"
      ],
      triageFb: {
        medical: "Right call. A wound that is still bleeding, plus paleness and sweating, needs first aid before anything else. You can stay calm and kind while you get him that help.",
        pfa: "Look again. Kuya Ben may be bleeding under that towel, and he looks pale. In Look, Listen, Link, urgent medical needs come first. Support his feelings while first aid is on the way.",
        coping: "Careful. He says he's fine, but the towel, the paleness and the sweating are red flags. People often play down their own injuries."
      },
      stats: { d: 50, t: 45 },
      start: "b1",
      late: { node: "b_worse", addD: 12, note: "He has been bleeding for a while now." }, lateWhy: "Bleeding and dizziness should come first.",
      link: { ideal: "first_aid", ok: [], why: "Bleeding and dizziness need the first aid station. Staying with him and keeping calm is PFA too, but medical care comes first." },
      place: "By the main gate",
      shots: {
        calm: { img: "ben-gate-calm", fx: 35.9, fy: 35.6 },
        pain: { img: "ben-gate-pain", fx: 35.9, fy: 35.9 },
        worried: { img: "ben-gate-worried", fx: 37.7, fy: 38.5 },
        aid: { img: "ben-firstaid", fx: 27.3, fy: 29.4, place: "First aid table" }
      },
      faces: ["masking", "pain", "worried", "relieved"],
      esc: { shot: "worried", face: "pain", title: "Kuya Ben nearly fainted",
        text: "His knees buckled against the gate. A first aider heard the commotion and took over his care." },
      nodes: {
        b1: {
          title: "It's just a scratch",
          shot: "calm", face: "masking",
          note: "He stands by the gate, arms folded over a towel on his forearm. He smiles when he sees you.",
          say: { en: "Oh, I'm fine, really. Just a scratch from the broken window. Go check on the students first.",
                 tl: "Ay, okay lang po ako. Gasgas lang 'to sa nabasag na bintana. Unahin niyo na po 'yung mga estudyante." },
          tools: [],
          choices: [
            { id: "b1_good", good: true, label: "Checked the injury first", d: -6, t: 18, next: "b2",
              say: { en: "Kuya Ben, {ROLE_INTRO} Thank you for looking out for the students. May I take a look at your arm? Keep pressing on it.",
                     tl: "Kuya Ben, {ROLE_INTRO} Salamat po sa pag-aalala sa mga estudyante. Puwede ko po bang tingnan ang braso niyo? Diinan niyo lang po." },
              fb: "You thanked him and checked the injury without arguing. People often play down their own wounds, so gently looking is the right move." },
            { id: "b1_accept", label: "Took 'I'm fine' at face value", d: 14, t: -6, next: "b_worse",
              say: { en: "Alright, if you say so. Just call me if you need anything.",
                     tl: "Sige po, kung sabi niyo. Tawagin niyo lang po ako kung may kailangan kayo." },
              fb: "'I'm fine' is common after a disaster, even from injured people. A towel held tight on an arm is a cue to check, not to walk away." },
            { id: "b1_feel", label: "Feelings before first aid", d: 12, t: -10, next: "b_worse",
              say: { en: "Before anything else, let's talk about how you're feeling after the quake.",
                     tl: "Bago po ang lahat, pag-usapan muna natin kung ano ang nararamdaman niyo pagkatapos ng lindol." },
              fb: "Talking about feelings can wait. Possible bleeding comes first in Look, Listen, Link." }
          ]
        },
        b2: {
          title: "Still bleeding",
          shot: "pain", face: "pain",
          note: "He lifts the towel a little. The cut is deep and still bleeding. He winces and leans on the gate.",
          say: { en: "Hmm... it's still bleeding. I'm a bit dizzy, actually. Maybe I just need to sit for a minute.",
                 tl: "Hmm... dumudugo pa rin pala. Medyo nahihilo nga ako. Baka kailangan ko lang umupo sandali." },
          tools: [],
          choices: [
            { id: "b2_good", good: true, label: "Got first aid and stayed", d: -14, t: 18, next: "b_end",
              say: { en: "Let's sit you down right here and keep pressure on it. I'm calling the first aid team now, and I'll stay with you.",
                     tl: "Umupo po muna kayo dito at diinan pa rin ang sugat. Tatawagin ko na po ang first aid team, at sasamahan ko kayo." },
              fb: "You kept pressure on the wound, called trained help and stayed with him. That is safety first and PFA at the same time." },
            { id: "b2_wait", label: "Delayed care", d: 16, t: -8, next: "b_worse",
              say: { en: "Sit here and rest first. I'll get you some water, and we'll see if it stops on its own.",
                     tl: "Pahinga muna po kayo dito. Kukuha ako ng tubig, tingnan natin kung titigil ang dugo." },
              fb: "A deep cut that keeps bleeding will not wait. Waiting to see can turn dizziness into fainting." },
            { id: "b2_alone", label: "Sent him off alone", d: 18, t: -12, next: "b_worse",
              say: { en: "You should walk to the clinic in the Admin Building when you can.",
                     tl: "Pumunta na lang po kayo sa clinic sa Admin Building pag kaya niyo na." },
              fb: "A dizzy person should not walk alone, and the buildings have not been cleared yet. Bring help to him instead." }
          ]
        },
        b_worse: {
          title: "Getting dizzy",
          shot: "worried", face: "worried",
          note: "Kuya Ben sways and grips the gate. The towel is soaked through, and his face has gone pale.",
          say: { en: "I'm... getting really dizzy now...",
                 tl: "Medyo... nahihilo na talaga ako..." },
          tools: [],
          choices: [
            { id: "bw_good", good: true, label: "Called for help and stayed", d: -12, t: 16, next: "b_end",
              say: { en: "Kuya, sit down now and keep pressing. First aid! We need help over here!",
                     tl: "Kuya, upo po muna kayo at diinan ang sugat. First aid! Pakitulungan po kami dito!" },
              fb: "Getting him seated and calling out for first aid was exactly right. You stayed with him until help came." },
            { id: "bw_min", label: "Played down the danger", d: 22, t: -12, next: "b_worse",
              say: { en: "Hang in there. It's probably nothing serious.",
                     tl: "Kapit lang po. Baka hindi naman malala 'yan." },
              fb: "Fresh bleeding with dizziness is serious. Reassurance without action leaves him at risk." }
          ]
        },
        b_end: {
          title: "At the first aid table",
          end: true,
          variants: [
            { minT: 45, shot: "aid", face: "relieved",
              note: "At the first aid table, a responder has bandaged the cut and put his arm in a sling. He looks relieved.",
              say: { en: "Thank you, ha. I thought I could handle it. I'll stay here until the nurse checks me.",
                     tl: "Salamat, ha. Akala ko kaya ko pa. Sige, dito muna ako hanggang matingnan ng nurse." } },
            { shot: "aid", face: "relieved",
              note: "A responder has bandaged the cut and put his arm in a sling. He is quiet and does not look at you.",
              say: { en: "I'm okay here now. Thanks.", tl: "Okay na ako dito. Salamat." } }
          ]
        }
      }
    },

    {
      id: "mateo", name: "Mateo Cruz", short: "Mateo", role: "2nd-year student", tag: "Student pacing",
      seen: "One hand pressed to his chest",
      pr: ["he", "him", "his"], color: "#D6E2F3",
      pin: { x: 51.8, y: 49 }, zoom: { x: 51.8, y: 60 },
      triage: "pfa",
      cues: [
        "Paces across the court with one hand pressed to his chest.",
        "Breathing fast and shallow. Keeps looking up at the roof trusses.",
        "Holds up his phone again and again: 'Walang signal... walang signal.'"
      ],
      triageFb: {
        medical: "He has no visible injury. Fast breathing and a tight chest here point to acute panic, which often eases with calm PFA. If the chest pain does not ease, bring in first aid.",
        pfa: "Right call. Mateo shows classic signs of acute panic. Approach calmly, lower the noise around him, and help him steady his breathing.",
        coping: "Mateo is breathing fast and is overwhelmed by fear of aftershocks. He needs gentle PFA support right now."
      },
      stats: { d: 80, t: 25 },
      start: "m1",
      loc: "gate",
      toolLoc: { quiet_spot: "chair" },
      calmer: { panic: "anxious", anxious: "calming" },
      link: { ideal: "info_desk", ok: ["quiet_corner"], why: "His biggest worry is his sister. With the phone signal down, the Info and Headcount Desk can confirm her class headcount by radio. Walking there with him turns worry into a clear next step." },
      place: "Near the side gate",
      shots: {
        exit: { img: "mateo-exit-panic", fx: 31.3, fy: 42.3 },
        anx: { img: "mateo-chair-anxious", fx: 41.8, fy: 34.8, place: "A quieter corner by the stage" },
        calm: { img: "mateo-chair-calming", fx: 40.6, fy: 34.4, place: "A quieter corner by the stage" },
        rel: { img: "mateo-chair-relieved", fx: 40.5, fy: 34.6, place: "A quieter corner by the stage" }
      },
      faces: ["panic", "anxious", "calming", "relieved"],
      esc: { shot: { gate: "exit", chair: "anx" }, face: "panic", title: "Mateo pulled away",
        text: "He backed away from you and hurried toward the gate. A guidance counselor is now with him." },
      nodes: {
        m1: {
          title: "I can't breathe",
          shot: { gate: "exit", chair: "anx" }, face: "panic",
          note: "Mateo stands near the side gate, hand pressed to his chest, breathing fast. He keeps glancing up at the roof.",
          say: { en: "I can't... my chest feels tight! What if another quake hits and this roof falls? I can't reach my sister in the Annex Building!",
                 tl: "Hindi ako makahinga... ang sikip ng dibdib ko! Paano kung lumindol ulit at bumagsak 'tong bubong? Hindi ko ma-contact ang kapatid ko sa Annex Building!" },
          tools: ["quiet_spot", "breathing", "water"],
          choices: [
            { id: "m1_good", good: true, label: "Calm intro and a choice", d: -18, t: 22, setLoc: "chair", next: "m_mid",
              say: { en: "Hi Mateo, {ROLE_INTRO} You're out in the open now, away from the buildings. That shaking was really frightening. Would you like to sit with me somewhere quieter, a few steps from the crowd?",
                     tl: "Hi Mateo, {ROLE_INTRO} Nasa open area ka na, malayo sa mga building. Nakakatakot talaga 'yung lindol. Gusto mo bang umupo muna tayo sa mas tahimik na puwesto?" },
              fb: "Saying who you are, pointing out that he is safe now, and offering a choice gives back a sense of control." },
            { id: "m1_calm", label: "Told him to calm down", d: 20, t: -20, next: "m_esc",
              say: { en: "Hey, calm down! You're overreacting. At least nobody died, right?",
                     tl: "Uy, kumalma ka nga! Masyado kang OA. At least walang namatay, 'di ba?" },
              fb: "Ordering someone to calm down, or saying 'at least you're alive', dismisses real fear and makes panic worse." },
            { id: "m1_promise", label: "Unverified promise", d: 12, t: -18, next: "m_esc",
              say: { en: "Stop shaking. I promise you, the Annex Building has zero damage and your sister is totally fine!",
                     tl: "Tama na ang panginginig. Promise ko, walang sira ang Annex Building at ligtas na ligtas ang kapatid mo!" },
              fb: "Promising what you have not checked can break trust the moment real updates come in." }
          ]
        },
        m_esc: {
          title: "Backing away",
          shot: { gate: "exit", chair: "anx" }, face: "anxious",
          note: "Mateo steps back from you. His breathing gets even faster.",
          say: { en: "You don't even know if she's okay! My hands are tingling... I can't think with all these whistles!",
                 tl: "Hindi mo naman alam kung okay siya eh! Namamanhid na kamay ko... ang ingay-ingay pa ng mga pito!" },
          tools: ["breathing", "quiet_spot", "water"],
          choices: [
            { id: "me_good", good: true, label: "Owned the misstep, slowed down", d: -22, t: 22, setLoc: "chair", next: "m_mid",
              say: { en: "You're right. I shouldn't have rushed you or guessed. I'm staying right here with you. Let's move away from the whistles and take one slow breath together.",
                     tl: "Tama ka. Pasensya na, nagmadali ako at nanghula. Nandito lang ako. Lumayo muna tayo sa ingay at sabay tayong huminga nang dahan-dahan." },
              fb: "Owning a misstep calmly and slowing the pace repairs trust quickly during acute stress." },
            { id: "me_retell", label: "Pushed for details", d: 22, t: -15, next: "m_esc",
              say: { en: "Tell me step by step what happened in your classroom when the walls cracked, so you can get it out of your system.",
                     tl: "Ikuwento mo nga step by step ang nangyari sa classroom n'yo nung yumanig, para mailabas mo." },
              fb: "Pushing someone in panic to replay what happened, right after it happened, can make the fear stronger." }
          ]
        },
        m_mid: {
          title: "Calmer, still worried",
          shot: { gate: "exit", chair: "calm" }, face: "calming",
          note: "Mateo sits on a plastic chair by the stage. His shoulders drop a little, but he keeps checking his phone.",
          say: { en: "Okay... okay. My hands aren't shaking as much now. Thanks for staying. There's still no signal. How can I check if my sister's section got out safely?",
                 tl: "Sige... medyo bumabagal na ang hinga ko. Salamat sa paghintay. Wala pa ring signal. Paano ko malalaman kung nakalabas nang maayos ang section ng kapatid ko?" },
          tools: ["water", "silence"],
          choices: [
            { id: "mm_good", good: true, label: "Honest info, next step together", d: -18, t: 20, next: "m_end",
              say: { en: "I don't have the Annex Building list with me, so I won't guess. The Info and Headcount Desk is logging every class by radio. When you're ready, we can walk over together.",
                     tl: "Wala sa akin ang listahan ng Annex Building, kaya hindi ako manghuhula. Pero naglilista ng headcount ang Info Desk gamit ang radio. Pag handa ka na, samahan kita doon." },
              fb: "Being honest about what you know, and offering a next step you take together, builds real safety." },
            { id: "mm_rescue", label: "Took over and left him", d: 10, t: -10, next: "m_end",
              say: { en: "Just wait here quietly. I'll run over, check everything, and handle it myself.",
                     tl: "Diyan ka lang. Ako na ang bahala, tatakbo ako at aayusin ko lahat." },
              fb: "Rushing off can leave a panicked student feeling abandoned. One small step you take together works better." }
          ]
        },
        m_end: {
          title: "A next step",
          end: true,
          variants: [
            { maxD: 45, shot: "rel", face: "relieved",
              note: "Mateo takes a steady breath and manages a small smile.",
              say: { en: "That helps a lot. Knowing there's a real list I can check makes me feel less helpless. I'm ready to walk over now.",
                     tl: "Malaking tulong po 'yon. Gumaan ang pakiramdam ko na may listahang puwedeng tingnan. Kaya ko nang maglakad." } },
            { shot: "anx", face: "anxious",
              note: "Mateo nods, but he keeps staring at his phone.",
              say: { en: "Okay... I'll wait, I guess. I just want to know she's safe.",
                     tl: "Sige... maghihintay na lang ako. Gusto ko lang malaman na ligtas siya." } }
          ]
        }
      }
    },

    {
      id: "clara", name: "Prof. Clara", short: "Prof. Clara", role: "Senior faculty member", tag: "Faculty on the bleachers",
      seen: "Sitting alone, very still",
      pr: ["she", "her", "her"], color: "#E4DAF0",
      pin: { x: 92.8, y: 49 }, zoom: { x: 92, y: 56 },
      triage: "pfa",
      cues: [
        "Sits alone at the far end of the bleachers, very still, hands flat on her knees.",
        "Stares at the floor. Her eyes do not follow the people around her.",
        "A student calls out, 'Ma'am, attendance po?' She does not respond."
      ],
      triageFb: {
        medical: "There is no sign of bleeding or injury. Her blank stare and stillness point to emotional shock, not a physical wound.",
        pfa: "Good catch. Quiet shutdown is easy to miss in a noisy evacuation. She needs gentle, unhurried PFA.",
        coping: "Look closely. Not reacting to her name or her surroundings is a sign of shock, not calm coping."
      },
      stats: { d: 68, t: 20 },
      start: "c1",
      calmer: { shock: "softening", withdrawn: "softening" },
      link: { ideal: "counselor", ok: ["quiet_corner"], why: "Shock that does not lift calls for a warm handoff to the guidance counselor, so she does not carry her duties alone." },
      place: "Far end of the bleachers",
      shots: {
        shock: { img: "clara-shock", fx: 38.4, fy: 34.4 },
        wd: { img: "clara-withdrawn", fx: 39.2, fy: 32.7 },
        soft: { img: "clara-softening", fx: 37.5, fy: 31.7 },
        grat: { img: "clara-grateful", fx: 37.9, fy: 33.7 }
      },
      faces: ["shock", "withdrawn", "softening", "grateful"],
      esc: { shot: "wd", face: "withdrawn", title: "Prof. Clara shut down",
        text: "She stopped answering and turned away. A guidance counselor is now sitting with her." },
      nodes: {
        c1: {
          title: "Still in the lab",
          shot: "shock", face: "shock",
          note: "Prof. Clara sits very still at the edge of the bleachers, hands flat on her knees, staring at the floor.",
          say: { en: "...Oh. Is the bell still ringing? I thought I was still locking the third-floor laboratory...",
                 tl: "...Ay. Tumutunog pa ba ang bell? Akala ko nasa third-floor lab pa ako, nagla-lock ng pinto..." },
          tools: ["silence", "water", "grounding"],
          choices: [
            { id: "c1_good", good: true, label: "Gentle orientation, asked consent", d: -18, t: 24, next: "c_mid",
              say: { en: "Hello, Prof. Clara. {ROLE_INTRO} You're outside at the Covered Court now, away from the buildings. There's no rush at all. May I sit quietly beside you for a minute?",
                     tl: "Hello po, Prof. Clara. {ROLE_INTRO} Nasa Covered Court na po kayo, malayo sa mga building. Walang pagmamadali. Puwede po ba akong umupo sandali sa tabi niyo?" },
              fb: "Speaking softly, telling her where she is, and asking before you sit down all respect her dignity." },
            { id: "c1_rush", label: "Rushed and pressured", d: 24, t: -22, next: "c_esc",
              say: { en: "Ma'am! Snap out of it. The Dean needs your class headcount right now!",
                     tl: "Ma'am! Gising po. Hinahanap na ng Dean ang attendance ng klase niyo ngayon din!" },
              fb: "Startling someone in shock, or piling urgent tasks on them, brings shame and deepens the overwhelm." },
            { id: "c1_retell", label: "Pushed for details", d: 18, t: -16, next: "c_esc",
              say: { en: "What did you see when it happened? Tell me everything.",
                     tl: "Ano po ang nakita niyo nung lumindol? Ikuwento niyo po lahat." },
              fb: "Never push someone to describe what happened. Retelling too soon can make the fear stronger." }
          ]
        },
        c_esc: {
          title: "I'm sorry",
          shot: "wd", face: "withdrawn",
          note: "She flinches, folds her arms tight and turns her face away. Her eyes are wet.",
          say: { en: "I'm sorry... I'm supposed to be the teacher in charge, and I can't even keep my hands steady...",
                 tl: "Pasensya na... guro ako, dapat ako ang matatag, pero hindi ko man lang mapigilan ang panginginig ng kamay ko..." },
          tools: ["silence", "water", "grounding"],
          choices: [
            { id: "ce_good", good: true, label: "Lifted the guilt", d: -22, t: 24, next: "c_mid",
              say: { en: "Please don't apologize, Ma'am. Even experienced teachers feel shaken after a quake like that. A colleague can take the list for now. Let's just sit here for a moment.",
                     tl: "Huwag po kayong humingi ng pasensya, Ma'am. Kahit sanay na guro, nabibigla sa ganitong lindol. May kasamahan tayong hahawak muna ng listahan. Upo lang po muna tayo dito." },
              fb: "Normalizing her reaction and lifting her duties for now prevents caregiver shame." },
            { id: "ce_stoic", label: "Told her to hide her feelings", d: 22, t: -18, next: "c_esc",
              say: { en: "You really have to stay strong so the students don't see you crying.",
                     tl: "Kailangan niyo pong magpakatatag para hindi kayo makitang umiiyak ng mga estudyante." },
              fb: "Telling a distressed colleague to hide her emotions deepens guilt and pushes her further into shutdown." }
          ]
        },
        c_mid: {
          title: "Coming back",
          shot: "soft", face: "softening",
          note: "She blinks slowly and turns toward you. Her voice is steadier.",
          say: { en: "Thank you for not rushing me. My mind still feels foggy and heavy... I think I need a quiet place, and maybe someone trained to sit with me for a while.",
                 tl: "Salamat at hindi niyo ako minadali. Medyo lutang pa rin ako at mabigat ang pakiramdam... Siguro kailangan ko ng tahimik na lugar, at ng taong sanay na makakausap ko." },
          tools: ["water", "grounding"],
          choices: [
            { id: "cm_good", good: true, label: "Warm referral", d: -16, t: 18, next: "c_end",
              say: { en: "That's a wise call, Ma'am. I'll walk with you to the guidance counselor, so you can rest without worrying about the admin tasks.",
                     tl: "Tama po 'yan, Ma'am. Sasamahan ko po kayo sa guidance counselor para makapagpahinga kayo nang hindi iniisip ang mga trabaho." },
              fb: "Seeing when someone needs a trained counselor, and walking them there yourself, is textbook PFA." },
            { id: "cm_scope", label: "Stepped outside PFA", d: 14, t: -16, next: "c_end",
              say: { en: "You don't need a counselor. I can do a quick therapy session with you right here.",
                     tl: "Hindi niyo na kailangan ng counselor. Puwede tayong mag-therapy session dito mismo." },
              fb: "PFA is not therapy. Staying within your role, and linking to trained help, protects her." }
          ]
        },
        c_end: {
          title: "To the counselor",
          end: true,
          variants: [
            { maxD: 45, shot: "grat", face: "grateful",
              note: "Prof. Clara straightens up and gives you a small, tired smile.",
              say: { en: "Thank you for walking with me. Having a steady voice beside me made the world stop spinning.",
                     tl: "Maraming salamat sa pagsama sa akin. Malaking ginhawa ang may kalmadong kasama." } },
            { shot: "soft", face: "softening",
              note: "Prof. Clara nods slowly. She still looks far away.",
              say: { en: "I'd still like to see the counselor, if that's alright.",
                     tl: "Gusto ko pa rin pong makausap ang counselor, kung okay lang." } }
          ]
        }
      }
    },

    {
      id: "aira", name: "Aira Santos", short: "Aira", role: "Student council officer", tag: "Student marshal at the bench",
      seen: "Tending to a classmate",
      pr: ["she", "her", "her"], color: "#D3ECE6",
      pin: { x: 33.9, y: 52 }, zoom: { x: 31, y: 62 },
      triage: "coping",
      cues: [
        "Wears a yellow marshal armband and is checking on a classmate at the bench.",
        "Looks tired, but speaks clearly and calmly.",
        "Tells her classmate, 'Nakakatakot 'yon, pero sabay-sabay lang tayo hanggang all-clear.'"
      ],
      triageFb: {
        medical: "Aira has no injury or urgent medical signs.",
        pfa: "Feeling tired or scared after a quake is normal. Aira is oriented, calm and helping others, so she does not need active PFA right now.",
        coping: "Right call. Not everyone needs PFA. Respecting healthy coping frees you to focus on people in acute distress."
      },
      stats: { d: 30, t: 50 },
      start: "a1",
      toolFx: { breathing: { d: 0, t: -6, notNeeded: true, react: "Aira smiles politely. 'Okay lang po ako, salamat.' She doesn't need this right now." } },
      link: { ideal: "none", ok: ["info_desk"], why: "Aira is coping well. Thank her, let her keep her block together, and check back later. Sending her headcount to the Info Desk helps everyone." },
      place: "Wooden bench by the fence",
      shots: { bench: { img: "aira-bench", fx: 38.3, fy: 44 } },
      faces: ["focused", "helping", "steady", "warm"],
      esc: { shot: "bench", face: "focused", title: "Aira stepped away",
        text: "She thanked you politely and went back to her classmates." },
      nodes: {
        a1: {
          title: "We're okay here",
          shot: "bench", face: "helping",
          note: "Aira, in a yellow marshal armband, bends over her classmate on the bench. She talks calmly and keeps an eye on her block.",
          say: { en: "We're okay here. Jen got scared, but she's calming down. Is there any news on when we get the all-clear?",
                 tl: "Okay lang po kami dito. Natakot si Jen, pero kumakalma na siya. May balita na po ba kung kailan ang all-clear?" },
          tools: ["water", "breathing"],
          choices: [
            { id: "a1_good", good: true, label: "Respected her coping", d: -6, t: 16, next: "a2",
              say: { en: "Hi Aira. {ROLE_INTRO} You're doing a great job keeping your block together. There's no all-clear yet, and updates come from the Info Desk. Is there anything you or Jen need right now?",
                     tl: "Hi Aira. {ROLE_INTRO} Ang galing mo sa pag-asikaso sa block mo. Wala pang all-clear, at sa Info Desk lumalabas ang updates. May kailangan ba kayo ni Jen ngayon?" },
              fb: "A short, warm check-in respects how well she is coping. You answered honestly and asked what they need." },
            { id: "a1_force", label: "Forced PFA on someone coping", d: 10, t: -14, next: "a_push",
              say: { en: "You must be in shock. Sit down and tell me everything you felt during the earthquake.",
                     tl: "Siguradong na-shock ka. Upo ka muna at ikuwento mo lahat ng naramdaman mo nung lumindol." },
              fb: "Treating normal stress as shock, and pushing her to retell it, can make her feel worse. Not everyone needs PFA." },
            { id: "a1_task", label: "Gave an unsafe task", d: 14, t: -16, next: "a_push",
              say: { en: "Good, since you're fine, go back inside and check the classrooms for anyone left behind.",
                     tl: "Mabuti, okay ka naman. Bumalik ka sa loob at i-check mo ang mga classroom kung may naiwan." },
              fb: "No one should go back inside before the buildings are checked. Coping well does not make someone a search team." }
          ]
        },
        a_push: {
          title: "I'm really okay",
          shot: "bench", face: "focused",
          note: "Aira looks unsure. She glances at Jen, then back at you.",
          say: { en: "Uh... I'm really okay, po. We were told to stay here until the buildings are checked. Jen is the one who got scared earlier.",
                 tl: "Ah... okay lang po talaga ako. Ang bilin po sa amin, dito lang hanggang ma-check ang mga building. Si Jen po ang natakot kanina." },
          tools: ["water"],
          choices: [
            { id: "ap_good", good: true, label: "Listened and corrected course", d: -8, t: 14, next: "a2",
              say: { en: "You're right, and thank you for saying so. Please stay here with your block. Is there anything you or Jen need?",
                     tl: "Tama ka, at salamat sa pagsabi. Dito lang kayo ng block mo. May kailangan ba kayo ni Jen?" },
              fb: "Listening to her and correcting course quickly rebuilds trust." },
            { id: "ap_refer", label: "Referred without need", d: 6, t: -10, next: "a2",
              say: { en: "Okay, but you should still see a counselor right away.",
                     tl: "Sige, pero kailangan mo pa ring magpatingin sa counselor ngayon din." },
              fb: "Referring someone who is coping well uses up help that others urgently need, and can make her doubt herself." }
          ]
        },
        a2: {
          title: "The list on her phone",
          shot: "bench", face: "steady",
          note: "Aira straightens up and shows you a short list of names on her phone.",
          say: { en: "We're fine for now. I've counted my block, and everyone's here except two who went to the Info Desk. If there's anything I can help with, just tell me.",
                 tl: "Okay lang po kami for now. Nabilang ko na ang block namin, kumpleto maliban sa dalawang pumunta sa Info Desk. Kung may maitutulong po ako, sabihin niyo lang." },
          tools: ["water"],
          choices: [
            { id: "a2_good", good: true, label: "Used her strengths, reminded her to rest", d: -8, t: 14, next: "a_end",
              say: { en: "That's really helpful. Could you share that list with the Info Desk when you can? And take a break and drink some water too. You've been looking after everyone.",
                     tl: "Malaking tulong 'yan. Pakibigay mo ang listahan sa Info Desk pag may pagkakataon. At magpahinga ka rin at uminom ng tubig. Kanina mo pa inaasikaso ang lahat." },
              fb: "You gave her a safe, useful task and reminded her that helpers need rest too." },
            { id: "a2_push", label: "Ignored helper fatigue", d: 8, t: -10, next: "a_end",
              say: { en: "Great. You're the strong one, so you don't need a break. Keep going.",
                     tl: "Ayos. Ikaw ang matatag dito, kaya hindi mo na kailangan ng pahinga. Tuloy lang." },
              fb: "Helpers get tired too. Praising her for never resting can set her up for burnout." }
          ]
        },
        a_end: {
          title: "Back to her block",
          end: true,
          variants: [
            { minT: 55, shot: "bench", face: "warm",
              note: "Aira smiles and turns back to her classmate.",
              say: { en: "Thank you po. We'll stay right here together until the all-clear.",
                     tl: "Salamat po. Dito lang po kami, sabay-sabay hanggang all-clear." } },
            { shot: "bench", face: "steady",
              note: "Aira nods politely and turns back to her block.",
              say: { en: "Okay po. We'll stay here.", tl: "Sige po. Dito lang po kami." } }
          ]
        }
      }
    }
  ]
};
