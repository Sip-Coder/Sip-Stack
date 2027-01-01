"""Narrow evidence adapters. Never inherit group-level passes as individual credit."""
import re

from policy import evaluate


def oar_contact(log, row):
    if (row["name"], row["tab"]) != ("Oarsman", "Village"):
        return None
    block = log.partition("Checking village-oars\n")[2].partition("\nChecking ")[0]
    pattern = (r"^  rendered pad gap (-?\d+\.\d+) to (-?\d+\.\d+) mm, "
               r"rendered seat offset (\d+\.\d+) mm$")
    matches = re.findall(pattern, block, re.MULTILINE)
    if len(matches) != 1:
        return None
    low, high, seat = map(float, matches[0])
    if low > high:
        raise ValueError("Reversed pad gap range")
    sample = dict(samples=1, metrics=dict(penetration_mm=max(0, -low), gap_mm=max(0, high)))
    level, issues = evaluate("contact", sample)
    return dict(check="village-oars", rendered_gap_mm=[low, high], seat_offset_mm=seat,
                status=level, issues=issues)
