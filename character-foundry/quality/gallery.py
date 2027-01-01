"""Fixed-view QA artifacts. Omit absent renders and measure the visible area."""
import base64
import hashlib
import json
from io import BytesIO

ANGLES = ("front", "side", "rear", "overhead")


def gallery_entry(folder, index, revision, row):
    from PIL import Image
    path = folder/f"{index}.json"
    if not path.exists():
        return None, []
    record = json.loads(path.read_text())
    if record.get("error"):
        return None, [("review", "views", "render error", record["error"])]
    if (record["revision"], record["id"], record["name"], record["tab"]) != (
            revision, index, row["name"], row["tab"]):
        raise ValueError(f"Stale gallery at {index}")
    frames, findings = {}, []
    for name in ANGLES:
        png = folder/f"{index}-{name}.png"
        if not png.is_file():
            findings.append(("review", "views", "missing view", name))
            continue
        raw = png.read_bytes()
        with Image.open(BytesIO(raw)) as image:
            if image.format != "PNG" or image.mode != "RGBA" or image.size != (128, 128):
                raise ValueError(f"Unexpected render {png.name}")
            mask = image.getchannel("A").point(lambda a: 255 if a >= 64 else 0)
            area = mask.histogram()[255]
            bounds = mask.getbbox()
            if area == 0 or area == 128*128:
                findings.append(("reject", "views", "blank or saturated render", name))
            elif area < 16:
                findings.append(("review", "views", "insufficient foreground", name))
            elif 0 in bounds[:2] or 128 in bounds[2:]:
                findings.append(("warning", "views", "border contact", name))
        frames[name] = dict(sha256=hashlib.sha256(raw).hexdigest(), foreground=area,
                            bounds=bounds, png=base64.b64encode(raw).decode())
    return frames, findings
