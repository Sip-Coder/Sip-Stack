"""Prepare a ComfyUI API workflow with separate garment and keep-out masks."""
import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path

import numpy as np
from PIL import Image


def graph(image, mask, patch=None, checkpoint=None, seed=1701, description="indigo denim"):
    if bool(patch) == bool(checkpoint):
        raise ValueError("select exactly one source")
    nodes = {}

    def add(i, kind, **inputs):
        nodes[str(i)] = {"class_type": kind, "inputs": inputs}
        return [str(i), 0]

    original = add(1, "LoadImage", image=image)
    edit = add(2, "LoadImageMask", image=mask, channel="red")
    if patch:
        result = add(3, "LoadImage", image=patch)
    else:
        model = add(3, "CheckpointLoaderSimple", ckpt_name=checkpoint)
        positive = add(4, "CLIPTextEncode", clip=["3", 1],
                       text=f"{description}, same cut and seam placement, coherent grain, fine stitch relief")
        negative = add(5, "CLIPTextEncode", clip=["3", 1],
                       text="altered silhouette, extra buttons, text, logo, duplicate pockets, baked highlights")
        cond = add(6, "InpaintModelConditioning", positive=positive, negative=negative,
                   vae=["3", 2], pixels=original, mask=edit, noise_mask=True)
        latent = add(7, "KSampler", model=model, seed=seed, steps=24, cfg=5.0,
                     sampler_name="euler", scheduler="normal", denoise=.55,
                     positive=cond, negative=["6", 1], latent_image=["6", 2])
        result = add(8, "VAEDecode", samples=latent, vae=["3", 2])
    composite = add(9, "ImageCompositeMasked", destination=original, source=result,
                    x=0, y=0, resize_source=False, mask=edit)
    add(10, "SaveImage", images=composite, filename_prefix="wardrobe/study")
    return nodes


def effective_mask(edit, protect):
    if edit.shape != protect.shape or edit.ndim != 2:
        raise ValueError("mask size mismatch")
    if any(not np.isin(a, [0, 255]).all() for a in [edit, protect]):
        raise ValueError("use binary masks")
    mask = np.where(protect == 255, 0, edit).astype(np.uint8)
    if not np.any(mask) or np.all(mask):
        raise ValueError("need both editable and protected pixels")
    return mask


def verify(original, changed, mask):
    if original.shape != changed.shape or original.shape != (*mask.shape, 3):
        raise ValueError("composite size mismatch")
    diff = np.any(original != changed, axis=-1)
    if (diff & (mask == 0)).any() or not diff.any():
        raise ValueError("protected pixels changed or edit empty")
    return int(diff.sum())


def fixture():
    """Synthetic garment test chart, generated locally without model weights."""
    y, x = np.mgrid[:256, :256]
    twill = ((x-y//2) % 5 < 2)*8
    source = (np.array([43, 69, 101])+twill[:, :, None]).astype(np.uint8)
    patch = (np.array([94, 110, 137])+twill[:, :, None]).astype(np.uint8)
    edit = (x > 32) & (x < 224) & (y > 44) & (y < 215)
    protect = (np.abs(x-93) < 5) | (np.hypot(x-162, y-93) < 18)
    source[protect] = [226, 172, 89]
    return source, patch, edit.astype(np.uint8)*255, protect.astype(np.uint8)*255


def stage(directory, array):
    stream = BytesIO()
    Image.fromarray(array).convert("RGB").save(stream, "PNG")
    content = stream.getvalue()
    path = directory/("wardrobe-"+sha256(content).hexdigest()+".png")
    if path.exists():
        if path.read_bytes() != content:
            raise ValueError("input differs from its hash")
    else:
        with path.open("xb") as f:
            f.write(content)
    return path.name


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("inputs", type=Path, help="trusted worker input directory")
    parser.add_argument("output", type=Path, help="new local API graph path")
    parser.add_argument("--source", type=Path)
    parser.add_argument("--edit", type=Path)
    parser.add_argument("--protect", type=Path)
    parser.add_argument("--checkpoint", help="reviewed inpainting model's local worker name")
    parser.add_argument("--description", default="indigo denim")
    args = parser.parse_args()
    custom = [args.source, args.edit, args.protect, args.checkpoint]
    if any(custom) and not all(custom):
        parser.error("provide source, edit, protect and checkpoint together")
    if args.output.exists():
        parser.error("use a fresh graph path")
    if args.source:
        def read(path, mode):
            with Image.open(path) as image:
                if image.format != "PNG" or image.mode != mode:
                    raise ValueError(f"expected an 8-bit {mode} PNG at {path}")
                return np.array(image)
        source = read(args.source, "RGB")
        edit, protect = read(args.edit, "L"), read(args.protect, "L")
        patch = None
    else:
        source, patch, edit, protect = fixture()
    mask = effective_mask(edit, protect)
    if mask.shape != source.shape[:2] or any(d % 8 for d in mask.shape):
        raise ValueError("all image dimensions must match and be multiples of eight")
    job = graph(stage(args.inputs, source), stage(args.inputs, mask),
                patch=stage(args.inputs, patch) if patch is not None else None,
                checkpoint=args.checkpoint, description=args.description)
    with args.output.open("x") as output:
        json.dump(job, output, indent=2)


if __name__ == "__main__":
    main()
