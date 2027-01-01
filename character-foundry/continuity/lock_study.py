"""Sample pinned and moving vertices of both live Hero grooms."""
import argparse
import json
import os
from pathlib import Path

import numpy as np
from playwright.sync_api import sync_playwright


def summarize(data):
    frames = data["frames"]
    if not frames or not data["bindings"]:
        raise ValueError("missing groom")
    if any(not 0 <= b["pinned"] < b["vertices"] for b in data["bindings"]):
        raise ValueError("invalid weight census")
    result = {k: data[k] for k in ("name", "action", "reduced", "pause", "replay")}
    result["pinned"] = sum(b["pinned"] for b in data["bindings"])
    result["vertices"] = sum(b["vertices"] for b in data["bindings"])
    for key in ("jointMM", "rootMM", "moveMM", "stepMM"):
        row = max(frames, key=lambda f: f[key])
        result[key] = row[key]
        result[key+"_s"] = row["t"]
        if key == "moveMM":
            result["lock"] = row["worst"]
    values = np.array([[f[k] for k in ("t", "jointMM", "rootMM", "moveMM", "stepMM")] for f in frames])
    if (not np.isfinite(values).all() or not np.allclose(values[:, 0], np.arange(len(frames))/60)
            or not np.isfinite([result["pause"], result["replay"]]).all()):
        raise ValueError("invalid motion measurements")
    if not result["pinned"]:
        del result["rootMM"], result["rootMM_s"]
    result["failed"] = [key for key in ("jointMM", "rootMM", "pause", "replay")
                        if result.get(key, 0) > .001]
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("out", type=Path)
    parser.add_argument("--action", choices=["Sequence", "Walk", "Run", "Roll", "Emote", "Idle"],
                        default="Sequence")
    parser.add_argument("--ticks", type=int, default=810)
    args = parser.parse_args()
    if args.ticks < 1:
        parser.error("use positive ticks")
    args.out.mkdir(parents=True)
    script = Path(__file__).with_suffix(".js").read_text()
    failed = False
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                     args=["--enable-unsafe-swiftshader"])
        for index, name in enumerate(("Sippy", "Roma")):
            for preference in ("no-preference", "reduce"):
                page = browser.new_page(reduced_motion=preference)
                errors = []
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.goto(args.url.rstrip("/") + "/people/")
                page.wait_for_selector("article")
                data = page.evaluate(script, dict(index=index, name=name, action=args.action,
                                                  ticks=args.ticks))
                page.close()
                if errors or data["reduced"] != (preference == "reduce"):
                    raise RuntimeError(errors or "incorrect motion preference")
                (args.out / f"{name}-{preference}.json").write_text(json.dumps(data, allow_nan=False))
                report = summarize(data)
                failed = failed or bool(report["failed"])
                print(json.dumps(report), flush=True)
        browser.close()
    raise SystemExit(int(failed))


if __name__ == "__main__":
    main()
