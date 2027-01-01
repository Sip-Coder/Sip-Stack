"""Project owned 3D clips or map detected 2D points into body-only pose controls."""
import argparse
import json
import math
from pathlib import Path

from body import SIDES, midpoint, validate

# Each row gives anatomical left, right for shoulder, elbow, wrist, hip, knee, ankle.
FORMATS = {
    "mediapipe33": (33, (11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28)),
    "coco17": (17, (5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16)),
    "dwpose133": (133, (5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16)),
    "openpose18": (18, (5, 2, 6, 3, 7, 4, 11, 8, 12, 9, 13, 10)),
    "body25": (25, (5, 2, 6, 3, 7, 4, 12, 9, 13, 10, 14, 11)),
}
ORDER = [side+"_"+joint for joint in ("shoulder", "elbow", "wrist", "hip", "knee", "ankle")
         for side in SIDES]
LINKS = ((1, 2), (1, 5), (2, 3), (3, 4), (5, 6), (6, 7),
         (1, 8), (8, 9), (9, 10), (1, 11), (11, 12), (12, 13))
PALETTE = ((255, 0, 0), (255, 85, 0), (255, 170, 0), (255, 255, 0),
           (170, 255, 0), (85, 255, 0), (0, 255, 0), (0, 255, 85),
           (0, 255, 170), (0, 255, 255), (0, 170, 255), (0, 85, 255),
           (0, 0, 255), (85, 0, 255))


def canvas(width, height):
    if any(type(x) is not int or not 32 <= x <= 4096 for x in (width, height)):
        raise ValueError("Canvas sides must be integer pixels in [32,4096]")


def from_detector(data, threshold=.5):
    """One tracked person. Normalized MediaPipe XY, pixels for other layouts."""
    w, h, layout = data["width"], data["height"], data["layout"]
    canvas(w, h)
    n, mapping = FORMATS[layout]
    points = data["points"]
    if len(points) != n or not 0 < threshold <= 1:
        raise ValueError("Check layout, joint count and confidence cutoff")
    valid = {}
    for key, i in zip(ORDER, mapping):
        point = points[i]
        if layout == "mediapipe33":
            x, y, score = point["x"], point["y"], point["visibility"]
        else:
            x, y, score = point
        if not all(type(a) in (float, int) and math.isfinite(a) for a in (x, y, score)):
            raise ValueError("Invalid detection")
        if not 0 <= score <= 1:
            raise ValueError("Invalid confidence")
        if layout == "mediapipe33":
            x, y = x*w, y*h
        if score >= threshold and 0 <= x < w and 0 <= y < h:
            valid[key] = (x, y, score)
    return valid


def project(pose, floor=0, yaw=0., height_m=2., width=512, height=768):
    """Orthographic, fixed scale, tracking pelvis horizontally. Positive Y is up."""
    canvas(width, height)
    if not all(math.isfinite(x) for x in (floor, yaw, height_m)) or height_m <= 0:
        raise ValueError("Invalid camera")
    p = validate(pose)
    centre = midpoint(p["left_hip"], p["right_hip"])
    turn, scale = math.radians(yaw), height/height_m
    result = {}
    for k in ORDER:
        x, y, z = p[k]
        u = width/2 + scale*((x-centre[0])*math.cos(turn) - (z-centre[2])*math.sin(turn))
        v = .94*height - scale*(y-floor)
        if not (0 <= u < width and 0 <= v < height):
            raise ValueError(f"{k} cropped, increase --height-m")
        result[k] = (u, v, 1.)
    return result


def coco18(points):
    """The central bridge is a 2D shoulder midpoint, never a neck rig input."""
    slots = [(0., 0., 0.)]*18
    for key, i in zip(ORDER, FORMATS["openpose18"][1]):
        if key in points:
            slots[i] = points[key]
    if slots[2][2] and slots[5][2]:
        x, y = midpoint(slots[2][:2], slots[5][:2])
        slots[1] = (x, y, min(slots[2][2], slots[5][2]))
    return slots


def write_control(points, folder, width=512, height=768):
    from PIL import Image, ImageDraw

    canvas(width, height)
    slots = coco18(points)
    if not any(slots[a][2] and slots[b][2] for a, b in LINKS):
        raise ValueError("No connected body landmarks")
    # Draw at 2x to keep thin diagonal links continuous.
    img = Image.new("RGB", (2*width, 2*height))
    draw = ImageDraw.Draw(img)
    r = max(2, round(min(width, height)/64))

    def xy(i):
        return tuple(round(2*x) for x in slots[i][:2])

    for j, (a, b) in enumerate(LINKS):
        if slots[a][2] and slots[b][2]:
            draw.line([xy(a), xy(b)], fill=tuple(round(.6*c) for c in PALETTE[j]), width=2*r)
    for j, (_, _, score) in enumerate(slots):
        if score:
            x, y = xy(j)
            draw.ellipse((x-r, y-r, x+r, y+r), fill=PALETTE[j])
    payload = dict(canvas_width=width, canvas_height=height,
                   people=[dict(pose_keypoints_2d=[v for point in slots for v in point])])
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=False)
    img.resize((width, height), Image.Resampling.LANCZOS).save(folder/"body.png")
    (folder/"body.json").write_text(json.dumps(payload, allow_nan=False, indent=2)+"\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--frame", type=int, default=0)
    parser.add_argument("--yaw", type=float, default=0)
    parser.add_argument("--height-m", type=float, default=2.)
    parser.add_argument("--threshold", type=float, default=.5)
    args = parser.parse_args()
    data = json.loads(args.input.read_text())
    if data.get("schema") == "sip-body/1":
        pose = data["frames"][args.frame]["pose"]
        write_control(project(pose, data.get("floor_m", 0), args.yaw, args.height_m), args.output)
    else:
        write_control(from_detector(data, args.threshold), args.output, data["width"], data["height"])
