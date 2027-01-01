"""Confirm every paired-view film has the take's decimated clock and sample count."""
import argparse
from fractions import Fraction
import json
import math
from pathlib import Path
import subprocess

from verify_capture import verify


def check(directory):
    verify(directory)
    for slug in ("host", "visitor", "porter", "roma", "sippy"):
        take = json.loads((directory/f"{slug}.json").read_text())
        samples = len(next(iter(take["points"].values()))) - int(take["loop"])
        info = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0",
                                        "-count_frames", "-show_entries",
                                        "stream=width,height,nb_read_frames,avg_frame_rate",
                                        "-of", "json", str(directory/f"{slug}.mp4")])
        stream, = json.loads(info)["streams"]
        if (stream["width"], stream["height"]) != (768, 480):
            raise ValueError(f"Wrong camera layout for {slug}")
        if int(stream["nb_read_frames"]) != (samples+1)//2:
            raise ValueError(f"Dropped frames for {slug}")
        if not math.isclose(float(Fraction(stream["avg_frame_rate"])), take["fps"]/2,
                            abs_tol=.0001):
            raise ValueError(f"Clock mismatch for {slug}")
        print(slug, stream["nb_read_frames"], "paired frames decoded")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    check(parser.parse_args().directory)
