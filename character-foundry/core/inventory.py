"""Read-only worker compatibility report. Never submit or install a graph."""
import argparse
import hashlib
import json
import runpy
from urllib.parse import quote
from pathlib import Path

from comfy import Client, check_graph

ROOT = Path(__file__).resolve().parents[1]
validate = runpy.run_path(str(ROOT / "motion/comfy.py"))["validate"]


def resolve(spec, values):
    """Resolve only the active branches of a V3 dynamic combo."""
    fields = {"required": {}, "optional": {}}

    def expand(group):
        for category, target in fields.items():
            for name, slot in group.get(category, {}).items():
                if slot[0] != "COMFY_DYNAMICCOMBO_V3":
                    target[name] = slot
                    continue
                choices = {x["key"]: x["inputs"] for x in slot[1]["options"]}
                target[name] = [list(choices)]
                choice = values.get(name)
                if isinstance(choice, str) and choice in choices:
                    expand(choices[choice])

    expand(spec["input"])
    return {**spec, "input": fields}


def validate_nodes(graph, registry):
    # Each node may select a different branch of the same registered class.
    expanded, specs = {}, {}
    for key, node in graph.items():
        kind = node["class_type"]
        spec = registry[kind]
        if spec:
            kind = f"{kind}@{key}"
            specs[kind] = resolve(spec, node["inputs"])
        expanded[key] = {**node, "class_type": kind}
    return validate(expanded, specs)


def inspect(client, paths):
    system = client._get("/system_stats")
    registry, rows = {}, {}
    for path in paths:
        raw = path.read_bytes()
        graph = json.loads(raw)
        check_graph(graph)
        for node in graph.values():
            kind = node["class_type"]
            if kind not in registry:
                spec = client._get("/object_info/" + quote(kind, safe=""))
                registry[kind] = spec.get(kind)
        try:
            errors = validate_nodes(graph, registry)
        except (ValueError, KeyError, TypeError, IndexError) as exc:
            errors = [f"Invalid graph or unsupported node schema: {exc}"]
        if not any((registry[n["class_type"]] or {}).get("output_node") for n in graph.values()):
            errors.append("No registered output node")
        name = str(path.relative_to(ROOT)) if path.is_relative_to(ROOT) else str(path)
        rows[name] = dict(sha256=hashlib.sha256(raw).hexdigest(),
                          status="blocked" if errors else "preflight-only", errors=errors)
    return dict(version=system["system"]["comfyui_version"],
                devices=[item["type"] for item in system["devices"]], workflows=rows)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("paths", type=Path, nargs="*")
    parser.add_argument("--port", type=int, default=8188)
    args = parser.parse_args()
    defaults = sorted(ROOT.glob("*/*.api.json")) + sorted(ROOT.glob("*/workflows/*.api.json"))
    defaults += [ROOT / "materials/workflow.json", *sorted(ROOT.glob("motion/workflows/*.json"))]
    report = inspect(Client(f"http://127.0.0.1:{args.port}"), args.paths or defaults)
    print(json.dumps(report, indent=2))
    raise SystemExit(int(any(row["errors"] for row in report["workflows"].values())))
