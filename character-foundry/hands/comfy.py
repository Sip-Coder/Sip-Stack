"""Build and optionally queue hand-only ComfyUI API workflows on loopback."""
import argparse
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory
import time
from urllib.parse import urlencode
from urllib.request import build_opener, HTTPRedirectHandler, ProxyHandler, Request

from receipt import digest, sources
from check_capture import HUMANS, VIEWS, check

ACTIONS = {
    "pia": "spherical apple grasp with opposed thumb, cupped palm, supported little finger",
    "leo": "slender wooden spoon grasp, fingers wrapping the shaft, natural thumb opposition",
    "host-glass": "gentle precision grip on a narrow wine glass stem",
    "host-bottle": "supporting a wine bottle, curled fingers and an opposed thumb",
}


def workflow(subject, prefix, model=None, control=None, seed=307, denoise=.32):
    """Make an API prompt, not a frontend canvas serialization."""
    if subject not in HUMANS:
        raise ValueError("human benchmark required")
    if bool(model) != bool(control):
        raise ValueError("checkpoint and matching depth ControlNet must be supplied together")
    if not 0 < denoise <= 1:
        raise ValueError("denoise must be in (0, 1]")
    graph = {}

    def node(i, op, **inputs):
        graph[str(i)] = {"class_type": op, "inputs": inputs}
        return [str(i), 0]

    rgb, depth, mask_image = (node(i, "LoadImage", image=f"{prefix}-{suffix}.png")
                              for i, suffix in enumerate(("rgb", "depth", "mask"), 1))
    mask = node(4, "ImageToMask", image=mask_image, channel="red")
    # Pull the mask inside the silhouette. Keep shaft, cuff and background.
    mask = node(5, "GrowMask", mask=mask, expand=-1, tapered_corners=True)
    source = depth
    if model:
        for filename in (model, control):
            if not re.fullmatch(r"[a-zA-Z0-9_. /-]+\.safetensors", filename) or (
                    filename.startswith("/") or ".." in filename.split("/")):
                raise ValueError("use a relative safetensors model name")
        checkpoint = node(6, "CheckpointLoaderSimple", ckpt_name=model)
        guide = node(7, "ControlNetLoader", control_net_name=control)
        clip, vae = ["6", 1], ["6", 2]
        positive = node(8, "CLIPTextEncode", clip=clip, text=(
            "stylized 3D character hand, preserve skin tone and proportions, " + ACTIONS[subject] +
            ", tapered fingers, nail beds, continuous wrist, believable knuckle folds"))
        negative = node(9, "CLIPTextEncode", clip=clip, text=(
            "extra digits, disconnected little finger, duplicate thumb, webbed tips, "
            "detached wrist, swollen foam fingers, extra knuckles, jewelry"))
        cond = node(10, "ControlNetApplyAdvanced", positive=positive, negative=negative,
                    control_net=guide, image=depth, strength=.8, start_percent=0., end_percent=.9)
        encoded = node(11, "VAEEncode", pixels=rgb, vae=vae)
        latent = node(12, "SetLatentNoiseMask", samples=encoded, mask=mask)
        sample = node(13, "KSampler", model=checkpoint, seed=seed, steps=24, cfg=5.,
                      sampler_name="euler", scheduler="normal", positive=cond, negative=["10", 1],
                      latent_image=latent, denoise=denoise)
        source = node(14, "VAEDecode", samples=sample, vae=vae)
    result = node(15, "ImageCompositeMasked", destination=rgb, source=source,
                  mask=mask, x=0, y=0, resize_source=False)
    node(16, "SaveImage", images=result, filename_prefix="hands/"+prefix+("-study" if model else "-proof"))
    return graph


def preflight(graph, info, allow_missing_assets=False):
    """Check links and required inputs against the connected server's node schemas."""
    for key, item in graph.items():
        schema = info[item["class_type"]]["input"]
        required = schema.get("required", {})
        ports = {**required, **schema.get("optional", {})}
        args = item["inputs"]
        if set(required)-set(args) or set(args)-set(ports):
            raise ValueError(f"{key}: incompatible node inputs")
        for port, value in args.items():
            spec = ports[port]
            kind = spec[0]
            if isinstance(value, list):
                parent, slot = value
                if int(parent) >= int(key) or slot < 0:
                    raise ValueError(f"{key}: invalid dependency")
                actual = info[graph[parent]["class_type"]]["output"][slot]
                if actual != kind:
                    raise ValueError(f"{key}.{port}: {actual} vs {kind}")
            else:
                if allow_missing_assets and port in ("image", "ckpt_name", "control_net_name"):
                    continue
                options = kind if isinstance(kind, list) else (
                    spec[1]["options"] if kind == "COMBO" else None)
                if options is not None and value not in options:
                    raise ValueError(f"{key}.{port} unavailable: {value}")


