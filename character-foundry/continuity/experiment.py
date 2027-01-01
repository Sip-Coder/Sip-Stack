"""Package a local continuity experiment with its immutable run record."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil

from jsonschema import Draft202012Validator

SCHEMA = Path(__file__).resolve().parents[1] / "contracts" / "asset.schema.json"


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def package(asset, record, out, character, kind, version, license_terms):
    if asset.is_symlink() or not asset.is_file() or not asset.stat().st_size:
        raise ValueError("expected a nonempty local file")
    if asset.suffix.lower() not in (".png", ".html", ".blend", ".zip"):
        raise ValueError("use a still, review sheet, Blender fixture or evidence archive")
    source = json.loads(record.read_text())
    if not re.fullmatch("[a-f0-9]{40}", source["revision"]):
        raise ValueError("supply a complete source revision")
    schema = json.loads(SCHEMA.read_text())
    checks = {k: dict(result="untested", evidence="Independent review pending")
              for k in schema["properties"]["checks"]["required"]}
    stem = f"{character}-continuity-{kind}-{version}"
    filename = stem + asset.suffix.lower()
    source_hash = digest(record)
    manifest = dict(schema=1, character=character, department="continuity", version=version,
                    kind=kind, file=filename, sha256=digest(asset), stage="experiment",
                    source=f"run.json#sha256={source_hash}", license=license_terms, checks=checks)
    Draft202012Validator(schema).validate(manifest)
    out.mkdir(parents=True, exist_ok=False)
    shutil.copyfile(asset, out / filename)
    shutil.copyfile(record, out / "run.json")
    if digest(out / filename) != manifest["sha256"] or digest(out / "run.json") != source_hash:
        raise ValueError("source changed while packaging")
    target = out / (stem+".json")
    target.write_text(json.dumps(manifest, indent=2))
    return target


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("asset", "record", "out"):
        parser.add_argument(name, type=Path)
    for name in ("character", "kind", "version", "license-terms"):
        parser.add_argument("--"+name, required=True)
    print(package(**vars(parser.parse_args())))
