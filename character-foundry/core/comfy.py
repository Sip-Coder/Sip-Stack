"""Small standard-library client for trusted local ComfyUI servers."""
import argparse
import hashlib
import json
import time
import uuid
from pathlib import Path
from urllib import error, parse, request


class ComfyError(RuntimeError):
    pass


def check_graph(graph):
    if not isinstance(graph, dict) or not graph:
        raise ValueError("Expected nonempty API-format graph")
    for key, node in graph.items():
        if not (isinstance(node, dict) and isinstance(node.get("class_type"), str)
                and node["class_type"] and isinstance(node.get("inputs"), dict)):
            raise ValueError(f"Invalid node {key}. Export in API format.")


class Client:
    def __init__(self, url="http://127.0.0.1:8188", timeout=15):
        self.url = url.rstrip("/")
        self.timeout = timeout
        self.client_id = str(uuid.uuid4())

    def _get(self, path, payload=None, *, binary=None, timeout=None):
        data = None if payload is None else json.dumps(payload).encode()
        req = request.Request(self.url + path, data, {"Content-Type": "application/json"})
        limit = (64 if binary else 8) * 1024**2
        try:
            with request.urlopen(req, timeout=timeout or self.timeout) as response:
                raw = response.read(limit + 1)
                if len(raw) > limit or not raw:
                    raise ComfyError("Oversize or empty response")
                if binary and response.headers.get_content_type() != binary:
                    raise ComfyError(f"Expected {binary}")
                return raw if binary else json.loads(raw)
        except error.HTTPError as exc:
            raise ComfyError(f"{path} HTTP {exc.code}: {exc.read(1024)!r}") from exc
        except (OSError, ValueError) as exc:
            raise ComfyError(f"{path}: {exc}") from exc

    def submit(self, graph):
        check_graph(graph)
        result = self._get("/prompt", {"prompt": graph, "client_id": self.client_id})
        if not result.get("prompt_id") or result.get("node_errors"):
            raise ComfyError(str(result))
        return result["prompt_id"]

    def wait(self, job, seconds=120, interval=0.5):
        deadline = time.monotonic() + seconds
        while (remaining := deadline - time.monotonic()) > 0:
            entry = self._get("/history/" + parse.quote(job, safe=""),
                              timeout=min(remaining, self.timeout)).get(job)
            if entry:
                status = entry.get("status", {})
                if status.get("status_str") != "success" or not status.get("completed"):
                    raise ComfyError(f"{job}: {str(status)[:1024]}")
                return entry["outputs"]
            time.sleep(min(interval, remaining))
        raise TimeoutError(f"Check history before retrying job {job}")

    def retrieve(self, outputs, directory):
        images = [(key, img) for key, node in outputs.items() for img in node.get("images", [])
                  if img.get("type") == "output"]
        reports = []
        for key, node in outputs.items():
            for raw in node.get("text", []):
                try:
                    value = json.loads(raw)
                    if isinstance(value, (dict, list)):
                        reports.append((key, json.dumps(value, allow_nan=False).encode()))
                except (TypeError, ValueError) as exc:
                    raise ComfyError(f"Expected JSON report at node {key}") from exc
        if not images and not reports:
            raise ComfyError("No saved media or JSON reports")
        directory = Path(directory)
        directory.mkdir(parents=True, exist_ok=False)
        receipt = []
        for i, (node_id, img) in enumerate(images):
            suffix = Path(img["filename"]).suffix.lower()
            mime = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
                    ".webp": "image/webp", ".mp4": "video/mp4"}.get(suffix)
            if not mime:
                raise ComfyError("Unsupported format")
            query = parse.urlencode({k: img.get(k, "") for k in ("filename", "subfolder", "type")})
            data = self._get("/view?" + query, binary=mime)
            valid = {".mp4": len(data) > 16 and data[4:8] == b"ftyp",
                     ".png": data.startswith(b"\x89PNG\r\n\x1a\n") and data[-8:-4] == b"IEND",
                     ".webp": data[:4] == b"RIFF" and data[8:12] == b"WEBP",
                     ".jpg": data.startswith(b"\xff\xd8") and data.endswith(b"\xff\xd9")}
            if not valid.get(suffix, valid[".jpg"]):
                raise ComfyError("Media signature mismatch")
            target = directory / f"asset-{i:03}{suffix}"
            target.write_bytes(data)
            receipt.append(dict(node=node_id, file=target.name, sha256=hashlib.sha256(data).hexdigest()))
        for i, (node_id, data) in enumerate(reports):
            target = directory / f"report-{i:03}.json"
            target.write_bytes(data)
            receipt.append(dict(node=node_id, file=target.name, sha256=hashlib.sha256(data).hexdigest()))
        return receipt


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("workflow", type=Path)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--url", default="http://127.0.0.1:8188")
    parser.add_argument("--seconds", type=float, default=120)
    args = parser.parse_args()
    if args.directory.exists():
        parser.error("Use a fresh output directory")
    client = Client(args.url)
    raw = args.workflow.read_bytes()
    job = client.submit(json.loads(raw))
    print(job, flush=True)
    assets = client.retrieve(client.wait(job, args.seconds), args.directory)
    report = dict(job=job, workflow_sha256=hashlib.sha256(raw).hexdigest(), assets=assets)
    (args.directory / "receipt.json").write_text(json.dumps(report, indent=2))
