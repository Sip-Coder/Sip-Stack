"""Run the reference and negative-control jobs against an existing ComfyUI server."""
import argparse
from pathlib import Path

from queue_face import SUBJECTS, queue


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path)
    parser.add_argument("--port", type=int, default=8188)
    args = parser.parse_args()
    cases = [(s, s, "REVIEW") for s in SUBJECTS]
    # Supply Roma/yaw_35.png as angled.png, Sippy/yaw_70.png as profile.png.
    cases += [("Roma", "angled", "HOLD"), ("Sippy", "profile", "HOLD"),
              ("Chef-Leo", "Sippy", "HOLD")]
    for subject, image, expected in cases:
        report = queue(image+".png", subject, args.out/(subject+"-"+image), args.port)
        if report["subject"] != subject or report["status"] != expected:
            raise AssertionError(report)
        print(subject, image, expected, report["reason"])


if __name__ == "__main__":
    main()
