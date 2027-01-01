"""Run department unittest suites independently after reviewing their source."""
import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
suites = sorted({p.parent for p in root.rglob("test*.py")
                 if not any(s.startswith(".") for s in p.relative_to(root).parts)})
if not suites:
    sys.exit("No suites found")
failed = []
for suite in suites:
    print(suite.relative_to(root), flush=True)
    result = subprocess.run([sys.executable, "-B", "-m", "unittest", "discover"],
                            cwd=suite, timeout=180)
    if result.returncode:
        failed.append(suite.relative_to(root))
if failed:
    sys.exit(f"Failed suites: {failed}")
