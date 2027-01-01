"""Extract hip-centred metric landmarks from one unmirrored, constant-rate take."""
import argparse
import json
import math
from pathlib import Path

LANDMARKS = {"armL": 11, "armR": 12, "elbowL": 13, "elbowR": 14,
             "handL": 15, "handR": 16, "hipL": 23, "hipR": 24}


def clean(track, confidence, minimum, max_gap):
    """Bridge only short interior holes, then apply a symmetric five-tap filter."""
    points = [p if v >= minimum else None for p, v in zip(track, confidence)]
    holes = []
    for i, p in enumerate(points):
        if p is not None:
            continue
        end = next((j for j in range(i+1, len(points)) if points[j] is not None), len(points))
        if i == 0 or end == len(points) or end-i > max_gap:
            raise ValueError(f"Unresolved occlusion at frame {i}. Trim or reshoot.")
        holes.append([i, end-1])
        for j in range(i, end):
            u = (j-i+1)/(end-i+1)
            points[j] = [(1-u)*a+u*b for a, b in zip(points[i-1], points[end])]
    filtered = []
    for i in range(len(points)):
        window = [points[min(len(points)-1, max(0, i+j))] for j in range(-2, 3)]
        filtered.append([sum(a*b for a, b in zip(axis, (1, 4, 6, 4, 1)))/16
                         for axis in zip(*window)])
    return filtered, holes


def extract(video):
    import cv2
    import mediapipe as mp

    cap = cv2.VideoCapture(str(video))
    fps = cap.get(cv2.CAP_PROP_FPS)
    if not cap.isOpened() or not math.isfinite(fps) or fps <= 0:
        raise ValueError("Video needs a readable constant-rate clock")
    raw = {key: [] for key in LANDMARKS}
    confidence = {key: [] for key in LANDMARKS}
    try:
        with mp.solutions.pose.Pose(model_complexity=1, smooth_landmarks=False) as pose:
            i = 0
            while True:
                ok, frame = cap.read()
                if not ok:
                    break
                if abs(cap.get(cv2.CAP_PROP_POS_MSEC)*fps/1000-i) > .51:
                    raise ValueError("Irregular frame timestamps. Conform to constant fps first.")
                result = pose.process(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                for key, index in LANDMARKS.items():
                    landmark = result.pose_world_landmarks
                    p = landmark.landmark[index] if landmark else None
                    raw[key].append([p.x, -p.y, -p.z] if p else None)
                    confidence[key].append(p.visibility if p else 0.)
                i += 1
            if i < 5 or (cap.get(cv2.CAP_PROP_FRAME_COUNT) > 0 and
                         i != round(cap.get(cv2.CAP_PROP_FRAME_COUNT))):
                raise ValueError("Incomplete video decode")
    finally:
        cap.release()
    return dict(source=video.name, fps=fps, tracker="mediapipe "+mp.__version__,
                space="hip-centred metres, camera +Z, Y up",
                points=raw, visibility=confidence)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("video", type=Path)
    p.add_argument("out", type=Path)
    p.add_argument("--minimum", type=float, default=.7)
    p.add_argument("--frames", nargs=2, type=int, metavar=("START", "STOP"),
                   help="Keep this interval, excluding STOP, after tracking")
    args = p.parse_args()
    if not 0 < args.minimum <= 1:
        p.error("minimum must be in (0, 1]")
    if (args.out/"tracked.json").exists():
        p.error("Use a fresh output directory to avoid reusing an old track")
    take = extract(args.video)
    args.out.mkdir(parents=True, exist_ok=True)
    (args.out/"raw.json").write_text(json.dumps(take, allow_nan=False))
    if args.frames:
        start, stop = args.frames
        if not 0 <= start <= stop-5 or stop > len(take["points"]["handL"]):
            p.error("Select at least five frames within the video")
        for field in ("points", "visibility"):
            take[field] = {k: v[start:stop] for k, v in take[field].items()}
        take["start_frame"] = start
    take.update(loop=False, minimum=args.minimum, repairs={}, parents={})
    for key, track in take["points"].items():
        try:
            take["points"][key], take["repairs"][key] = clean(
                track, take["visibility"][key], args.minimum, 2)
        except ValueError as error:
            raise ValueError(f"{key}: {error}") from error
    for side in "LR":
        take["parents"]["hand"+side] = "elbow"+side
        take["parents"]["elbow"+side] = "arm"+side
    (args.out/"tracked.json").write_text(json.dumps(take, allow_nan=False))


if __name__ == "__main__":
    main()
