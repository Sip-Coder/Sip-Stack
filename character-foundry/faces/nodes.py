"""CPU inspection only. No model downloads, arbitrary file paths, or network calls."""
import json
import math
from pathlib import Path

from .landmarks import MODEL_SHA, SUBJECTS, detect, detector, proportions
from .screen import BASE, screen


def triage(subject, record, version):
    report = {"subject": subject, "status": "HOLD", "review": "Check identity and both profiles",
              "processor": version, "model_sha256": MODEL_SHA}
    if record["status"] != "detected":
        return dict(report, reason="Expected exactly one face", faces=record["faces"])
    m = record["pose"]
    yaw = math.degrees(math.atan2(m[0][2], m[2][2]))
    pitch = math.degrees(math.asin(max(-1, min(1, m[1][2]))))
    report.update(yaw=yaw, pitch=pitch)
    if version != BASE["mediapipe"]:
        return dict(report, reason="Detector differs from baseline")
    if abs(yaw) > 12 or abs(pitch) > 20:
        return dict(report, reason="Use the frontal reference pose")
    try:
        measures = proportions(record)
    except ValueError as error:
        return dict(report, reason=str(error))
    holds = screen(subject, measures)
    return dict(report, measures=measures, holds=holds,
                status="HOLD" if holds else "REVIEW", reason="Proportion drift" if holds else "Within fixture limits")


class FacePlate:
    CATEGORY = "Sip Foundry/Faces"
    FUNCTION = "run"
    RETURN_TYPES = ("IMAGE", "STRING", "STRING")
    RETURN_NAMES = ("overlay", "review_json", "coefficients_json")

    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"image": ("IMAGE",), "subject": (list(SUBJECTS),)}}

    def run(self, image, subject):
        import folder_paths
        import mediapipe
        import numpy as np
        from PIL import Image, ImageDraw
        import torch
        if image.ndim != 4 or image.shape[0] != 1 or image.shape[-1] != 3:
            raise ValueError("Provide exactly one RGB image")
        if not torch.isfinite(image).all():
            raise ValueError("Non-finite image")
        rgb = (image[0].detach().cpu().clamp(0, 1)*255).round().to(torch.uint8).numpy()
        with detector(Path(folder_paths.models_dir)/"sip_faces"/"face_landmarker.task") as engine:
            record = detect(engine, rgb)
        report = triage(subject, record, mediapipe.__version__)
        w, h = rgb.shape[1], rgb.shape[0]
        im = Image.fromarray(rgb.copy())
        draw = ImageDraw.Draw(im)
        for i, (x, y, _) in enumerate(record.get("xyz", [])):
            landmark = i in (468,473,234,454,172,397,2,152,148,377,98,327,61,291,13,14,159,145,386,374)
            radius = 3 if landmark else 1
            draw.ellipse((x*w-radius,y*h-radius,x*w+radius,y*h+radius),
                         fill="#ffcc64" if landmark else "#72ede2")
        draw.rectangle((0,0,w,30), fill="#46242a" if report["status"]=="HOLD" else "#133338")
        draw.text((9,7), f"{subject}   |   {report['status']}   |   {report['reason']}", fill="white")
        overlay = torch.from_numpy(np.array(im)).float().unsqueeze(0)/255
        return (overlay, json.dumps(report,allow_nan=False),
                json.dumps(record.get("scores"),allow_nan=False))


class FaceReview:
    CATEGORY = FacePlate.CATEGORY
    FUNCTION = "show"
    RETURN_TYPES = ()
    OUTPUT_NODE = True

    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"report": ("STRING", {"forceInput": True})}}

    def show(self, report):
        return {"ui": {"text": [report]}, "result": ()}


class FaceRehearsal:
    """Deterministic art direction. Never infer an emotion from the subject's appearance."""
    CATEGORY = FacePlate.CATEGORY
    FUNCTION = "compose"
    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("controls_json",)

    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"subject": (list(SUBJECTS),)}}

    def compose(self, subject):
        from .performance import make, validate
        clip = make(subject)
        validate(clip)
        return (json.dumps(clip, allow_nan=False),)
