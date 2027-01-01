"""Compare four fixed-camera RGBA views. Emit review evidence, never auto-approve."""
import argparse
import json
from pathlib import Path

from audit import digest, match

ANGLES = ("front", "side", "rear", "overhead")


def compare(a, b):
    import cv2
    import numpy as np

    if a is None or b is None or a.shape != b.shape or a.shape != (128, 128, 4):
        raise ValueError("Expected matched 128px RGBA captures")
    if a.dtype != np.uint8 or b.dtype != np.uint8:
        raise ValueError("Expected 8-bit images")
    masks = [image[:, :, 3] >= 64 for image in (a, b)]
    for mask in masks:
        if mask.sum() < 16 or mask.all():
            raise ValueError("Empty or saturated render")
    union = masks[0] | masks[1]
    overlap = (masks[0] & masks[1]).sum() / union.sum()
    # Compare foreground detail in linear window statistics on 8-bit display values.
    def composite(image):
        alpha = image[:, :, 3:].astype(np.float32) / 255
        return image[:, :, :3] * alpha + 127 * (1 - alpha)

    def average(x):
        return cv2.GaussianBlur(x, (11, 11), 1.5)

    x, y = composite(a), composite(b)
    u, v = average(x), average(y)
    vx, vy = average(x*x)-u*u, average(y*y)-v*v
    covariance = average(x*y)-u*v
    c1, c2 = (255*.01)**2, (255*.03)**2
    score = ((2*u*v+c1)*(2*covariance+c2))/((u*u+v*v+c1)*(vx+vy+c2))
    loss = 0. if np.array_equal(a, b) else max(0., 1-float(score[union].mean()))
    return dict(ssim_loss=loss,
                silhouette_loss=float(1-overlap), foreground=int(masks[1].sum()),
                border_pixels=int(union.sum()-union[1:-1, 1:-1].sum()))


def run(reference, current, output, i):
    import cv2

    if reference.samefile(current):
        raise ValueError("Use independent captures")
    meta = json.loads((current / f"{i}.json").read_text())
    base = json.loads((reference / f"{i}.json").read_text())
    if "error" in meta or "error" in base:
        raise ValueError("Capture failed")
    match(base, i, meta, base["revision"])
    probe = meta.get("probe")
    if not isinstance(probe, str) or len(probe) != 64 or probe != base.get("probe"):
        raise ValueError("Camera or probe version changed. Recapture controls.")
    if meta["id"] != i or any(meta[k] != base[k] for k in ("three", "chromium")):
        raise ValueError("Unmatched appearance or renderer")
    frames = {}
    for name in ANGLES:
        paths = [folder / f"{i}-{name}.png" for folder in (reference, current)]
        if not all(p.is_file() for p in paths) or paths[0].samefile(paths[1]):
            raise ValueError("Missing or reused camera capture")
        result = compare(*(cv2.imread(str(p), cv2.IMREAD_UNCHANGED) for p in paths))
        frames[name] = dict(result, hashes=[digest(p) for p in paths])
    proof = output / f"{i}-views.json"
    proof.write_text(json.dumps(dict(reference=base, current=meta, frames=frames,
                                     opencv=cv2.__version__), indent=2))
    worst = {k: max(f[k] for f in frames.values()) for k in ("ssim_loss", "silhouette_loss")}
    sample = dict(artifact=proof.name, sha256=digest(proof), samples=len(frames), metrics=worst)
    bundle = {k: meta[k] for k in ("revision", "id", "name", "tab")}
    bundle["observations"] = dict(views=sample)
    (output / f"{i}.json").write_text(json.dumps(bundle, indent=2))
    print(i, worst, "border", sum(f["border_pixels"] for f in frames.values()))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    for name in ("reference", "current", "output"):
        parser.add_argument(name, type=Path)
    parser.add_argument("ids", type=int, nargs="*")
    args = parser.parse_args()
    args.output.mkdir(parents=True)
    failures = {}
    for index in args.ids or range(576):
        try:
            run(args.reference, args.current, args.output, index)
        except (ValueError, KeyError, OSError) as exc:
            failures[index] = str(exc)
    if failures:
        (args.output / "errors.json").write_text(json.dumps(failures, indent=2))
        raise SystemExit(f"{len(failures)} visual comparisons incomplete")
