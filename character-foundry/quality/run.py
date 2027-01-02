"""Orchestrate independent evidence. An audit is not a publication command."""
import argparse
import json
from pathlib import Path
import subprocess
import sys
import time

from audit import HERE, build, write_report
from source import revision as source_revision


def release_blockers(report):
    blockers = []
    if not report["production"]["complete"]:
        blockers.append("Existing production gate is incomplete or failed")
    if len(report["cards"]) != 576 or {c["id"] for c in report["cards"]} != set(range(576)):
        blockers.append("Catalog coverage incomplete")
    if any(c["decision"] == "reject" for c in report["cards"]):
        blockers.append("Mandatory rejections")
    if any(c["verified"] != len(report["categories"]) for c in report["cards"]):
        blockers.append("Unverified categories or unresolved reviews")
    return blockers


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("out", type=Path)
    parser.add_argument("--baseline", type=Path, help="Approved reference capture directory")
    parser.add_argument("--strict", action="store_true", help="Fail on any certification hold")
    parser.add_argument("--inventory-only", action="store_true", help="Offline reporting smoke test")
    args = parser.parse_args()
    if args.inventory_only and args.baseline:
        parser.error("Cannot compare renders in inventory-only mode")
    out = args.out.resolve()
    out.mkdir(parents=True)
    sha = source_revision()
    log = {}

    def stage(name, script, *params):
        start = time.monotonic()
        print("Starting", name, flush=True)
        with (out/f"{name}.log").open("wb") as f:
            code = subprocess.run([sys.executable, str(HERE/script), *map(str, params)],
                                  cwd=HERE, stdout=f, stderr=subprocess.STDOUT).returncode
        log[name] = dict(exit=code, seconds=round(time.monotonic()-start, 2))
        (out/"stages.json").write_text(json.dumps(log, indent=2))

    if args.inventory_only:
        report = build(sha, source_map=True)
    else:
        stage("production", "gate.py", out/"production")
        stage("render", "capture.py", "--views", out/"capture")
        baseline = args.baseline.resolve() if args.baseline else out/"control"
        if not args.baseline:
            stage("control", "capture.py", "--views", baseline)
        stage("views", "visual.py", baseline, out/"capture", out/"views")
        stage("contacts", "trace.py", out/"contacts")
        stage("emulation", "capture.py", "--profile", 120, out/"profile", 0, 63, 466)
        stage("sources", "lineage.py", out/"lineage.json")
        source_revision(sha)
        report = build(sha, scan=out/"capture", gallery=out/"capture", profile=out/"profile",
                       gate=out/"production", evidence=[out/"views", out/"contacts"], source_map=True)
    report["stages"] = log
    report["blockers"] = release_blockers(report)
    write_report(report, out/"report")
    print("Blocked by", report["blockers"] or "independent release sign-off")
    if any(s["exit"] for s in log.values()) or report["decisions"].get("reject"):
        return 1
    return 2 if args.strict and report["blockers"] else 0


if __name__ == "__main__":
    sys.exit(main())
