/* SayKventures FM: full-motion clips, written by tools/clip-prep.py from tools/clips.json. Do not edit by hand.
   Keys follow the storyboard: "look", "<person>.<beat>", "<person>.<closing beat>.<version>", "<person>.walk".
   mode: "loop" starts and ends on the scene picture; "once" ends on a new pose that the game holds.
   loop: the file loops seamlessly (silent loops only). talk: when the speech starts and ends, in seconds.
   band: where the clip sits on the Look picture, as top and height in percent. */
window.SKV_CLIPS = {
  "quake": {
    "look": {
      "src": "clips/quake-look-court",
      "mode": "loop",
      "dur": 8.04,
      "loop": true,
      "vol": 0.6,
      "band": [
        12.33,
        75.33
      ]
    },
    "ben.b1": {
      "src": "clips/quake-ben-b1",
      "mode": "loop",
      "dur": 8.0,
      "talk": [
        0.24,
        7.34
      ]
    },
    "ben.b2": {
      "src": "clips/quake-ben-b2",
      "mode": "loop",
      "dur": 8.0,
      "talk": [
        0.54,
        7.58
      ],
      "voice": "matched to quake-ben-b1"
    },
    "ben.b_worse": {
      "src": "clips/quake-ben-b_worse",
      "mode": "loop",
      "dur": 8.0,
      "talk": [
        2.22,
        5.56
      ],
      "voice": "matched to quake-ben-b1"
    },
    "ben.b_end.1": {
      "src": "clips/quake-ben-b_end-1",
      "mode": "loop",
      "dur": 8.0,
      "talk": [
        0.36,
        7.26
      ],
      "voice": "matched to quake-ben-b1"
    },
    "ben.b_end.2": {
      "src": "clips/quake-ben-b_end-2",
      "mode": "once",
      "dur": 8.0,
      "talk": [
        1.22,
        3.62
      ],
      "voice": "matched to quake-ben-b1"
    },
    "ben.walk": {
      "src": "clips/quake-ben-walk",
      "mode": "once",
      "dur": 8.0
    }
  }
};
