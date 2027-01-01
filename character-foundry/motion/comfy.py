"""Preflight local ComfyUI API graphs. Queue only with --run."""
import argparse
import json
from pathlib import Path
import time
import urllib.error
import urllib.request


def validate(graph, registry):
    errors = []
    seen, active = set(), set()

    def visit(key):
        if key in active:
            raise ValueError(f"Cycle at node {key}")
        if key in seen:
            return
        active.add(key)
        node = graph[key]
        kind = node["class_type"]
        spec = registry.get(kind)
        if not spec:
            errors.append(f"{key}: missing node {kind}")
        else:
            required = spec["input"]["required"]
            slots = required | spec["input"].get("optional", {})
            for field in required.keys() - node["inputs"].keys():
                errors.append(f"{key}: missing {field}")
            for field, value in node["inputs"].items():
                label = f"{key}.{field}"
                if field not in slots:
                    errors.append(f"{label}: unknown input")
                    continue
                entry = slots[field]
                dtype, opts = entry[0], entry[1] if len(entry) > 1 else {}
                if isinstance(value, list):
                    other, port = value
                    if other not in graph:
                        errors.append(f"{label}: dangling link")
                        continue
                    visit(other)
                    source = registry.get(graph[other]["class_type"])
                    if source:
                        outs = source["output"]
                        if not (0 <= port < len(outs) and outs[port] == dtype):
                            errors.append(f"{label}: incompatible output")
                else:
                    choices = dtype if isinstance(dtype, list) else opts.get("options")
                    if choices is not None and value not in choices:
                        errors.append(f"{label}: unavailable {value}")
                    if isinstance(value, (int, float)) and not (
                            opts.get("min", value) <= value <= opts.get("max", value)):
                        errors.append(f"{label}: outside bounds")
        active.remove(key)
        seen.add(key)

    for key in graph:
        visit(key)
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("graph", type=Path)
    parser.add_argument("--port", type=int, default=8188)
    parser.add_argument("--run", action="store_true")
    parser.add_argument("--timeout", type=float, default=600)
    args = parser.parse_args()
    graph = json.loads(args.graph.read_text())

    def request(path, payload=None):
        data = json.dumps(payload).encode() if payload else None
        req = urllib.request.Request(f"http://127.0.0.1:{args.port}/{path}", data,
                                     {"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=30) as response:
                return json.load(response)
        except urllib.error.HTTPError as exc:
            raise SystemExit(exc.read().decode()) from exc

    errors = validate(graph, request("object_info"))
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Checked {len(graph)} nodes")
    if not args.run:
        return
    uid = request("prompt", {"prompt": graph})["prompt_id"]
    print("Queued", uid, flush=True)
    end = time.monotonic() + args.timeout
    while time.monotonic() < end:
        result = request("history/"+uid).get(uid)
        if result:
            if result["status"]["status_str"] != "success" or not result["outputs"]:
                raise SystemExit(json.dumps(result["status"]))
            print(json.dumps(result["outputs"], indent=2))
            return
        time.sleep(1)
    raise SystemExit(f"Timed out waiting for {uid}. It may still be running.")


if __name__ == "__main__":
    main()
