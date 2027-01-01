"""Allow separate QA commits only if production inputs are unchanged."""
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]


def revision(requested=None):
    def git(*args):
        return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()
    if requested and not re.fullmatch("[a-f0-9]{40}", requested):
        raise ValueError("Expected full source commit")
    sha = git("rev-parse", "--verify", (requested or "HEAD") + "^{commit}")
    if git("diff", "--name-only", sha, "--", "docs", "tools") or git(
        "ls-files", "--others", "--exclude-standard", "--", "docs", "tools"
    ):
        raise ValueError("Production tree differs from evidence revision")
    return sha
