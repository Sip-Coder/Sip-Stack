"""Run separately after installing Chromium. Exercise both capture finalizers."""
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from audit import HERE
from gallery import gallery_entry
from visual import run


def main():
    with TemporaryDirectory() as temp:
        folder = Path(temp)
        a, b, out = [folder/name for name in ("a", "b", "out")]
        out.mkdir()
        for capture in (a, b):
            subprocess.run([sys.executable, "capture.py", "--views", capture, "21"],
                           cwd=HERE, check=True, timeout=180)
            meta = json.loads((capture/"21.json").read_text())
            frames, flags = gallery_entry(capture, 21, meta["revision"], meta)
            if flags or len(frames) != 4 or meta["metrics"]["size"][0] > 3:
                raise ValueError("Inactive vertex regression")
        run(a, b, out, 21)
        sample = json.loads((out/"21.json").read_text())["observations"]["views"]
        if max(sample["metrics"].values()) > .02:
            raise ValueError("Inconsistent repeat")


if __name__ == "__main__":
    main()
