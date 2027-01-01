"""Compact revision-specific snapshot. No embedded renders or source assets."""


def clean(value):
    return " ".join(str(value).replace("|", "/").replace("<", "&lt;").split())


def markdown(data):
    cards = data["cards"]
    gate = data["production"]
    checks = gate["checks"]
    success = sum(isinstance(v, dict) and v["status"] == "pass" for v in checks.values())
    verified = sum(c["verified"] for c in cards)
    full = sum(len(c["evidence"].get("frames", {})) == 4 for c in cards)
    lines = [
        "# Independent QA snapshot", "",
        f"Production source `{data['revision']}` · QA `{data['qa_revision']}`", "",
        f"{len(cards)} appearances · {data['decisions'].get('reject', 0)} rejected · "
        f"{data['decisions'].get('hold', 0)} on hold · {verified} verified category results.", "",
        f"Production gate {'complete' if gate['complete'] else 'incomplete'} "
        f"with {success}/{len(checks)} checks passed. {full} appearances have four captured views. "
        "A captured view alone is not a regression comparison.", "",
        "## Coverage", "",
        "| Category | Pass | Partial | Review | Warning | Reject | Untested |",
        "|---|---:|---:|---:|---:|---:|---:|",
    ]
    for name, counts in data["coverage"].items():
        values = [counts.get(k, 0) for k in ("pass", "partial", "review", "warning", "reject", "untested")]
        lines.append("| " + " | ".join(map(str, [name, *values])) + " |")
    lines += ["", "## Ranked findings", "", "First 25 flagged appearances, including failed probes.",
              "", "| ID | Appearance | Collection | Finding |", "|---:|---|---|---|"]
    flagged = [c for c in cards if c["findings"]]
    for c in flagged[:25]:
        notes = ", ".join(" · ".join(map(clean, f)) for f in c["findings"])
        lines.append(f"| {c['id']} | {clean(c['name'])} | {clean(c['tab'])} | {notes} |")
    if not flagged:
        lines.append("| — | No flagged appearances | — | Inspect coverage before drawing conclusions |")
    lines += ["", "## Production checks", "", "| Check | Result | Seconds |", "|---|---|---:|"]
    for key, value in checks.items():
        if isinstance(value, dict):
            status = "pass" if value["status"] == "pass" else "failed or timed out"
            lines.append(f"| {key} | {status} | {value['seconds']} |")
        else:
            lines.append(f"| {key} | untested | — |")
    return "\n".join(lines) + "\n"
