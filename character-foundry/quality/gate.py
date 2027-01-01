"""Capture the existing gate verbatim, with exit code and source revision."""
import argparse
import subprocess
import sys
from pathlib import Path

from source import ROOT, revision as source_revision


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True)
    sha = source_revision()
    (args.output / "revision").write_text(sha)
    with (args.output / "gate.log").open("wb") as stream:
        run = subprocess.run([sys.executable, "-E", "tools/character-gate.py"],
                             cwd=ROOT, stdout=stream, stderr=subprocess.STDOUT)
    source_revision(sha)
    (args.output / "gate.exit").write_text(str(run.returncode))
    return run.returncode


if __name__ == "__main__":
    sys.exit(main())
