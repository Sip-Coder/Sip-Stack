"""Offline gate for a clean checkout with Python 3.10+ and Blender 4.3."""
import argparse
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from poses import ANGLES, pose_frame

ROOT = Path(__file__).resolve().parent


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--blender", default="blender")
    args = parser.parse_args()
    blender = [args.blender, "-b", "--factory-startup", "--disable-autoexec",
               "--python-exit-code", "1", "-P"]
    subprocess.run([sys.executable, "-m", "unittest"], cwd=ROOT, check=True)
    subprocess.run([*blender, "check_wrist.py"], cwd=ROOT, check=True)
    with TemporaryDirectory() as folder:
        work = Path(folder)
        frames = work/"frames"
        studies = work/"studies"
        subprocess.run([sys.executable, "poses.py", frames], cwd=ROOT, check=True)
        subprocess.run([*blender, "blender_hand.py", "--", studies, *sorted(frames.glob("*.json"))],
                       cwd=ROOT, check=True)
        files = sorted(studies.glob("*.blend"))
        if len(files) != 14:
            raise ValueError("incomplete study set")
        subprocess.run([*blender, "verify_rig.py", "--", *files], cwd=ROOT, check=True)

        subprocess.run([*blender, "check_posed.py", "--", frames, studies], cwd=ROOT, check=True)

        # This thumb passes angular limits but crosses the middle finger.
        # A successful test must reject it specifically at the surface gate.
        bad = pose_frame("fist", controls=[[36, 9, 61, 57], *ANGLES["fist"][1:]])
        path = work/"collision.json"
        path.write_text(json.dumps(bad))
        rejected = subprocess.run([*blender, "blender_hand.py", "--", studies, path],
                                  cwd=ROOT, capture_output=True)
        if not (studies/"collision.json").is_file():
            raise RuntimeError(rejected.stderr.decode(errors="replace")[-1200:])
        verdict = json.loads((studies/"collision.json").read_text())
        if (rejected.returncode == 0 or "self_intersection" not in verdict["errors"]
                or (studies/"collision.blend").exists()):
            raise ValueError("intersecting hand was accepted")
        print("14 rigs passed. Deliberate thumb collision rejected.")


if __name__ == "__main__":
    main()
