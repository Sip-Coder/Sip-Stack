"""Run reviewed Foundry suites separately. Strict mode requires complete coverage."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
DEPARTMENTS = set(json.loads((ROOT / "contracts/asset.schema.json").read_text())
                  ["properties"]["department"]["enum"]) | {"core"}

# Run in a child so each department has its own module names and working directory.
PY_SUITE = """
import sys, unittest
suite = unittest.defaultTestLoader.discover('.')
result = unittest.TextTestRunner().run(suite)
strict = sys.argv[1] == 'True'
incomplete = result.skipped or result.expectedFailures or not result.testsRun
sys.exit(1 if not result.wasSuccessful() or (strict and incomplete) else 0)
"""


def main(strict):
    def visible(path):
        return all(not s.startswith(".") and s not in {"node_modules", "venv"}
                   for s in path.relative_to(ROOT).parts)

    suites = sorted({p.parent for p in ROOT.rglob("test*.py") if visible(p)})
    nodes = sorted(p for p in ROOT.rglob("*.test.mjs") if visible(p))
    if not suites and not nodes:
        sys.exit("No suites found")
    covered = {p.relative_to(ROOT).parts[0] for p in suites + nodes}
    failed = []
    if strict and DEPARTMENTS - covered:
        failed.extend(sorted(DEPARTMENTS - covered))
    for suite in suites:
        print(suite.relative_to(ROOT), flush=True)
        result = subprocess.run([sys.executable, "-B", "-c", PY_SUITE, str(strict)],
                                cwd=suite, env={**os.environ, "PWD": str(suite)}, timeout=180)
        if result.returncode:
            failed.append(str(suite.relative_to(ROOT)))
    if nodes:
        result = subprocess.run(["node", "--test", "--test-reporter=tap", *nodes], cwd=ROOT,
                                env={**os.environ, "PWD": str(ROOT)}, timeout=180,
                                stdout=subprocess.PIPE, text=True)
        print(result.stdout, end="")
        lines = result.stdout.splitlines()
        complete = ("# skipped 0" in lines and "# todo 0" in lines
                    and any(s.startswith("# pass ") and int(s.split()[-1]) > 0 for s in lines))
        if result.returncode or (strict and not complete):
            failed.append("Node")
    if failed:
        sys.exit(f"Failed or incomplete suites: {failed}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--strict", action="store_true")
    main(parser.parse_args().strict)
