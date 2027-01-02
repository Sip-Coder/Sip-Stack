// Studio Hummin expression presets. Pure data: names, looks, transitions and poses.
// Value-only tuning belongs in this file. No shader, picker, or helper code.

export const HUMMIN_EXPRESSION_IDS = ["neutral", "happy", "excited", "curious", "thinking", "surprised", "wink", "laugh", "love", "focused", "sleep", "rollSpiral", "blink", "wistful", "proud", "skeptical", "embarrassed", "determined", "tender", "mischievous", "concerned", "relieved", "sad", "confused", "shy", "amused", "bored", "nervous", "hopeful", "grateful", "annoyed", "awed", "content"];

export const HUMMIN_EXPRESSIONS = [
  {
    "id": "neutral",
    "label": "Neutral",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 1.0,
        "curve": -1.0,
        "tilt": 0,
        "width": 0.82,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 1.0,
        "curve": -1.0,
        "tilt": 0,
        "width": 0.82,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.0
    },
    "earRing": {
      "color": "#3fc9bd",
      "baseIntensity": 0.78,
      "pulseHz": 0.25,
      "amplitude": 0.06,
      "waveform": "sine"
    },
    "headDeg": {
      "pitch": 0.0,
      "yaw": 0.0,
      "roll": 0.0
    },
    "body": "Neutral stance; arms relaxed at the sides.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        2.0,
        6.4
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 300,
      "outMs": 360,
      "holdMs": 0,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.14,
      0.0,
      0,
      0,
      0
    ]
  },
  {
    "id": "happy",
    "label": "Happy",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 1.0,
        "tilt": 0,
        "width": 1.15,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 1.0,
        "tilt": 0,
        "width": 1.15,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.08
    },
    "earRing": {
      "color": "#4fe0c8",
      "baseIntensity": 0.78,
      "pulseHz": 0.6,
      "amplitude": 0.12,
      "waveform": "sine"
    },
    "headDeg": {
      "pitch": -2,
      "yaw": 0.0,
      "roll": 2
    },
    "body": "Chest lifts slightly; shoulders drop and relax.",
    "blink": {
      "behavior": "suppressed (the arcs already read as smiling eyes)",
      "intervalSec": [
        2.0,
        6.4
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 280,
      "outMs": 420,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.28,
      0.17,
      0,
      0,
      0
    ]
  },
  {
    "id": "excited",
    "label": "Excited",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 1.3,
        "curve": -1.3,
        "tilt": 0,
        "width": 1.3,
        "eyeY": 0.03,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.4,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.04
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 1.3,
        "curve": -1.3,
        "tilt": 0,
        "width": 1.3,
        "eyeY": 0.03,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.4,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.04
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.25
    },
    "earRing": {
      "color": "#5fffe0",
      "baseIntensity": 0.78,
      "pulseHz": 2.2,
      "amplitude": 0.3,
      "waveform": "pulse"
    },
    "headDeg": {
      "pitch": -4,
      "yaw": 0.0,
      "roll": 0
    },
    "body": "Weight on the toes, small bounce at 2 Hz; arms lift a little away from the body.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        3.0,
        6.0
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 160,
      "outMs": 380,
      "holdMs": 2400,
      "easing": "easeOutBack"
    },
    "mouth": [
      0.22,
      0.0,
      0.0,
      0.13,
      0
    ]
  },
  {
    "id": "curious",
    "label": "Curious",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 1.2,
        "curve": -1.2,
        "tilt": 0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.5,
        "browLift": 0.08,
        "gazeX": 0,
        "gazeY": 0.04
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.68,
        "curve": -0.68,
        "tilt": 0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.5,
        "browLift": -0.08,
        "gazeX": 0,
        "gazeY": 0.04
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.25,
        "gazeY": 0.1,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.05
    },
    "earRing": {
      "color": "#46d6e6",
      "baseIntensity": 0.78,
      "pulseHz": 0.9,
      "amplitude": 0.14,
      "waveform": "sine"
    },
    "headDeg": {
      "pitch": -2,
      "yaw": 6,
      "roll": 9
    },
    "body": "Leans slightly toward the subject; head leads the torso.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        2.5,
        5.5
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 240,
      "outMs": 360,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.1,
      0.0,
      0.0,
      0.07,
      0
    ]
  },
  {
    "id": "thinking",
    "label": "Thinking",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.8,
        "curve": -0.8,
        "tilt": 0,
        "width": 0.8,
        "eyeY": 0.0,
        "upperLid": 0.14,
        "upperLidAngle": -0.3,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.3,
        "browLift": 0,
        "gazeX": -0.13,
        "gazeY": 0.12
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.8,
        "curve": -0.8,
        "tilt": 0,
        "width": 0.8,
        "eyeY": 0.0,
        "upperLid": 0.14,
        "upperLidAngle": -0.3,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.3,
        "browLift": 0,
        "gazeX": 0.13,
        "gazeY": 0.12
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": -0.55,
        "gazeY": 0.45,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 0.95
    },
    "earRing": {
      "color": "#3aa9c9",
      "baseIntensity": 0.78,
      "pulseHz": 0.4,
      "amplitude": 0.1,
      "waveform": "sine"
    },
    "headDeg": {
      "pitch": -3,
      "yaw": -8,
      "roll": -5
    },
    "body": "One hand rises toward the chin or bib; weight shifts to one leg.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        3.5,
        7.0
      ],
      "speed": 0.8,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 380,
      "outMs": 460,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.15,
      0.0,
      -0.08,
      0,
      0
    ]
  },
  {
    "id": "surprised",
    "label": "Surprised",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 1.15,
        "curve": -1.15,
        "tilt": 0,
        "width": 0.85,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.02
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 1.15,
        "curve": -1.15,
        "tilt": 0,
        "width": 0.85,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.02
      },
      "eyeSpacing": 1.04,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.3
    },
    "earRing": {
      "color": "#bffcff",
      "baseIntensity": 0.78,
      "pulseHz": 0.0,
      "amplitude": 0.0,
      "waveform": "flash"
    },
    "headDeg": {
      "pitch": -6,
      "yaw": 0.0,
      "roll": 0.0
    },
    "body": "Head pulls back; shoulders rise; arms lift slightly.",
    "blink": {
      "behavior": "none on entry; one blink about 400 ms after the peak",
      "intervalSec": [
        2.0,
        6.4
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 90,
      "outMs": 300,
      "holdMs": 900,
      "easing": "easeOutCubic"
    },
    "mouth": [
      0.085,
      0.0,
      0.0,
      0.13,
      0
    ]
  },
  {
    "id": "wink",
    "label": "Wink",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 0.35,
        "tilt": 0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.36,
        "browLift": 0.08,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 1.0,
        "curve": -1.0,
        "tilt": 0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.36,
        "browLift": -0.08,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.05
    },
    "earRing": {
      "color": "#4fe0c8",
      "baseIntensity": 0.78,
      "pulseHz": 1.2,
      "amplitude": 0.18,
      "waveform": "pulse"
    },
    "headDeg": {
      "pitch": 0.0,
      "yaw": -3,
      "roll": 5
    },
    "body": "Small head cock toward the winked side; optional finger point.",
    "blink": {
      "behavior": "none during the wink",
      "intervalSec": [
        2.0,
        6.4
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 120,
      "outMs": 200,
      "holdMs": 700,
      "easing": "easeOutCubic"
    },
    "mouth": [
      0.23,
      0.1,
      0.09,
      0,
      0
    ]
  },
  {
    "id": "laugh",
    "label": "Laugh",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 1.6,
        "tilt": 0,
        "width": 1.2,
        "eyeY": 0.02,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.06
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 1.6,
        "tilt": 0,
        "width": 1.2,
        "eyeY": 0.02,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.06
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.2
    },
    "earRing": {
      "color": "#5fffe0",
      "baseIntensity": 0.78,
      "pulseHz": 3.0,
      "amplitude": 0.28,
      "waveform": "pulse"
    },
    "headDeg": {
      "pitch": -5,
      "yaw": 0.0,
      "roll": 0.0
    },
    "body": "Shoulders shake lightly at about 3 Hz; torso rocks back a little.",
    "blink": {
      "behavior": "suppressed",
      "intervalSec": [
        2.0,
        6.4
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 180,
      "outMs": 460,
      "holdMs": 2400,
      "easing": "easeOutBack"
    },
    "mouth": [
      0.26,
      0.06,
      0.0,
      0.145,
      0
    ]
  },
  {
    "id": "love",
    "label": "Love (code: hearts)",
    "eyes": {
      "posX": {
        "eyeShape": "heart",
        "shapeMix": 1,
        "openness": 1.0,
        "curve": -1.0,
        "tilt": 0,
        "width": 1.2,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "negX": {
        "eyeShape": "heart",
        "shapeMix": 1,
        "openness": 1.0,
        "curve": -1.0,
        "tilt": 0,
        "width": 1.2,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.15
    },
    "earRing": {
      "color": "#ff7fb0",
      "baseIntensity": 0.78,
      "pulseHz": 1.1,
      "amplitude": 0.25,
      "waveform": "heartbeat"
    },
    "headDeg": {
      "pitch": 2,
      "yaw": 0.0,
      "roll": 6
    },
    "body": "Right palm rests on the bib, slight bow (existing emote bow in hummin.js and hero-performance.js).",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        3.0,
        6.0
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 300,
      "outMs": 520,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.18,
      0.12,
      0,
      0,
      0
    ]
  },
  {
    "id": "focused",
    "label": "Focused",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.48,
        "curve": -0.85,
        "tilt": 0,
        "width": 1.08,
        "eyeY": 0.0,
        "upperLid": 0.18,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0,
        "browLift": -0.125,
        "gazeX": -0.085,
        "gazeY": 0.0
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.48,
        "curve": -0.85,
        "tilt": 0,
        "width": 1.08,
        "eyeY": 0.0,
        "upperLid": 0.18,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0,
        "browLift": -0.125,
        "gazeX": -0.085,
        "gazeY": 0.0
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.0
    },
    "earRing": {
      "color": "#2fb7d6",
      "baseIntensity": 0.78,
      "pulseHz": 0.5,
      "amplitude": 0.08,
      "waveform": "sine"
    },
    "headDeg": {
      "pitch": 3,
      "yaw": 0.0,
      "roll": 0.0
    },
    "body": "Still; shoulders square; small forward lean.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        4.0,
        8.0
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.05
    },
    "transition": {
      "inMs": 260,
      "outMs": 340,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.125,
      0.0,
      0,
      0,
      0
    ]
  },
  {
    "id": "sleep",
    "label": "Sleep (code: sleepy)",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 1.1,
        "curve": -1,
        "tilt": 0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": -0.05
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 1.1,
        "curve": -1,
        "tilt": 0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": -0.05
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 0.55
    },
    "earRing": {
      "color": "#1f6f86",
      "baseIntensity": 0.35,
      "pulseHz": 0.2,
      "amplitude": 0.25,
      "waveform": "breath"
    },
    "headDeg": {
      "pitch": 8,
      "yaw": 0.0,
      "roll": 0.0
    },
    "body": "Head droops; shoulders settle; slow breathing sway.",
    "blink": {
      "behavior": "closed; slow reopen on wake",
      "intervalSec": [
        2.0,
        6.4
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 900,
      "outMs": 700,
      "holdMs": 0,
      "easing": "easeInOutSine"
    },
    "mouth": [
      0.08,
      0.0,
      0,
      0,
      0
    ]
  },
  {
    "id": "rollSpiral",
    "label": "Roll spiral",
    "eyes": {
      "posX": {
        "eyeShape": "spiral",
        "shapeMix": 1,
        "openness": 1.0,
        "curve": -1.0,
        "tilt": 0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "negX": {
        "eyeShape": "spiral",
        "shapeMix": 1,
        "openness": 1.0,
        "curve": -1.0,
        "tilt": 0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.0
    },
    "earRing": {
      "color": "#3fc9bd",
      "baseIntensity": 0.78,
      "pulseHz": 4.0,
      "amplitude": 0.3,
      "waveform": "pulse"
    },
    "headDeg": {
      "pitch": 0.0,
      "yaw": 0.0,
      "roll": 0.0
    },
    "body": "Existing roll animation; no extra pose.",
    "blink": {
      "behavior": "none",
      "intervalSec": [
        2.0,
        6.4
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 120,
      "outMs": 260,
      "holdMs": 0,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.18,
      0.0,
      0.0,
      0.0,
      0.06
    ]
  },
  {
    "id": "blink",
    "label": "Blink",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": -0.0,
        "tilt": 0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": -0.0,
        "tilt": 0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.0
    },
    "earRing": {
      "color": "#3fc9bd",
      "baseIntensity": 0.78,
      "pulseHz": 0.25,
      "amplitude": 0.06,
      "waveform": "sine"
    },
    "headDeg": {
      "pitch": 0.0,
      "yaw": 0.0,
      "roll": 0.0
    },
    "body": "Neutral stance; arms relaxed at the sides.",
    "blink": {
      "behavior": "this IS the blink",
      "intervalSec": [
        2.0,
        6.4
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 70,
      "outMs": 150,
      "holdMs": 20,
      "easing": "smoothstep"
    },
    "mouth": [
      0.13,
      0.05,
      0,
      0,
      0
    ]
  },
  {
    "id": "wistful",
    "label": "Wistful",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.76,
        "curve": -0.76,
        "tilt": 0,
        "width": 0.9,
        "eyeY": 0.0,
        "upperLid": 0.16,
        "upperLidAngle": -0.4,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.4,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": -0.12
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.76,
        "curve": -0.76,
        "tilt": 0,
        "width": 0.9,
        "eyeY": 0.0,
        "upperLid": 0.16,
        "upperLidAngle": -0.4,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.4,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": -0.12
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.4,
        "gazeY": 0.5,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 0.85
    },
    "earRing": {
      "color": "#7f9fe0",
      "baseIntensity": 0.78,
      "pulseHz": 0.22,
      "amplitude": 0.18,
      "waveform": "breath"
    },
    "headDeg": {
      "pitch": -4,
      "yaw": 7,
      "roll": 4
    },
    "body": "Still; one hand loosely at the scarf; slow breathing.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        3.0,
        6.5
      ],
      "speed": 0.7,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 520,
      "outMs": 640,
      "holdMs": 2400,
      "easing": "easeInOutSine"
    },
    "mouth": [
      0.12,
      -0.065,
      0,
      0,
      0
    ]
  },
  {
    "id": "proud",
    "label": "Proud",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 0.65,
        "tilt": 0,
        "width": 1.12,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.7,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.08
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 0.65,
        "tilt": 0,
        "width": 1.12,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.7,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.08
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.12
    },
    "earRing": {
      "color": "#ffd166",
      "baseIntensity": 0.78,
      "pulseHz": 0.5,
      "amplitude": 0.14,
      "waveform": "sine"
    },
    "headDeg": {
      "pitch": -7,
      "yaw": 0.0,
      "roll": -2
    },
    "body": "Chest out, shoulders back, hands on hips or arms folded; chin up.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        3.0,
        6.0
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 360,
      "outMs": 480,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.24,
      0.09,
      0.04,
      0,
      0
    ]
  },
  {
    "id": "skeptical",
    "label": "Skeptical",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.48,
        "curve": -0.48,
        "tilt": 0,
        "width": 1.04,
        "eyeY": 0.0,
        "upperLid": 0.14,
        "upperLidAngle": -0.6,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.6,
        "browLift": 0.08,
        "gazeX": 0.09,
        "gazeY": -0.01
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 1.1,
        "curve": -1.1,
        "tilt": 0,
        "width": 1.04,
        "eyeY": 0.0,
        "upperLid": 0.14,
        "upperLidAngle": -0.6,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.6,
        "browLift": -0.08,
        "gazeX": -0.09,
        "gazeY": -0.01
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": -0.45,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 0.98
    },
    "earRing": {
      "color": "#3fc9bd",
      "baseIntensity": 0.78,
      "pulseHz": 0.3,
      "amplitude": 0.05,
      "waveform": "sine"
    },
    "headDeg": {
      "pitch": 1,
      "yaw": -5,
      "roll": -8
    },
    "body": "Weight on one hip; arms fold or one hand on hip.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        3.5,
        7.0
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 300,
      "outMs": 380,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.19,
      0.0,
      -0.065,
      0,
      0
    ]
  },
  {
    "id": "embarrassed",
    "label": "Embarrassed",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.68,
        "curve": -0.68,
        "tilt": 0,
        "width": 0.65,
        "eyeY": -0.01,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.2,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": -0.09
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.68,
        "curve": -0.68,
        "tilt": 0,
        "width": 0.65,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.2,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": -0.09
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.5,
        "gazeY": -0.45,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#6fd0d8",
      "glow": 0.95
    },
    "earRing": {
      "color": "#ff9a76",
      "baseIntensity": 0.78,
      "pulseHz": 1.6,
      "amplitude": 0.22,
      "waveform": "pulse"
    },
    "headDeg": {
      "pitch": 6,
      "yaw": 9,
      "roll": 5
    },
    "body": "Shoulders rise toward the helmet; one hand rubs the back of the helmet or holds the other arm.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        1.6,
        3.5
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.35
    },
    "transition": {
      "inMs": 260,
      "outMs": 520,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.095,
      0.0,
      0.0,
      0.0,
      0.04
    ]
  },
  {
    "id": "determined",
    "label": "Determined",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 0.1,
        "tilt": 0.44800000000000006,
        "width": 1.18,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.8,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 0.1,
        "tilt": 0.44800000000000006,
        "width": 1.18,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.8,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.15
    },
    "earRing": {
      "color": "#2aa8ff",
      "baseIntensity": 0.78,
      "pulseHz": 1.0,
      "amplitude": 0.16,
      "waveform": "pulse"
    },
    "headDeg": {
      "pitch": 4,
      "yaw": 0.0,
      "roll": 0.0
    },
    "body": "Feet planted, fists lightly closed, forward lean from the hips.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        5.0,
        9.0
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.0
    },
    "transition": {
      "inMs": 220,
      "outMs": 320,
      "holdMs": 2400,
      "easing": "easeOutCubic"
    },
    "mouth": [
      0.2,
      -0.065,
      0,
      0,
      0
    ]
  },
  {
    "id": "tender",
    "label": "Tender",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.85,
        "curve": -0.85,
        "tilt": 0,
        "width": 1.17,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0.175,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.3,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.85,
        "curve": -0.85,
        "tilt": 0,
        "width": 1.17,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0.175,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.3,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#6ad6d2",
      "glow": 0.95
    },
    "earRing": {
      "color": "#ffb3c7",
      "baseIntensity": 0.78,
      "pulseHz": 0.3,
      "amplitude": 0.2,
      "waveform": "breath"
    },
    "headDeg": {
      "pitch": 3,
      "yaw": 0.0,
      "roll": 6
    },
    "body": "Head inclines toward the other; hands open and relaxed in front.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        3.0,
        6.0
      ],
      "speed": 0.75,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 460,
      "outMs": 600,
      "holdMs": 2400,
      "easing": "easeInOutSine"
    },
    "mouth": [
      0.15,
      0.095,
      0,
      0,
      0
    ]
  },
  {
    "id": "mischievous",
    "label": "Mischievous",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 0.45,
        "tilt": 0,
        "width": 1.07,
        "eyeY": 0.0,
        "upperLid": 0.17,
        "upperLidAngle": 0.65,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.65,
        "browLift": 0.08,
        "gazeX": 0,
        "gazeY": 0.02
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.83,
        "curve": -0.83,
        "tilt": 0,
        "width": 1.07,
        "eyeY": 0.0,
        "upperLid": 0.17,
        "upperLidAngle": 0.65,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.65,
        "browLift": -0.08,
        "gazeX": 0,
        "gazeY": 0.02
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.55,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.1
    },
    "earRing": {
      "color": "#b48cff",
      "baseIntensity": 0.78,
      "pulseHz": 1.8,
      "amplitude": 0.24,
      "waveform": "pulse"
    },
    "headDeg": {
      "pitch": 2,
      "yaw": -6,
      "roll": -7
    },
    "body": "Leans in; hands clasped or one finger raised; slight crouch.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        2.5,
        5.0
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 200,
      "outMs": 340,
      "holdMs": 2400,
      "easing": "easeOutBack"
    },
    "mouth": [
      0.24,
      0.055,
      0.13,
      0,
      0
    ]
  },
  {
    "id": "concerned",
    "label": "Concerned",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.94,
        "curve": -0.94,
        "tilt": 0,
        "width": 1.06,
        "eyeY": 0.0,
        "upperLid": 0.12,
        "upperLidAngle": -0.72,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.72,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.94,
        "curve": -0.94,
        "tilt": 0,
        "width": 1.06,
        "eyeY": 0.0,
        "upperLid": 0.12,
        "upperLidAngle": -0.72,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.72,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": -0.1,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 0.9
    },
    "earRing": {
      "color": "#f2c14e",
      "baseIntensity": 0.78,
      "pulseHz": 0.7,
      "amplitude": 0.16,
      "waveform": "sine"
    },
    "headDeg": {
      "pitch": 4,
      "yaw": 0.0,
      "roll": 5
    },
    "body": "Leans toward the other; one hand reaches out or rests on the chest.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        2.5,
        5.5
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 380,
      "outMs": 480,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.19,
      0.0,
      0.0,
      0.0,
      0.062
    ]
  },
  {
    "id": "relieved",
    "label": "Relieved",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 0.9,
        "tilt": 0,
        "width": 0.84,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.35,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": -0.08
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 0.9,
        "tilt": 0,
        "width": 0.84,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.35,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": -0.08
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 0.95
    },
    "earRing": {
      "color": "#6fe3b0",
      "baseIntensity": 0.78,
      "pulseHz": 0.25,
      "amplitude": 0.22,
      "waveform": "breath"
    },
    "headDeg": {
      "pitch": 6,
      "yaw": 0.0,
      "roll": 0.0
    },
    "body": "Shoulders drop on a long exhale; arms loosen.",
    "blink": {
      "behavior": "one slow blink (blinkSpeed 0.6) on entry",
      "intervalSec": [
        2.0,
        6.4
      ],
      "speed": 0.6,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 420,
      "outMs": 560,
      "holdMs": 2400,
      "easing": "easeInOutSine"
    },
    "mouth": [
      0.09,
      0.0,
      0.0,
      0.055,
      0
    ]
  },
  {
    "id": "sad",
    "label": "Sad",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.94,
        "curve": -0.94,
        "tilt": 0,
        "width": 0.95,
        "eyeY": 0.0,
        "upperLid": 0.15,
        "upperLidAngle": -0.82,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.82,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": -0.055
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.94,
        "curve": -0.94,
        "tilt": 0,
        "width": 0.95,
        "eyeY": 0.0,
        "upperLid": 0.15,
        "upperLidAngle": -0.82,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.82,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": -0.055
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": -0.5,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 0.7
    },
    "earRing": {
      "color": "#3b6f9e",
      "baseIntensity": 0.5,
      "pulseHz": 0.18,
      "amplitude": 0.2,
      "waveform": "breath"
    },
    "headDeg": {
      "pitch": 9,
      "yaw": 0.0,
      "roll": 3
    },
    "body": "Shoulders slump; head hangs; arms hang close to the body.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        2.0,
        4.5
      ],
      "speed": 0.7,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 560,
      "outMs": 700,
      "holdMs": 2400,
      "easing": "easeInOutSine"
    },
    "mouth": [
      0.24,
      -0.135,
      0,
      0,
      0
    ]
  },
  {
    "id": "confused",
    "label": "Confused",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 1.0,
        "curve": -1.0,
        "tilt": 0,
        "width": 0.93,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.7,
        "browLift": 0.08,
        "gazeX": 0,
        "gazeY": 0.02
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.5,
        "curve": -0.5,
        "tilt": 0,
        "width": 0.93,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.7,
        "browLift": -0.08,
        "gazeX": 0,
        "gazeY": 0.02
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": -0.3,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.0
    },
    "earRing": {
      "color": "#3fc9bd",
      "baseIntensity": 0.78,
      "pulseHz": 1.3,
      "amplitude": 0.15,
      "waveform": "flicker"
    },
    "headDeg": {
      "pitch": -1,
      "yaw": 4,
      "roll": 11
    },
    "body": "Head cocks; one palm turns up in a small shrug.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        2.0,
        4.5
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.3
    },
    "transition": {
      "inMs": 260,
      "outMs": 360,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.15,
      0.0,
      0.1,
      0.0,
      0.045
    ]
  },
  {
    "id": "shy",
    "label": "Shy",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.62,
        "curve": -0.62,
        "tilt": 0,
        "width": 0.84,
        "eyeY": 0.0,
        "upperLid": 0.08,
        "upperLidAngle": 0.0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0.1,
        "gazeY": -0.11
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.62,
        "curve": -0.62,
        "tilt": 0,
        "width": 0.84,
        "eyeY": 0.0,
        "upperLid": 0.08,
        "upperLidAngle": 0.0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": -0.1,
        "gazeY": -0.11
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": -0.5,
        "gazeY": -0.4,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 0.9
    },
    "earRing": {
      "color": "#ffb3c7",
      "baseIntensity": 0.78,
      "pulseHz": 0.8,
      "amplitude": 0.14,
      "waveform": "sine"
    },
    "headDeg": {
      "pitch": 7,
      "yaw": -10,
      "roll": 6
    },
    "body": "Turns slightly away; hands together in front; shoulders drawn in.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        1.8,
        4.0
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.3
    },
    "transition": {
      "inMs": 340,
      "outMs": 480,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.08,
      0.07,
      0,
      0,
      0
    ]
  },
  {
    "id": "amused",
    "label": "Amused",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 1.2,
        "tilt": 0,
        "width": 1.2,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.27,
        "browLift": 0.08,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 0.4,
        "tilt": 0,
        "width": 1.2,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.27,
        "browLift": -0.08,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.1
    },
    "earRing": {
      "color": "#4fe0c8",
      "baseIntensity": 0.78,
      "pulseHz": 1.4,
      "amplitude": 0.18,
      "waveform": "pulse"
    },
    "headDeg": {
      "pitch": -2,
      "yaw": 0.0,
      "roll": -4
    },
    "body": "Small shoulder bounce; head tips back slightly.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        2.0,
        6.4
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 220,
      "outMs": 400,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.24,
      0.12,
      -0.075,
      0,
      0
    ]
  },
  {
    "id": "bored",
    "label": "Bored",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.83,
        "curve": -0.83,
        "tilt": 0,
        "width": 1.08,
        "eyeY": 0.0,
        "upperLid": 0.245,
        "upperLidAngle": 0.0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": -0.08,
        "gazeY": 0.04
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.83,
        "curve": -0.83,
        "tilt": 0,
        "width": 1.08,
        "eyeY": 0.0,
        "upperLid": 0.245,
        "upperLidAngle": 0.0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0.08,
        "gazeY": 0.04
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.6,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 0.8
    },
    "earRing": {
      "color": "#3a8f9c",
      "baseIntensity": 0.55,
      "pulseHz": 0.15,
      "amplitude": 0.1,
      "waveform": "breath"
    },
    "headDeg": {
      "pitch": 3,
      "yaw": 8,
      "roll": -6
    },
    "body": "Weight slumps to one side; arms hang or cross.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        1.8,
        4.0
      ],
      "speed": 0.6,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 600,
      "outMs": 600,
      "holdMs": 2400,
      "easing": "easeInOutSine"
    },
    "mouth": [
      0.2,
      0.0,
      0,
      0,
      0
    ]
  },
  {
    "id": "nervous",
    "label": "Nervous",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 1.1,
        "curve": -1.1,
        "tilt": 0,
        "width": 0.72,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.38,
        "browLift": 0.08,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.92,
        "curve": -0.92,
        "tilt": 0,
        "width": 0.72,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.38,
        "browLift": -0.08,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.0
    },
    "earRing": {
      "color": "#f2c14e",
      "baseIntensity": 0.78,
      "pulseHz": 2.6,
      "amplitude": 0.2,
      "waveform": "flicker"
    },
    "headDeg": {
      "pitch": 2,
      "yaw": 0.0,
      "roll": 3
    },
    "body": "Hands fidget at the apron or scarf; small weight shifts.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        1.2,
        3.0
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.4
    },
    "transition": {
      "inMs": 200,
      "outMs": 380,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.21,
      0.0,
      0.0,
      0.0,
      0.038
    ]
  },
  {
    "id": "hopeful",
    "label": "Hopeful",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 1.2,
        "curve": -1.2,
        "tilt": 0,
        "width": 1.04,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.25,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.13
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 1.2,
        "curve": -1.2,
        "tilt": 0,
        "width": 1.04,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": -0.25,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.13
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.45,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.08
    },
    "earRing": {
      "color": "#8fe8ff",
      "baseIntensity": 0.78,
      "pulseHz": 0.45,
      "amplitude": 0.2,
      "waveform": "breath"
    },
    "headDeg": {
      "pitch": -5,
      "yaw": 0.0,
      "roll": 3
    },
    "body": "Rises slightly; hands come together at the chest.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        3.0,
        6.0
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 400,
      "outMs": 500,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.21,
      0.11,
      0,
      0,
      0
    ]
  },
  {
    "id": "grateful",
    "label": "Grateful",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 0.67,
        "tilt": 0,
        "width": 1.06,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": -0.08
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0,
        "openness": 0.1,
        "curve": 0.67,
        "tilt": 0,
        "width": 1.06,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": -0.08
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#6ad6d2",
      "glow": 1.05
    },
    "earRing": {
      "color": "#ffd6a0",
      "baseIntensity": 0.78,
      "pulseHz": 0.35,
      "amplitude": 0.2,
      "waveform": "breath"
    },
    "headDeg": {
      "pitch": 10,
      "yaw": 0.0,
      "roll": 0.0
    },
    "body": "Small bow of the head and chest; one hand on the chest.",
    "blink": {
      "behavior": "one slow blink on entry",
      "intervalSec": [
        2.0,
        6.4
      ],
      "speed": 0.7,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 420,
      "outMs": 600,
      "holdMs": 2400,
      "easing": "easeInOutSine"
    },
    "mouth": [
      0.15,
      0.08,
      0,
      0,
      0
    ]
  },
  {
    "id": "annoyed",
    "label": "Annoyed",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.74,
        "curve": -0.74,
        "tilt": 0,
        "width": 1.17,
        "eyeY": 0.0,
        "upperLid": 0.22,
        "upperLidAngle": 0.65,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.65,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.74,
        "curve": -0.74,
        "tilt": 0,
        "width": 1.17,
        "eyeY": 0.0,
        "upperLid": 0.22,
        "upperLidAngle": 0.65,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 1,
        "browTilt": 0.65,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.0
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 0.9
    },
    "earRing": {
      "color": "#ff8a4c",
      "baseIntensity": 0.78,
      "pulseHz": 0.9,
      "amplitude": 0.12,
      "waveform": "sine"
    },
    "headDeg": {
      "pitch": 2,
      "yaw": -4,
      "roll": -3
    },
    "body": "Arms cross; weight shifts back.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        3.0,
        6.0
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 240,
      "outMs": 380,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.22,
      0.0,
      0,
      0,
      0
    ]
  },
  {
    "id": "awed",
    "label": "Awed",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 1.32,
        "curve": -1.32,
        "tilt": 0,
        "width": 1.27,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.05
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 1.32,
        "curve": -1.32,
        "tilt": 0,
        "width": 1.27,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.05
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.5,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.3
    },
    "earRing": {
      "color": "#bffcff",
      "baseIntensity": 0.78,
      "pulseHz": 0.35,
      "amplitude": 0.25,
      "waveform": "breath"
    },
    "headDeg": {
      "pitch": -8,
      "yaw": 0.0,
      "roll": 0.0
    },
    "body": "Head tips back; arms lower slowly; still.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        4.0,
        8.0
      ],
      "speed": 1.0,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 300,
      "outMs": 600,
      "holdMs": 2400,
      "easing": "easeInOutCubic"
    },
    "mouth": [
      0.15,
      0.0,
      0.0,
      0.16,
      0
    ]
  },
  {
    "id": "content",
    "label": "Content",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.8,
        "curve": -0.8,
        "tilt": 0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.21,
        "upperLidAngle": 0.0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.01
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1,
        "openness": 0.8,
        "curve": -0.8,
        "tilt": 0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.21,
        "upperLidAngle": 0.0,
        "lowerLid": 0,
        "lowerLidAngle": 0,
        "brow": 0,
        "browTilt": 0.0,
        "browLift": 0,
        "gazeX": 0,
        "gazeY": 0.01
      },
      "eyeSpacing": 1.0,
      "gaze": {
        "gazeX": 0.0,
        "gazeY": 0.0,
        "highlight": 1.0
      }
    },
    "emissive": {
      "phosphor": "#53c4cc",
      "glow": 1.0
    },
    "earRing": {
      "color": "#3fc9bd",
      "baseIntensity": 0.78,
      "pulseHz": 0.22,
      "amplitude": 0.1,
      "waveform": "breath"
    },
    "headDeg": {
      "pitch": 0.0,
      "yaw": 0.0,
      "roll": 2
    },
    "body": "Relaxed stance; slow breathing.",
    "blink": {
      "behavior": "normal",
      "intervalSec": [
        3.0,
        6.5
      ],
      "speed": 0.85,
      "doubleBlinkChance": 0.16
    },
    "transition": {
      "inMs": 480,
      "outMs": 560,
      "holdMs": 2400,
      "easing": "easeInOutSine"
    },
    "mouth": [
      0.19,
      0.076,
      0,
      0,
      0
    ]
  }
];
