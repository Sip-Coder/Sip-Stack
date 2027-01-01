"""KTX-Software 4.4.2 round-trip study. Originals are read-only."""
import json
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image

from spec import ROOT, require
from validate import validate


def measure(kind, src, decoded):
    require(src.shape == decoded.shape, "transcode dimensions")
    err = np.abs(src - decoded)
    stats = {"meanCodes": err.mean(axis=(0, 1)).tolist(), "maxCodes": float(err.max())}
    if kind == "normal":
        def unit(data):
            v = data / 127.5 - 1
            length = np.linalg.norm(v, axis=2, keepdims=True)
            require(length.min() > 0.85 and length.max() < 1.15, "damaged normals")
            return v / length
        dot = np.sum(unit(src) * unit(decoded), axis=2)
        degrees = np.degrees(np.arccos(np.clip(dot, -1, 1)))
        stats["p95Degrees"] = float(np.percentile(degrees, 95))
        stats["pass"] = stats["p95Degrees"] <= 3.0
    elif kind == "orm":
        stats["pass"] = bool(max(stats["meanCodes"]) <= 3 and err[:, :, 2].max() <= 4)
    else:
        # Tiny mean errors can still erase a weave or add block noise.
        channel = int(src.std(axis=(0, 1)).argmax())
        a, b = src[..., channel], decoded[..., channel]
        a, b = a - a.mean(), b - b.mean()
        spread = float(a.std())
        noise = float((b - a).std())
        stats.update(sourceSpread=spread, detailError=noise)
        stats["pass"] = (max(stats["meanCodes"]) <= 5 and stats["maxCodes"] <= 32
                         and noise <= max(1.0, 0.65 * spread))
    return stats


def encode(folder, out, kind, tool):
    src = folder / (kind + ".png")
    encoded = out / (kind + ".ktx2")
    decoded = out / (kind + ".png")
    base = kind == "base"
    fmt = "R8G8B8_SRGB" if base else "R8G8B8_UNORM"
    tf = "SRGB" if base else "LINEAR"
    codec = (["--encode", "basis-lz", "--qlevel", "200"] if base else
             ["--encode", "uastc", "--uastc-quality", "2", "--zstd", "9"])
    if kind == "normal":
        codec.append("--normalize")
    subprocess.run([tool, "create", "--format", fmt, "--assign-tf", tf.lower(),
                    "--generate-mipmap", "--mipmap-wrap", "wrap", "--threads", "2",
                    *codec, src, encoded], check=True)
    subprocess.run([tool, "validate", encoded], check=True)
    meta = json.loads(subprocess.check_output([tool, "info", "--format", "json", encoded]))
    desc = meta["dataFormatDescriptor"]["blocks"][0]
    require(desc["transferFunction"] == "KHR_DF_TRANSFER_" + tf, "KTX transfer")
    model = "ETC1S" if base else "UASTC"
    require(desc["colorModel"] == "KHR_DF_MODEL_" + model, "KTX model")
    header = meta["header"]
    require(header["levelCount"] == header["pixelWidth"].bit_length(), "incomplete mips")
    subprocess.run([tool, "extract", "--transcode", "rgb8", encoded, decoded], check=True)
    def rgb(path):
        with Image.open(path) as image:
            return np.array(image.convert("RGB"), dtype=np.float32)
    stats = measure(kind, rgb(src), rgb(decoded))
    # Favour bytes on the wire. A GPU-bound app may prefer a larger
    # validated KTX2 if actual device residency measurements justify it.
    use = stats["pass"] and encoded.stat().st_size < src.stat().st_size
    return dict(stats, selected="ktx2" if use else "png", pngBytes=src.stat().st_size, ktxBytes=encoded.stat().st_size,
                model=model, levels=header["levelCount"], transfer=tf)


def study(folder, tool):
    validate(folder)
    dest = ROOT / ".lab" / "codecs" / folder.name
    require(dest.resolve() == dest, "unsafe destination")
    dest.mkdir(parents=True, exist_ok=False)
    report = {key: encode(folder, dest, key, tool) for key in ("base", "normal", "orm")}
    (dest / "metrics.json").write_text(json.dumps(report, indent=2) + "\n")
    rejected = [kind for kind, result in report.items() if not result["pass"]]
    print(folder.name, "fallback " + ",".join(rejected) if rejected else "pass", flush=True)
    return not rejected


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tiles", nargs="+", type=Path)
    parser.add_argument("--ktx", default="ktx")
    parser.add_argument("--require-all", action="store_true",
                        help="fail when any KTX2 candidate needs a quality fallback")
    args = parser.parse_args()
    passed = [study(folder, args.ktx) for folder in args.tiles]
    if args.require_all and not all(passed):
        raise SystemExit(1)
