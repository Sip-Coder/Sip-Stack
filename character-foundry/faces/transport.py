"""Shared local-only ComfyUI queue transport. Use only the reviewed API graphs."""
import json
import time
import urllib.request


def submit(graph, port):
    base = f"http://127.0.0.1:{int(port)}"
    request = urllib.request.Request(base+"/prompt", json.dumps({"prompt": graph}).encode(),
                                     {"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=20) as response:
        job = json.load(response)["prompt_id"]
    deadline = time.monotonic()+120
    while time.monotonic() < deadline:
        with urllib.request.urlopen(base+"/history/"+job, timeout=10) as response:
            item = json.load(response).get(job)
        if item:
            if item["status"]["status_str"] != "success":
                raise RuntimeError(item["status"])
            return base, job, item["outputs"]
        time.sleep(.3)
    raise TimeoutError(job)
