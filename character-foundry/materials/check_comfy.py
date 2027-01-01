"""Queue only the bundled API workflow on a local, isolated ComfyUI instance."""
import io
import json
import time
from urllib.parse import urlencode
from urllib.request import Request, urlopen

import numpy as np
from PIL import Image

from spec import MAPS, ROOT, SURFACES, TIERS, require
from tiles import maps


def run(name, tier, port):
    url = f"http://127.0.0.1:{port}/api"
    graph = json.loads((ROOT / "workflow.json").read_text())
    graph["1"]["inputs"].update(surface=name, tier=tier)
    for idx, kind in enumerate(MAPS, 2):
        graph[str(idx)]["inputs"]["filename_prefix"] = f"sip-study/{name}-{tier}/{kind}"
    request = Request(url + "/prompt", data=json.dumps({"prompt": graph}).encode(),
                      headers={"Content-Type": "application/json"})
    with urlopen(request, timeout=30) as response:
        job = json.load(response)["prompt_id"]
    deadline = time.monotonic() + 180
    while time.monotonic() < deadline:
        with urlopen(url + "/history/" + job, timeout=15) as response:
            result = json.load(response).get(job)
        if result:
            break
        time.sleep(0.5)
    else:
        raise TimeoutError(job)
    require(result["status"]["status_str"] == "success", str(result["status"]))
    reference = maps(name, tier, graph["1"]["inputs"]["seed"])
    for idx, kind in enumerate(MAPS, 2):
        ref = reference[kind]
        item = result["outputs"][str(idx)]["images"][0]
        with urlopen(url + "/view?" + urlencode(item), timeout=30) as response:
            with Image.open(io.BytesIO(response.read())) as image:
                raw = np.asarray(image).astype(float)
        if kind == "height":
            ref = np.repeat(ref[..., None], 3, axis=-1)
        require(raw.shape == ref.shape and np.max(abs(raw - 255 * ref)) <= 1.01,
                name + " " + kind + " differs from offline recipe")
    print(name, tier, "four previews matched", job, flush=True)


if __name__ == "__main__":
    import argparse
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("surface", choices=[*SURFACES, "all"])
    p.add_argument("--port", type=int, default=8188)
    p.add_argument("--tier", choices=TIERS, default="mobile")
    args = p.parse_args()
    for name in SURFACES if args.surface == "all" else [args.surface]:
        run(name, args.tier, args.port)
