"""Build an offline, revision-bound inventory and evidence report."""
import argparse
import ast
from collections import Counter
import hashlib
import json
from pathlib import Path
from source import revision as source_revision

from gallery import gallery_entry
from summary import markdown
from production import oar_contact, scoped_results
from policy import POLICY, ORDER, evaluate, number, screen

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def inventory():
    raw = (ROOT / "docs/people/cast.js").read_text()
    rows = json.loads(raw.split("=", 1)[1].strip().removesuffix(";"))
    if len(rows) != 576:
        raise ValueError("Reconcile the new library size before certification")
    return rows


def checks():
    tree = ast.parse((ROOT / "tools/character-gate.py").read_text())
    names = next(ast.literal_eval(n.value) for n in tree.body if isinstance(n, ast.Assign)
                 and any(getattr(t, "id", "") == "CHECKS" for t in n.targets))
    if len(set(names)) != len(names) or len(names) < 35:
        raise ValueError("Incomplete or duplicate production check inventory")
    for name in names:
        if not (ROOT / f"tools/check-upgrade-{name}.py").is_file():
            raise ValueError(f"Missing production check {name}")
    return names


def gate_results(names, log, code):
    result = dict.fromkeys(names, "untested")
    seen = set()
    for line in log.splitlines():
        name, _, value = line.partition(" ")
        if name in result and value.startswith("{'status':"):
            if name in seen:
                raise ValueError("Duplicate production check")
            seen.add(name)
            item = ast.literal_eval(value)
            result[name] = item
    return {"checks": result, "exit": code, "complete": code == 0 and
            all(isinstance(v, dict) and v["status"] == "pass" for v in result.values())}


def match(record, i, row, revision):
    if (record["revision"], record["id"], record["name"], record["tab"]) != (
            revision, i, row["name"], row["tab"]):
        raise ValueError(f"Stale or misattributed evidence for {i}")


def verify_observations(artifact, category, sample, i, row, revision):
    """A counted pass needs raw independent samples as well as a matching digest."""
    raw = json.loads(artifact.read_text())
    match(raw, i, row, revision)
    points = raw["samples"]
    if len(points) != sample["samples"] or not points:
        raise ValueError("Sample count mismatch")
    if any(type(p["i"]) is not int or p["i"] < 0 for p in points) or (
        len({p["i"] for p in points}) != len(points)
    ):
        raise ValueError("Duplicate or invalid sample ID")
    for key, reported in sample["metrics"].items():
        readings = [p[key] for p in points]
        if not all(number(v) for v in readings) or max(readings) != reported:
            raise ValueError(f"Unsubstantiated {category}/{key}")
    if category == "mobile" and not raw.get("physical_device"):
        raise ValueError("Mobile certification needs a physical target")


def assess(i, row, revision, scan=None, evidence=None, gallery=None, profile=None, log="", lineage=None):
    status = dict.fromkeys(POLICY, "untested")
    findings, traces = [], {}
    portrait = ROOT / "docs/people" / row["image"]
    if not portrait.is_file() or not portrait.stat().st_size:
        findings.append(("reject", "identity", "missing catalog portrait", row["image"]))
    if lineage:
        link = lineage["appearances"][i]
        traces["lineage"] = {k: dict(path=link[k], **lineage["assets"][link[k]])
                             for k in ("portrait", "primary")}
        if i in lineage["identity_review"]:
            peers = lineage["identity_review"][i]
            findings.append(("review", "identity", "shared mesh and portrait with different title",
                             ", ".join(f"#{x}" for x in peers)))
    if scan and (path := scan / f"{i}.json").exists():
        record = json.loads(path.read_text())
        if "error" in record:
            findings.append(("review", "mesh", "probe failed", record["error"]))
        else:
            match(record, i, row, revision)
            traces["screen"] = record
            findings.extend(screen(record["metrics"]))
            for key in ("mesh", "materials", "gpu"):
                status[key] = "partial"
    if gallery:
        frames, flags = gallery_entry(gallery, i, revision, row)
        findings.extend(flags)
        if frames:
            status["views"] = "partial"
            traces["frames"] = frames
    if profile and (path := profile/f"{i}.json").is_file():
        record = json.loads(path.read_text())
        if "error" in record:
            findings.append(("review", "mobile", "emulation failed", record["error"]))
        else:
            match(record, i, row, revision)
            traces["emulation"] = record["metrics"]["emulation"]
            status["mobile"] = "partial"
    folders = evidence if isinstance(evidence, list) else [evidence]
    for folder in folders:
        if not folder or not (path := folder / f"{i}.json").exists():
            continue
        bundle = json.loads(path.read_text())
        match(bundle, i, row, revision)
        for category, sample in bundle["observations"].items():
            if category in traces:
                raise ValueError(f"Duplicate observation for {i}/{category}")
            artifact = (folder / sample["artifact"]).resolve()
            if not artifact.is_relative_to(folder.resolve()) or not artifact.is_file() or (
                not artifact.stat().st_size or digest(artifact) != sample["sha256"]
            ):
                raise ValueError(f"Invalid evidence for {i}/{category}")
            status[category], issues = evaluate(category, sample)
            if status[category] == "pass":
                verify_observations(artifact, category, sample, i, row, revision)
            findings.extend((level, category, key, value) for level, key, value in issues)
            traces[category] = sample
    contact = oar_contact(log, row)
    if contact:
        traces["oar_contact"] = contact
        if status["contact"] == "untested":
            status["contact"] = "partial"
        findings.extend((level, "contact", key, value) for level, key, value in contact["issues"])
    for level, key, *_ in findings:
        status[key] = min(level, status[key], key=ORDER.index)
    return dict(id=i, name=row["name"], tab=row["tab"], kind=row["kind"],
                image=row["image"], status=status, findings=findings, evidence=traces,
                verified=list(status.values()).count("pass"),
                decision="reject" if "reject" in status.values() else "hold")


