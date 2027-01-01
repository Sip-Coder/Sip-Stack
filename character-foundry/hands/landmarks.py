"""Optional human landmark evidence. A detection is never a mesh QA pass."""
import argparse
import json
import math
from pathlib import Path

from check_capture import HUMANS, VIEWS


def distinct_hand(points):
    if len(points) != 21 or not all(math.isfinite(v) for p in points for v in p):
        raise ValueError("expected 21 finite landmarks")
    return all(math.dist(points[a], points[b]) > 1e-7
               for first in (1, 5, 9, 13, 17)
               for a, b in zip([0, first, first+1, first+2], range(first, first+4)))


def tip_errors(xyz, projected, size):
    """Distance to terminal ring centres, including occluded tips."""
    if len(projected) != 5 or any(len(p) != 2 or not all(map(math.isfinite, p)) for p in projected):
        raise ValueError("expected five projected tips")
    # Rig order is index through little, then thumb. MediaPipe starts with thumb.
    errors = {}
    for name, point, i in zip(("index", "middle", "ring", "little", "thumb"),
                              projected, (8, 12, 16, 20, 4), strict=True):
        dx, dy = (a-b for a, b in zip(point, xyz[i][:2], strict=True))
        errors[name] = math.hypot(dx*size[0], dy*size[1])
    return errors


def main():
    import mediapipe as mp
    from PIL import Image, ImageDraw
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("capture", type=Path)
    parser.add_argument("task", type=Path, help="approved local hand_landmarker.task")
    parser.add_argument("--confidence", type=float, default=.5)
    args = parser.parse_args()
    if not 0 < args.confidence <= 1:
        parser.error("choose a confidence in (0, 1]")
    out = args.capture/"landmarks"
    out.mkdir(exist_ok=True)
    vision = mp.tasks.vision
    options = vision.HandLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=str(args.task)),
        running_mode=vision.RunningMode.IMAGE, num_hands=1,
        min_hand_detection_confidence=args.confidence,
        min_hand_presence_confidence=args.confidence)
    readings = json.loads((args.capture/"measurements.json").read_text())
    report = {}
    with vision.HandLandmarker.create_from_options(options) as detector:
        for name in HUMANS:
            for view in VIEWS:
                key = f"{name}-{view}"
                file = args.capture/(key+"-rgb.png")
                result = detector.detect(mp.Image.create_from_file(str(file)))
                if not result.hand_landmarks:
                    report[key] = {"status": "manual_review"}
                    continue
                xyz = [[p.x, p.y, p.z] for p in result.hand_landmarks[0]]
                world = [[p.x, p.y, p.z] for p in result.hand_world_landmarks[0]]
                if not distinct_hand(xyz) or not distinct_hand(world):
                    report[key] = {"status": "manual_review"}
                    continue
                side = result.handedness[0][0]
                report[key] = dict(status="candidate", normalized=xyz, hand_local_metres=world,
                                   label=side.category_name, label_score=side.score)
                with Image.open(file) as img:
                    draw = ImageDraw.Draw(img)
                    xy = [(x*img.width, y*img.height) for x, y, _ in xyz]
                    for first, color in zip((1, 5, 9, 13, 17),
                                            ("#ffc22b", "#f27974", "#86ecae", "#7fd3fd", "#d6a7ff")):
                        draw.line([xy[0]]+xy[first:first+4], fill=color, width=3)
                    for x, y in xy:
                        draw.ellipse((x-3, y-3, x+3, y+3), fill="white", outline="black")
                    projected = readings[name].get("tipProjections", {}).get(view)
                    if projected is not None:
                        errors = tip_errors(xyz, projected, img.size)
                        report[key]["tipErrorPx"] = errors
                        if max(errors.values()) > .05*img.width:
                            report[key].update(status="manual_review", reason="tip_disagreement")
                        for x, y in projected:
                            x, y = x*img.width, y*img.height
                            draw.ellipse((x-6, y-6, x+6, y+6), outline="black", width=4)
                            draw.ellipse((x-5, y-5, x+5, y+5), outline="#42ffe5", width=2)
                    img.save(out/(key+".png"))
    (out/"detections.json").write_text(json.dumps(report, indent=2, allow_nan=False))
    print(sum(r["status"] == "candidate" for r in report.values()), "candidates of", len(report))


if __name__ == "__main__":
    main()
