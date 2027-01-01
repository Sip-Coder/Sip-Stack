"""Hummin-only plate QA. No human joint assumptions or skin welding."""
import argparse
import json
import math
from pathlib import Path

from validate import positive, vector


def check_servo(record):
    errors = []
    drift = 0
    try:
        if record["kind"] != "hummin" or record["units"] != "mm":
            raise ValueError("expected Hummin plate samples in mm")
        for side in ("handL", "handR"):
            ids = set()
            for plate in record[side]:
                pair = (plate["finger"], plate["joint"])
                if not all(type(i) is int for i in pair):
                    raise ValueError("expected integer hinge IDs")
                ids.add(pair)
                reference = positive(plate["rest_span"])
                samples = plate["samples"]
                if len(samples) < 2:
                    raise ValueError("need two poses per plate")
                for start, end in samples:
                    current = math.dist(vector(start), vector(end))
                    drift = max(drift, abs(reference-current))
            # Multiple materials can refer to the same physical hinge.
            if ids != {(f, j) for f in range(5) for j in range(2)}:
                errors.append("hinge_inventory:" + side)
        if drift > .05:
            errors.append("plate_deformation")
    except (KeyError, ValueError, TypeError, IndexError, OverflowError) as exc:
        errors.append(f"invalid:{exc}")
    return {"pass": not errors, "errors": errors, "max_span_drift_mm": drift}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("record", type=Path)
    result = check_servo(json.loads(parser.parse_args().record.read_text()))
    print(json.dumps(result))
    raise SystemExit(not result["pass"])
