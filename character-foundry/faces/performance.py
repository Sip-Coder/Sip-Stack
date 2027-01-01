"""Offline expression rehearsal. Unit controls are artistic weights, never AU scores."""
import argparse
import json
import math
from pathlib import Path

FPS = 60
DURATION = 8
# Direction, smile, opening, brow lift, first and second blink.
CAST = {
    "Sippy": (1, .49, .35, .45, .56, 4.34),
    "Roma": (-1, .42, .32, .55, 1.01, 4.75),
    "Chef-Leo": (1, .31, .29, .39, .78, 4.54),
    "Aline": (-1, .37, .31, .48, 1.15, 4.18),
}
CUES = [(0, "rest"), (1, "welcome"), (2.9, "concern"), (4.9, "surprise"), (6.3, "settle")]


def ramp(t, start, end):
    u = min(1., max(0., (t-start)/(end-start)))
    return u*u*u*(10+u*(-15+6*u))


def envelope(t, start, apex, release, end):
    return ramp(t, start, apex)*(1-ramp(t, release, end))


def pose(subject, seconds):
    """Absolute time, no randomness or hidden state. Left and right are anatomical."""
    direction, smile, opening, brow, first, second = CAST[subject]
    t = seconds % DURATION
    def cue(offset=0):
        return envelope(t-offset, 1, 1.81, 2.36, 3.25)
    concern = envelope(t, 2.91, 3.67, 4.18, 5.09)
    surprise = envelope(t, 4.92, 5.37, 5.72, 6.64)
    breathe = (.5-.5*math.cos(math.tau*t/4))**2
    weight = {"browInnerUp": brow*(.67*concern+surprise),
              "jawOpen": opening*envelope(t, 5.04, 5.55, 5.89, 6.84)+.073*cue(.11)+.022*breathe,
              "mouthFunnel": .14*surprise, "mouthClose": .05*concern,
              "cheekPuff": 0.0}
    for side, sign in (("Left", -1), ("Right", 1)):
        delay = sign*direction*.006
        blink = sum(envelope(t-delay, b, b+.092, b+.129, b+.282) for b in (first, second))
        weight["eyeBlink"+side] = blink
        weight["eyeWide"+side] = .21*surprise*(1-blink)
        weight["browDown"+side] = (.108+.024*sign*direction)*concern
        weight["mouthFrown"+side] = .12*concern
        weight["mouthSmile"+side] = smile*(1+.05*direction*sign)*cue(4*delay)
        weight["cheekSquint"+side] = .44*smile*cue(.094+delay)
        weight["mouthLowerDown"+side] = .09*cue(.063)+.12*surprise
    return weight


def make(subject):
    return {"subject": subject, "fps": FPS, "duration": DURATION, "cues": CUES,
            "frames": [pose(subject, k/FPS) for k in range(FPS*DURATION+1)]}


def validate(clip):
    """Gate for this directed rehearsal only, not a universal ban on puffing or lip seals."""
    frames = clip["frames"]
    keys = pose(clip["subject"], 0).keys()
    if clip["fps"] != FPS or clip["duration"] != DURATION or len(frames) != FPS*DURATION+1:
        raise ValueError("Unexpected timebase")
    for frame in frames:
        if frame.keys() != keys or any(type(v) not in (int, float) or not 0 <= v <= 1
                                      for v in frame.values()):
            raise ValueError("Invalid channel or weight")
        if frame["cheekPuff"] > .025 or frame["mouthClose"] > .2 and frame["jawOpen"] > .15:
            raise ValueError("Inflation or blocked jaw")
        for side in ("Left", "Right"):
            if frame["eyeBlink"+side]+frame["eyeWide"+side] > 1.001:
                raise ValueError("Competing eyelid controls")
            if frame["cheekSquint"+side] > .26:
                raise ValueError("Cheek lift exceeds rehearsal budget")
    maxima = {}
    for key in keys:
        values = [f[key] for f in frames]
        if abs(values[-1]-values[0]) > 1e-6:
            raise ValueError("Loop jump "+key)
        velocity = [b-a for a,b in zip(values,values[1:])]
        acceleration = max(abs(v-velocity[i-1]) for i,v in enumerate(velocity))
        step = max(map(abs,velocity))
        lid = key.startswith("eyeBlink")
        if step > (.36 if lid else .045) or acceleration > (.19 if lid else .009):
            raise ValueError("Abrupt transition "+key)
        maxima[key] = max(values)
        if lid:
            closed = [x >= .90 for x in values]
            changes = [i for i in range(1,len(closed)) if closed[i] != closed[i-1]]
            if len(changes)!=4 or closed[0] or any(not 2<=b-a<=7 for a,b in zip(changes[::2],changes[1::2])):
                raise ValueError("Blink timing "+key)
    if any(maxima[k]<.1 for k in ("jawOpen","browInnerUp","mouthSmileLeft","mouthSmileRight")):
        raise ValueError("Missing articulation")
    return maxima


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path)
    out = parser.parse_args().out
    out.mkdir(exist_ok=True, parents=True)
    for name in CAST:
        clip = make(name)
        maxima = validate(clip)
        (out/(name+".json")).write_text(json.dumps(clip, allow_nan=False)+"\n")
        print(name, len(clip["frames"]), maxima["jawOpen"])
