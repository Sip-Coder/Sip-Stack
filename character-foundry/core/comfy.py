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


def complete_mp4(data):
    """Require complete top-level boxes for a standalone MP4."""
    found = set()
    cursor = 0
    while cursor < len(data):
        if len(data)-cursor < 8:
            return False
        size = int.from_bytes(data[cursor:cursor+4], "big")
        kind = data[cursor+4:cursor+8]
        header = 8
        if size == 1:
            header = 16
            size = int.from_bytes(data[cursor+8:cursor+16], "big")
        elif size == 0:
            size = len(data)-cursor
        if size < header or cursor+size > len(data):
            return False
        if size > header:
            found.add(kind)
        cursor += size
    return {b"ftyp", b"moov", b"mdat"} <= found


def has_signature(data, mime):
    if mime == "image/png":
        return (data.startswith(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR")
                and data.endswith(b"\x00\x00\x00\x00IEND\xaeB\x60\x82"))
    if mime == "image/jpeg":
        return data.startswith(b"\xff\xd8\xff") and data.endswith(b"\xff\xd9")
    if mime == "image/gif":
        return data[:6] in (b"GIF87a", b"GIF89a") and data.endswith(b";")
    if mime == "image/webp":
        return data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    return mime == "video/mp4" and complete_mp4(data)


def matches_type(actual, expected, data=None):
    aliases = {"image/jpeg": {"image/jpg", "image/pjpeg"},
               "image/png": {"image/x-png"},
               "video/mp4": {"application/mp4", "video/x-m4v"}}
    actual = actual.lower().split(";")[0].strip()
    if actual == "application/octet-stream":
        return data is not None and has_signature(data, expected)
    return actual == expected or actual in aliases.get(expected, set())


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
                if binary and not matches_type(response.headers.get_content_type(), binary, raw):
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

    def retrieve(self, outputs, directory, *, expect_image=False):
        images = [(key, img) for key, node in outputs.items() for field in ("images", "gifs", "videos")
                  for img in node.get(field, [])
                  if img.get("type") == "output"]
        reports = []
        for key, node in outputs.items():
            for raw in node.get("text", []):
                try:
                    value = json.loads(raw)
                    if not isinstance(value, (dict, list)):
                        raise ValueError("Expected a JSON object or array")
                    reports.append((key, json.dumps(value, allow_nan=False).encode()))
                except (TypeError, ValueError) as exc:
                    raise ComfyError(f"Expected JSON report at node {key}") from exc
        if expect_image and not any(Path(item["filename"]).suffix.lower() in
                                    {".jpg", ".jpeg", ".png", ".webp"} for _, item in images):
            raise ComfyError("Expected a saved image")
        if not images and not reports:
            raise ComfyError("No saved media or JSON reports")
        directory = Path(directory)
        directory.mkdir(parents=True, exist_ok=False)
        receipt = []
        for i, (node_id, img) in enumerate(images):
            suffix = Path(img["filename"]).suffix.lower()
            mime = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
                    ".webp": "image/webp", ".gif": "image/gif", ".mp4": "video/mp4"}.get(suffix)
            if not mime:
                raise ComfyError("Unsupported format")
            query = parse.urlencode({k: img.get(k, "") for k in ("filename", "subfolder", "type")})
            data = self._get("/view?" + query, binary=mime)
            if not has_signature(data, mime):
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
    graph = json.loads(raw)
    job = client.submit(graph)
    print(job, flush=True)
    assets = client.retrieve(client.wait(job, args.seconds), args.directory,
                             expect_image=any(n["class_type"] == "SaveImage" for n in graph.values()))
    report = dict(job=job, workflow_sha256=hashlib.sha256(raw).hexdigest(), assets=assets)
    (args.directory / "receipt.json").write_text(json.dumps(report, indent=2))
