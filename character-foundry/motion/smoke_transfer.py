"""Run each core rig path, including transfers with the stance layer disabled."""
import argparse
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory


def smoke(url, host, pour):
    script = Path(__file__).with_name("transfer.py")
    with TemporaryDirectory() as tmp:
        for name, source, actor, expected, options in (
                ("plain", pour, "Sippy", 4, []),
                ("acting", pour, "Roma", 6, ["--acting", "welcome"]),
                ("wrists", host, "Roma", 4, ["--sockets", "solve"]),
                ("support", host, "Sippy", 12, ["--sockets", "solve", "--balance", "--close-loop"])):
            folder = Path(tmp)/name
            subprocess.run([sys.executable, "-B", str(script), url, str(source), str(folder),
                            "--target", actor, *options], check=True)
            clip = json.loads((folder/f"{actor}.clip.json").read_text())
            report = json.loads((folder/f"{actor}.metrics.json").read_text())
            if len(clip["tracks"]) != expected or bool(report.get("stance")) != (name == "support"):
                raise RuntimeError(f"Incorrect bindings for {name}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("host", type=Path)
    parser.add_argument("pour", type=Path)
    args = parser.parse_args()
    smoke(args.url, args.host, args.pour)