def priority(card):
    count = Counter(f[0] for f in card["findings"])
    overage = max((f[3] for f in card["findings"] if f[2] == "triangles"), default=0)
    return (-count["reject"], -count["warning"], -count["review"], -overage,
            list(card["status"].values()).count("pass"), card["id"])


def build(revision, scan=None, evidence=None, gate=None, gallery=None, profile=None, source_map=False):
    rows = inventory()
    lineage = None
    if source_map:
        from lineage import index_files, identity_flags
        lineage = index_files(rows, revision)
        lineage["identity_review"] = identity_flags(lineage)
    errors = {}
    for folder in evidence if isinstance(evidence, list) else [evidence]:
        if folder and (path := folder/"errors.json").is_file():
            errors.update(json.loads(path.read_text()))
    log = ""
    production = gate_results(checks(), "", None)
    if gate:
        if (gate / "revision").read_text().strip() != revision:
            raise ValueError("Production gate revision mismatch")
        exit_path = gate / "gate.exit"
        log = (gate / "gate.log").read_text()
        production = gate_results(checks(), log,
                                  int(exit_path.read_text()) if exit_path.exists() else None)
    supporting = scoped_results(rows, log, production['checks'])
    cards = []
    for i, row in enumerate(rows):
        card = assess(i, row, revision, scan, evidence, gallery, profile, log, lineage)
        if i in supporting:
            card["evidence"]["production"] = supporting[i]
            for item in supporting[i]:
                for category in item["categories"]:
                    if card["status"][category] == "untested":
                        card["status"][category] = "partial"
        if str(i) in errors:
            card["findings"].append(("review", "views", "comparison incomplete", errors[str(i)]))
            card["status"]["views"] = min(card["status"]["views"], "review", key=ORDER.index)
        cards.append(card)
    cards.sort(key=priority)
    return dict(schema=1, revision=revision, qa_revision=source_revision(),
                production=production, categories=POLICY,
                provenance={k: lineage[k] for k in ("portrait_hashes", "types", "notices",
                                                   "identity_review")} if lineage else None,
                kinds=Counter(r["kind"] for r in rows),
                coverage={k: Counter(c["status"][k] for c in cards) for k in POLICY},
                decisions=Counter(c["decision"] for c in cards), cards=cards)


def write_report(data, out):
    out.mkdir(parents=True, exist_ok=True)
    (out / "summary.md").write_text(markdown(data))
    raw = json.dumps(data, ensure_ascii=False, allow_nan=False)
    # Keep the JSON export searchable. Only the offline viewer needs image bytes.
    compact = json.loads(raw)
    for card in compact["cards"]:
        for frame in card["evidence"].get("frames", {}).values():
            frame.pop("png", None)
    (out / "report.json").write_text(json.dumps(compact, ensure_ascii=False))
    html = (HERE / "dashboard.html").read_text().replace("/*REPORT*/null", raw.replace("<", r"\u003c"))
    (out / "index.html").write_text(html)
    print(data["decisions"], "production complete", data["production"]["complete"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("out", type=Path)
    parser.add_argument("--evidence", action="append", type=Path)
    for option in ("scan", "gate", "gallery", "profile"):
        parser.add_argument("--" + option, type=Path)
    parser.add_argument("--lineage", action="store_true")
    parser.add_argument("--revision")
    args = parser.parse_args()
    sha = source_revision(args.revision)
    write_report(build(sha, args.scan, args.evidence, args.gate, args.gallery, args.profile, args.lineage), args.out)