class LocalOnly(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise ValueError("ComfyUI should not redirect")


def run(graph, port, target, resume=None):
    client = build_opener(ProxyHandler({}), LocalOnly())

    def api(path, body=None):
        req = Request(f"http://127.0.0.1:{port}/api/{path}",
                      data=json.dumps(body).encode() if body else None,
                      headers={"Content-Type": "application/json"})
        with client.open(req, timeout=45) as response:
            return response.read()

    if resume is None:
        info = json.loads(api("object_info"))
        preflight(graph, info)
        job = json.loads(api("prompt", {"prompt": graph}))["prompt_id"]
    else:
        job = resume
    if not re.fullmatch(r"[a-zA-Z0-9_-]{1,128}", job):
        raise ValueError("invalid job ID")
    print(f"Waiting for {job}. To recover, replace --queue with --resume {job}", flush=True)
    return collect(api, graph, job, target)


def collect(api, graph, job, target):
    deadline = time.monotonic()+3600
    while time.monotonic() < deadline:
        record = json.loads(api("history/"+job)).get(job)
        if record:
            prompt = record["prompt"]
            if prompt[1] != job or prompt[2] != graph:
                raise ValueError("server job does not match saved graph")
            if record["status"]["status_str"] != "success":
                raise RuntimeError(f"ComfyUI job {job} failed")
            image = record["outputs"]["16"]["images"][0]
            target.write_bytes(api("view?"+urlencode(image)))
            return job
        time.sleep(2)
    raise TimeoutError(f"job {job} is still pending, check the server before retrying")


def check_output(directory, prefix, output):
    """Protect the non-hand pixels. This does not certify synthesized anatomy."""
    from PIL import Image, ImageChops
    with Image.open(directory/(prefix+"-rgb.png")) as img:
        original = img.convert("RGB")
    with Image.open(directory/(prefix+"-mask.png")) as img:
        outside = img.convert("L").point(lambda v: 255 if v == 0 else 0)
    with Image.open(output) as img:
        rendered = img.convert("RGB")
    if rendered.size != original.size or original.size != outside.size:
        raise ValueError("output dimension mismatch")
    delta = ImageChops.difference(original, rendered)
    if max(hi for lo, hi in delta.getextrema()) < 2:
        raise ValueError("empty edit")
    background = ImageChops.multiply(delta, outside.convert("RGB"))
    outside_max = max(hi for lo, hi in background.getextrema())
    if outside_max > 1:
        raise ValueError("unexpected change outside hand")
    # One code value of rounding is allowed by the stock image conversion.
    channels = [band.point(lambda v: 255 if v > 1 else 0) for band in delta.split()]
    changed = ImageChops.lighter(ImageChops.lighter(*channels[:2]), channels[2])
    return {"outsideMax": outside_max, "changedPixels": changed.histogram()[255]}


def publish(folder, prefix, stem, graph, port, resume=None):
    output = folder/(stem+".png")
    receipt = folder/(stem+".receipt.json")
    inputs = sources(folder, prefix, stem)
    with TemporaryDirectory(dir=folder) as temp:
        candidate = Path(temp)/"candidate.png"
        job = run(graph, port, candidate, resume)
        metrics = check_output(folder, prefix, candidate)
        if sources(folder, prefix, stem) != inputs:
            raise ValueError("source changed during sampling")
        record = dict(view=prefix, job=job, inputs=inputs, output=digest(candidate), **metrics)
        with output.open("xb") as dest:
            dest.write(candidate.read_bytes())
        with receipt.open("x") as dest:
            json.dump(record, dest, indent=2)
    return job


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("capture", type=Path)
    parser.add_argument("subject", choices=HUMANS)
    parser.add_argument("view", choices=VIEWS)
    parser.add_argument("--input", type=Path, required=True, help="local ComfyUI input directory")
    parser.add_argument("--take", help="optional input namespace for another pose or time")
    parser.add_argument("--checkpoint", help="approved SD 1.5 checkpoint")
    parser.add_argument("--depth", help="matching SD 1.5 depth ControlNet")
    parser.add_argument("--seed", type=int, default=307)
    parser.add_argument("--denoise", type=float, help="study strength, default 0.32")
    execution = parser.add_mutually_exclusive_group()
    execution.add_argument("--resume", help="collect a prior job ID without submitting a prompt")
    execution.add_argument("--queue", action="store_true", help="submit to local ComfyUI")
    parser.add_argument("--port", type=int, default=8188)
    args = parser.parse_args()
    summary = check(args.capture)
    if not args.input.is_dir() or summary["size"][0] % 8:
        parser.error("existing input directory and capture size divisible by 8 required")
    if not 0 <= args.seed < 2**64 or not 1 <= args.port <= 65535:
        parser.error("invalid seed or port")
    prefix = f"{args.subject}-{args.view}"
    if args.take and not re.fullmatch("[a-zA-Z0-9_-]{1,40}", args.take):
        parser.error("use a short alphanumeric take label")
    staged = args.take+"-"+prefix if args.take else prefix
    if args.denoise is not None and not args.checkpoint:
        parser.error("--denoise requires a study model pair")
    graph = workflow(args.subject, staged, args.checkpoint, args.depth, args.seed,
                     .32 if args.denoise is None else args.denoise)
    for layer in ("rgb", "depth", "mask"):
        filename = f"{prefix}-{layer}.png"
        data = (args.capture/filename).read_bytes()
        dst = args.input/f"{staged}-{layer}.png"
        if dst.exists():
            if dst.read_bytes() != data:
                raise FileExistsError(f"choose a different --take label: {dst}")
        elif args.resume:
            parser.error("resume requires original staged inputs")
        else:
            with dst.open("xb") as handle:
                handle.write(data)
    stem = staged + ("-study" if args.checkpoint else "-proof")
    path = args.capture / f"{stem}.api.json"
    if any((args.capture/(stem+ext)).exists() for ext in (".png", ".receipt.json")):
        parser.error("output exists, supply a unique --take label")
    if path.exists() and json.loads(path.read_text()) != graph:
        parser.error("different graph exists, supply a unique --take label")
    if args.resume and not path.exists():
        parser.error("resume requires existing API graph")
    if not path.exists():
        with path.open("x") as handle:
            handle.write(json.dumps(graph, indent=2)+"\n")
    print(path)
    if args.queue or args.resume:
        job = publish(args.capture, prefix, stem, graph, args.port, args.resume)
        print(f"verified {job}: {stem}.png")


if __name__ == "__main__":
    main()
