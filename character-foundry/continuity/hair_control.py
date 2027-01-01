"""Prepare registered ComfyUI API inputs. Never connects to a worker."""
import argparse
import hashlib
import json
from pathlib import Path
import re

import numpy as np
from PIL import Image, ImageFilter

from review import VIEWS


def node(kind, **kwargs):
    return {"class_type": kind, "inputs": kwargs}


def workflow(prefix, models=None, seed=7, direction=""):
    """Build a model-free overlay or a masked depth-guided texture study."""
    if not re.fullmatch("[a-z0-9-]+", prefix):
        raise ValueError("use a lowercase input prefix")
    graph = {str(i): node("LoadImage", image=f"{prefix}-{role}.png")
             for i, role in enumerate(("rgb", "depth", "mask"), 1)}
    graph["4"] = node("ImageToMask", image=["3", 0], channel="red")
    source = ["2", 0]
    if models is not None:
        if len(models) != 2 or not all(re.fullmatch(r"[\w.-]+\.safetensors", s) for s in models):
            raise ValueError("use checkpoint and depth ControlNet basenames")
        if not direction.strip() or type(seed) is not int or not 0 <= seed <= 2**64-1:
            raise ValueError("supply a hair direction and an unsigned 64-bit seed")
        graph["5"] = node("CheckpointLoaderSimple", ckpt_name=models[0])
        graph["6"] = node("ControlNetLoader", control_net_name=models[1])
        graph["7"] = node("CLIPTextEncode", clip=["5", 1], text=direction)
        graph["8"] = node("CLIPTextEncode", clip=["5", 1],
                          text="solid helmet, repeated grooves, floating hair, duplicate hairline")
        graph["9"] = node("ControlNetApplyAdvanced", positive=["7", 0], negative=["8", 0],
                          control_net=["6", 0], image=["2", 0], strength=.78,
                          start_percent=0., end_percent=.90, vae=["5", 2])
        graph["10"] = node("VAEEncode", pixels=["1", 0], vae=["5", 2])
        graph["11"] = node("SetLatentNoiseMask", samples=["10", 0], mask=["4", 0])
        graph["12"] = node("KSampler", model=["5", 0], seed=seed, steps=20, cfg=5.,
                           sampler_name="euler", scheduler="normal", positive=["9", 0],
                           negative=["9", 1], latent_image=["11", 0], denoise=.36)
        graph["13"] = node("VAEDecode", samples=["12", 0], vae=["5", 2])
        source = ["13", 0]
    graph["14"] = node("ImageCompositeMasked", destination=["1", 0], source=source,
                       mask=["4", 0], x=0, y=0, resize_source=False)
    graph["15"] = node("SaveImage", images=["14", 0], filename_prefix=prefix)
    return graph


def gray(image):
    rgb = np.asarray(image.convert("RGB"))
    if np.ptp(rgb, axis=2).max():
        raise ValueError("expected monochrome guide")
    return image.convert("L")


def prepare(rgb, depth, region, selection=None):
    for image in (rgb, depth, region, selection):
        if image is not None and (image.size != rgb.size or
                                  image.convert("RGBA").getchannel("A").getextrema()[0] < 255):
            raise ValueError("all guides must be opaque and registered")
    if rgb.width != rgb.height or rgb.width % 8:
        raise ValueError("expected a square multiple of eight")
    depth = gray(depth)
    if not np.ptp(np.asarray(depth)):
        raise ValueError("flat depth")
    # Exclude partial coverage at antialiased borders, then inset by one pixel.
    mask = np.asarray(gray(region)) == 255
    if selection is not None:
        mask &= np.asarray(gray(selection)) == 255
    mask = Image.fromarray(mask.astype(np.uint8)*255).filter(ImageFilter.MinFilter(3))
    active = np.asarray(mask) > 0
    if not active.any() or active.all() or (np.asarray(depth)[active] == 0).any():
        raise ValueError("empty selection, full frame, or background overlap")
    return dict(rgb=rgb.convert("RGB"), depth=depth, mask=mask)


