"""Read node signatures for the two fixed graph templates. Never submit jobs."""
import argparse
import json
from pathlib import Path
from urllib.request import urlopen


def check(graph, registry):
    unresolved = []
    for node_id, node in graph.items():
        kind = node["class_type"]
        fields = registry[kind]["input"]
        required = fields.get("required", {})
        inputs = node["inputs"]
        missing = required.keys()-inputs.keys()
        if missing:
            raise ValueError(f"{kind} missing {missing}")
        schema = {**required, **fields.get("optional", {})}
        for key, value in inputs.items():
            expected = schema[key][0]
            if isinstance(value, list):
                src, port = value
                source = registry[graph[src]["class_type"]]
                if source["output"][port] != expected:
                    raise ValueError(f"Link type mismatch at {node_id}.{key}")
            elif isinstance(value, str) and value.startswith("REPLACE-"):
                unresolved.append(f"{kind}.{key}")
            elif isinstance(expected, list) and value not in expected:
                raise ValueError(f"{kind}.{key} option unavailable")
    return unresolved


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8188)
    args = parser.parse_args()
    for stem in ("preview", "control"):
        path = Path(__file__).with_name(stem+".api.json")
        graph = json.loads(path.read_text())
        registry = {}
        for kind in {node["class_type"] for node in graph.values()}:
            with urlopen(f"http://127.0.0.1:{args.port}/object_info/{kind}", timeout=10) as r:
                registry.update(json.load(r))
        unresolved = check(graph, registry)
        print(stem, len(graph), "node signatures checked, unresolved models", unresolved)
