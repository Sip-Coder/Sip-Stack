"""Bake an optional performance layer for the host's seven-second pour study."""
import math


def ease(t, start, end):
    u = max(0., min(1., (t-start)/(end-start)))
    return u*u*(3-2*u)


def follow(x, v, target, dt, omega):
    """Exact critically damped response to a piecewise constant goal."""
    offset = x-target
    c = v+omega*offset
    decay = math.exp(-omega*dt)
    return target+(offset+c*dt)*decay, (v-omega*c*dt)*decay


def direct(take, mood):
    points, fps = take["points"], take["fps"]
    count = len(points["handL"])
    if not 6.9 <= (count-1)/fps <= 7.1 or mood not in ("welcome", "weary"):
        raise ValueError("Use welcome or weary on the seven-second pour")
    tired = mood == "weary"
    delay = .26 if tired else 0
    yaw = velocity = 0.
    result = []
    for i in range(count):
        t = i/fps
        # Lead with the eyes. Change focus from the bottle to the glass,
        # then acknowledge the guest. Keep arm timing locked to the take.
        handoff = ease(t, 1.85, 2.22)
        guest = ease(t, 5.02+delay, 5.61+delay)
        left, right = (points["hand"+s][i] for s in "LR")
        center = sum(points["arm"+s][i][0] for s in "LR")/2
        focus_x = left[0]+(right[0]-left[0])*handoff-center
        gaze = max(-1., min(1., focus_x*3))*(1-guest)
        # Anticipatory turn, brief check, then settle over the supporting side.
        turn = ease(t, .02, .56)-1.75*ease(t, 1.64, 2.48)+.75*guest
        yaw, velocity = follow(yaw, velocity, turn, 1/fps, 9 if tired else 13)
        breath = math.sin(2*math.pi*t/(4.6 if tired else 3.8))
        blink = max(ease(t, b-.07, b)*(1-ease(t, b, b+(.15 if tired else .10)))
                    for b in (.35, 2.77, 5.26+delay))
        nod = ease(t, 5.72+delay, 5.95+delay)-ease(t, 5.95+delay, 6.4+delay)
        result.append(dict(
            chest=[.008*breath+.025*tired, .052*yaw, -.028*yaw],
            head=[.19*(1-guest)+.07*nod+.04*tired, .26*gaze, -.02*guest],
            face=dict(gazeX=gaze, gazeY=-.6*(1-guest), studioBlink=blink,
                      focus=.42*(1-guest), smile=guest*(.24 if tired else .72),
                      browLift=.48*guest, asymmetry=.16*nod)))
    return result
