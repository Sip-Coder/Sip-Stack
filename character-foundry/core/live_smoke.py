"""Run only against a local test worker. Writes three files on the worker."""
import json
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image
from comfy import Client, ComfyError

client = Client(sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8188")
graph = json.loads(Path(__file__).with_name("smoke.api.json").read_text())
with TemporaryDirectory() as folder:
    for i in range(3):
        graph["1"]["inputs"]["width"] = 64 + i
        job = client.submit(graph)
        root = Path(folder) / str(i)
        result = client.retrieve(client.wait(job), root, expect_image=True)
        with Image.open(root / result[0]["file"]) as im:
            im.load()
            if im.size != (64 + i, 64) or im.getextrema() != ((22,22),(87,87),(95,95)):
                raise ValueError((im.size, im.getextrema()))
            print(job, im.size, result[0]["sha256"])
graph["1"]["class_type"] = "SipMissingNode"
try:
    client.submit(graph)
except ComfyError as exc:
    if "HTTP 400" not in str(exc) or "SipMissingNode" not in str(exc):
        raise
    print("Missing node rejected")
else:
    raise AssertionError("Invalid graph accepted")
