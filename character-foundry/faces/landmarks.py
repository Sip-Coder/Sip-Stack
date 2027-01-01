"""Optional offline MediaPipe adapter. A miss is a review item, never a neutral pose."""
import argparse
import hashlib
import json
import math
from pathlib import Path

MODEL_SHA = "64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff"
VIEWS = (-70, -35, 0, 35, 70)
SUBJECTS = ("Sippy", "Roma", "Chef-Leo", "Aline")


def detector(path):
    import mediapipe as mp
    path = Path(path)
    if hashlib.sha256(path.read_bytes()).hexdigest() != MODEL_SHA:
        raise ValueError("Unreviewed Face Landmarker artifact. See RESEARCH.md")
    vision = mp.tasks.vision
    return vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=str(path.resolve())),
        num_faces=2, output_face_blendshapes=True, output_facial_transformation_matrixes=True))


def detect(engine, rgb):
    import mediapipe as mp
    import numpy as np
    if rgb.ndim != 3 or rgb.shape[2] != 3 or rgb.dtype != np.uint8:
        raise ValueError("Expected uint8 RGB")
    result = engine.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(rgb)))
    if len(result.face_landmarks) != 1:
        return {"status": "review", "faces": len(result.face_landmarks)}
    landmarks = [[v.x, v.y, v.z] for v in result.face_landmarks[0]]
    scores = {x.category_name: x.score for x in result.face_blendshapes[0]}
    if len(landmarks) != 478 or len(scores) != 52 or not np.isfinite(landmarks).all():
        raise ValueError("Unexpected model output")
    if not all(0 <= x <= 1 for x in scores.values()):
        raise ValueError("Invalid face coefficient")
    return {"status": "detected", "image_size": [rgb.shape[1], rgb.shape[0]],
            "xyz": landmarks, "scores": scores,
            "pose": result.facial_transformation_matrixes[0].tolist()}


def proportions(record):
    """Only for like-for-like frontal renders. Distances in projected iris spans."""
    if record.get("status") != "detected":
        raise ValueError("Review missing or ambiguous face")
    w, h = record["image_size"]
    points = [(x*w, y*h) for x, y, z in record["xyz"]]
    span = math.dist(points[468], points[473])
    if not math.isfinite(span) or span < 32:
        raise ValueError("Insufficient eye resolution")
    pairs = {"cheek_width": (234, 454), "jaw_width": (172, 397),
             "lower_height": (2, 152), "chin_width": (148, 377),
             "nose_width": (98, 327), "mouth_width": (61, 291),
             "lip_gap": (13, 14), "lid_R": (159, 145), "lid_L": (386, 374)}
    return {key: math.dist(points[i], points[j])/span for key, (i, j) in pairs.items()}


def batch(folder, model):
    import numpy as np
    from PIL import Image
    import mediapipe
    report = {"model_sha256": MODEL_SHA, "mediapipe": mediapipe.__version__, "subjects": {}}
    with detector(model) as engine:
        for name in SUBJECTS:
            base = folder/name
            shots = {}
            for angle in VIEWS:
                path = base/f"yaw_{angle}.png"
                with Image.open(path) as im:
                    result = detect(engine, np.asarray(im.convert("RGB")))
                target = path.with_suffix(".json")
                target.write_text(json.dumps(result, allow_nan=False) + "\n")
                shots[str(angle)] = result["status"]
                if angle == 0 and result["status"] == "detected":
                    shots["frontal"] = proportions(result)
            report["subjects"][name] = shots
    (folder/"landmarks.json").write_text(json.dumps(report, indent=2, allow_nan=False) + "\n")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("model", type=Path)
    args = parser.parse_args()
    batch(args.folder, args.model)