def verify(images, result, preview=True):
    rgb = np.asarray(images["rgb"].convert("RGB"))
    out = np.asarray(result.convert("RGB"))
    mask = np.asarray(images["mask"].convert("L")) > 0
    if out.shape != rgb.shape or not np.array_equal(out[~mask], rgb[~mask]):
        raise ValueError("protected pixels or dimensions changed")
    if preview and not np.array_equal(out[mask], np.asarray(images["depth"].convert("RGB"))[mask]):
        raise ValueError("overlay differs from registered depth")
    return dict(selected=int(mask.sum()), changed=int(np.any(out != rgb, axis=-1).sum()))


def read_image(path):
    with Image.open(path) as image:
        return image.copy()


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def build(folder, key, out, selection=None, models=None, seed=7, direction=""):
    paths = [folder / (key + suffix + ".png") for suffix in ("", "-depth", "-hair")]
    if not paths[2].exists():
        if selection is None:
            raise ValueError("this capture needs an approved white-on-black hair mask")
        paths[2], selection = selection, None
    if selection is not None:
        paths.append(selection)
    sources = [digest(p) for p in paths]
    token = hashlib.sha256("".join(sources).encode()).hexdigest()[:12]
    prefix = f"{folder.name}-{key}-{token}"
    graph = workflow(prefix, models, seed, direction)
    images = prepare(*(read_image(p) for p in paths))
    if models:
        # This recipe targets 8x latent encoders. Require a fully editable cell.
        mask = np.asarray(images["mask"])
        h, w = mask.shape
        if not mask.reshape(h//8, 8, w//8, 8).all(axis=(1, 3)).any():
            raise ValueError("no whole latent cell, recapture closer or at higher resolution")
    out.mkdir(parents=True, exist_ok=False)
    inputs = out / "input"
    inputs.mkdir()
    # RGB avoids one-level shifts during grayscale decoding in some workers.
    for role, image in images.items():
        image.convert("RGB").save(inputs / f"{prefix}-{role}.png")
    graph_file = out / "hair.api.json"
    graph_file.write_text(json.dumps(graph, indent=2))
    record = dict(prefix=prefix, preview=models is None, sources=sources,
                  inputs={p.name: digest(p) for p in sorted(inputs.iterdir())},
                  graph=digest(graph_file))
    (out / "input.json").write_text(json.dumps(record, indent=2))
    return record


def verify_run(folder, result):
    record = json.loads((folder / "input.json").read_text())
    receipt = json.loads((result / "receipt.json").read_text())
    if (record["graph"] != digest(folder / "hair.api.json")
            or record["graph"] != receipt["workflow_sha256"]):
        raise ValueError("graph mismatch")
    images = {}
    for role in ("mask", "rgb", "depth"):
        path = folder / "input" / (record["prefix"] + "-" + role + ".png")
        if digest(path) != record["inputs"][path.name]:
            raise ValueError("input mismatch")
        images[role] = read_image(path)
    asset, = receipt["assets"]
    path = result / asset["file"]
    if asset["node"] != "15" or digest(path) != asset["sha256"]:
        raise ValueError("output mismatch")
    return verify(images, read_image(path), record["preview"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="action", required=True)
    create = commands.add_parser("build")
    create.add_argument("folder", type=Path)
    create.add_argument("key", choices=[f"{p}-{v}" for p in ("start", "peak") for v in VIEWS])
    create.add_argument("out", type=Path)
    create.add_argument("--selection", type=Path)
    create.add_argument("--models", nargs=2, metavar=("CHECKPOINT", "DEPTH_CONTROL"))
    create.add_argument("--direction", default="")
    create.add_argument("--seed", type=int, default=7)
    check = commands.add_parser("verify")
    check.add_argument("folder", type=Path)
    check.add_argument("result", type=Path)
    args = vars(parser.parse_args())
    action = args.pop("action")
    print(json.dumps((build if action == "build" else verify_run)(**args), indent=2))
