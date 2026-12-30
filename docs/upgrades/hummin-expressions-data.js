// Studio Hummin expression presets. Pure data: names, looks, transitions and poses.
// Value-only tuning belongs in this file. No shader, picker, or helper code.

export const HUMMIN_EXPRESSION_IDS = ["neutral", "happy", "excited", "curious", "thinking", "surprised", "wink", "laugh", "love", "focused", "sleep", "rollSpiral", "blink", "wistful", "proud", "skeptical", "embarrassed", "determined", "tender", "mischievous", "concerned", "relieved", "sad", "confused", "shy", "amused", "bored", "nervous", "hopeful", "grateful", "annoyed", "awed", "content"];

export const HUMMIN_EXPRESSIONS = [
  {
    "id": "neutral",
    "label": "Neutral",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 1.0,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 1.0,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "happy",
    "label": "Happy",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.95,
        "curve": 1.35,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.35,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.95,
        "curve": 1.35,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.35,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "excited",
    "label": "Excited",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 1.1,
        "curve": 1.5,
        "tilt": 0.0,
        "width": 1.08,
        "eyeY": 0.03,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.45,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 1.1,
        "curve": 1.5,
        "tilt": 0.0,
        "width": 1.08,
        "eyeY": 0.03,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.45,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "curious",
    "label": "Curious",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1.0,
        "openness": 1.05,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 0.95,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.25,
        "browTilt": -0.3,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1.0,
        "openness": 1.05,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 0.95,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.25,
        "browTilt": -0.3,
        "browLift": 0.0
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
    }
  },
  {
    "id": "thinking",
    "label": "Thinking",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.8,
        "curve": 0.7,
        "tilt": 0.0,
        "width": 0.9,
        "eyeY": 0.0,
        "upperLid": 0.15,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.8,
        "curve": 0.7,
        "tilt": 0.0,
        "width": 0.9,
        "eyeY": 0.0,
        "upperLid": 0.15,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "surprised",
    "label": "Surprised",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1.0,
        "openness": 1.2,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 0.9,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.6,
        "browTilt": 0.0,
        "browLift": 0.5
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1.0,
        "openness": 1.2,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 0.9,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.6,
        "browTilt": 0.0,
        "browLift": 0.5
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
    }
  },
  {
    "id": "wink",
    "label": "Wink",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.35,
        "curve": 1.35,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.6,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 1.0,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "laugh",
    "label": "Laugh",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.85,
        "curve": 1.6,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.02,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.7,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.85,
        "curve": 1.6,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.02,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.7,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "love",
    "label": "Love (code: hearts)",
    "eyes": {
      "posX": {
        "eyeShape": "heart",
        "shapeMix": 1.0,
        "openness": 1.0,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "heart",
        "shapeMix": 1.0,
        "openness": 1.0,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "focused",
    "label": "Focused",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.85,
        "curve": 0.55,
        "tilt": 0.8,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.25,
        "upperLidAngle": 0.6,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.8,
        "browTilt": 0.8,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.85,
        "curve": 0.55,
        "tilt": 0.8,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.25,
        "upperLidAngle": 0.6,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.8,
        "browTilt": 0.8,
        "browLift": 0.0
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
    }
  },
  {
    "id": "sleep",
    "label": "Sleep (code: sleepy)",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.12,
        "curve": -0.6,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.12,
        "curve": -0.6,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "rollSpiral",
    "label": "Roll spiral",
    "eyes": {
      "posX": {
        "eyeShape": "spiral",
        "shapeMix": 1.0,
        "openness": 1.0,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "spiral",
        "shapeMix": 1.0,
        "openness": 1.0,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "blink",
    "label": "Blink",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.05,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.05,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "wistful",
    "label": "Wistful",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.8,
        "curve": 0.6,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.35,
        "upperLidAngle": -0.3,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.8,
        "curve": 0.6,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.35,
        "upperLidAngle": -0.3,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "proud",
    "label": "Proud",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.9,
        "curve": 1.1,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.15,
        "upperLidAngle": 0.0,
        "lowerLid": 0.4,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.9,
        "curve": 1.1,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.15,
        "upperLidAngle": 0.0,
        "lowerLid": 0.4,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "skeptical",
    "label": "Skeptical",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 1.0,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.45,
        "upperLidAngle": 0.2,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.7,
        "browTilt": -0.6,
        "browLift": 0.6
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 1.0,
        "curve": 0.8,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.15,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "embarrassed",
    "label": "Embarrassed",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.85,
        "curve": 0.9,
        "tilt": 0.0,
        "width": 0.92,
        "eyeY": -0.01,
        "upperLid": 0.2,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.85,
        "curve": 0.9,
        "tilt": 0.0,
        "width": 0.92,
        "eyeY": 0.0,
        "upperLid": 0.2,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "determined",
    "label": "Determined",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.8,
        "curve": 0.3,
        "tilt": 1.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.3,
        "upperLidAngle": 0.8,
        "lowerLid": 0.2,
        "lowerLidAngle": 0.0,
        "brow": 1.0,
        "browTilt": 1.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.8,
        "curve": 0.3,
        "tilt": 1.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.3,
        "upperLidAngle": 0.8,
        "lowerLid": 0.2,
        "lowerLidAngle": 0.0,
        "brow": 1.0,
        "browTilt": 1.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "tender",
    "label": "Tender",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.85,
        "curve": 1.15,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.25,
        "upperLidAngle": 0.0,
        "lowerLid": 0.3,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.85,
        "curve": 1.15,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.25,
        "upperLidAngle": 0.0,
        "lowerLid": 0.3,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "mischievous",
    "label": "Mischievous",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 1.0,
        "curve": 0.9,
        "tilt": 0.4,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.5,
        "upperLidAngle": 0.5,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 1.0,
        "curve": 1.3,
        "tilt": 0.4,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.3,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "concerned",
    "label": "Concerned",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.9,
        "curve": 0.7,
        "tilt": -0.8,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.2,
        "upperLidAngle": -0.6,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.6,
        "browTilt": -0.8,
        "browLift": 0.3
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.9,
        "curve": 0.7,
        "tilt": -0.8,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.2,
        "upperLidAngle": -0.6,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.6,
        "browTilt": -0.8,
        "browLift": 0.3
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
    }
  },
  {
    "id": "relieved",
    "label": "Relieved",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.75,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.2,
        "upperLidAngle": 0.0,
        "lowerLid": 0.3,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.75,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.2,
        "upperLidAngle": 0.0,
        "lowerLid": 0.3,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "sad",
    "label": "Sad",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.75,
        "curve": -0.4,
        "tilt": -1.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.35,
        "upperLidAngle": -0.8,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.5,
        "browTilt": -1.0,
        "browLift": 0.4
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.75,
        "curve": -0.4,
        "tilt": -1.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.35,
        "upperLidAngle": -0.8,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.5,
        "browTilt": -1.0,
        "browLift": 0.4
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
    }
  },
  {
    "id": "confused",
    "label": "Confused",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 0.8,
        "openness": 1.1,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.4,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 1.0,
        "curve": 0.7,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.35,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.4,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "shy",
    "label": "Shy",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.8,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 0.85,
        "eyeY": 0.0,
        "upperLid": 0.2,
        "upperLidAngle": 0.0,
        "lowerLid": 0.2,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.8,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 0.85,
        "eyeY": 0.0,
        "upperLid": 0.2,
        "upperLidAngle": 0.0,
        "lowerLid": 0.2,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "amused",
    "label": "Amused",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 1.0,
        "curve": 1.3,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.5,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 1.0,
        "curve": 1.3,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.3,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "bored",
    "label": "Bored",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.7,
        "curve": 0.2,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.55,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.7,
        "curve": 0.2,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.55,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "nervous",
    "label": "Nervous",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 0.6,
        "openness": 1.05,
        "curve": 1.0,
        "tilt": -0.4,
        "width": 0.85,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 0.6,
        "openness": 1.05,
        "curve": 1.0,
        "tilt": -0.4,
        "width": 0.85,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  },
  {
    "id": "hopeful",
    "label": "Hopeful",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 0.5,
        "openness": 1.05,
        "curve": 1.0,
        "tilt": -0.5,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.4,
        "browTilt": -0.5,
        "browLift": 0.4
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 0.5,
        "openness": 1.05,
        "curve": 1.0,
        "tilt": -0.5,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.4,
        "browTilt": -0.5,
        "browLift": 0.4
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
    }
  },
  {
    "id": "grateful",
    "label": "Grateful",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.85,
        "curve": 1.2,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.15,
        "upperLidAngle": 0.0,
        "lowerLid": 0.45,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.85,
        "curve": 1.2,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.15,
        "upperLidAngle": 0.0,
        "lowerLid": 0.45,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
      "pitch": 5,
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
    }
  },
  {
    "id": "annoyed",
    "label": "Annoyed",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.7,
        "curve": 0.1,
        "tilt": 0.7,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.5,
        "upperLidAngle": 0.6,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.6,
        "browTilt": 0.7,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.7,
        "curve": 0.1,
        "tilt": 0.7,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.5,
        "upperLidAngle": 0.6,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.6,
        "browTilt": 0.7,
        "browLift": 0.0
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
    }
  },
  {
    "id": "awed",
    "label": "Awed",
    "eyes": {
      "posX": {
        "eyeShape": "dot",
        "shapeMix": 1.0,
        "openness": 1.2,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 1.05,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.5,
        "browTilt": 0.0,
        "browLift": 0.5
      },
      "negX": {
        "eyeShape": "dot",
        "shapeMix": 1.0,
        "openness": 1.2,
        "curve": 1.0,
        "tilt": 0.0,
        "width": 1.05,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.0,
        "lowerLidAngle": 0.0,
        "brow": 0.5,
        "browTilt": 0.0,
        "browLift": 0.5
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
    }
  },
  {
    "id": "content",
    "label": "Content",
    "eyes": {
      "posX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.9,
        "curve": 1.05,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.25,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
      },
      "negX": {
        "eyeShape": "arc",
        "shapeMix": 0.0,
        "openness": 0.9,
        "curve": 1.05,
        "tilt": 0.0,
        "width": 1.0,
        "eyeY": 0.0,
        "upperLid": 0.0,
        "upperLidAngle": 0.0,
        "lowerLid": 0.25,
        "lowerLidAngle": 0.0,
        "brow": 0.0,
        "browTilt": 0.0,
        "browLift": 0.0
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
    }
  }
];
