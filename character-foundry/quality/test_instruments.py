"""Optional instrument tests. Missing executables count as skipped, never passed."""
import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

from visual import compare
from policy import evaluate


class InstrumentTests(unittest.TestCase):
    @unittest.skipUnless(importlib.util.find_spec("cv2"), "OpenCV unavailable")
    def test_visual(self):
        import numpy as np
        frame = np.zeros((128, 128, 4), np.uint8)
        frame[12:105, 20:92] = [40, 90, 140, 255]
        same = compare(frame, frame)
        self.assertEqual(same["ssim_loss"], 0)
        self.assertEqual(same["silhouette_loss"], 0)
        broken = frame.copy()
        broken[12:55] = 0
        result = compare(frame, broken)
        sample = dict(samples=4, metrics={k: result[k] for k in ("ssim_loss", "silhouette_loss")})
        self.assertEqual(evaluate("views", sample)[0], "reject")
        recolored = frame.copy()
        recolored[:, :, :3] = 240
        self.assertGreater(compare(frame, recolored)["ssim_loss"], .1)
        with self.assertRaises(ValueError):
            compare(frame, np.zeros_like(frame))
        with self.assertRaises(ValueError):
            compare(frame, frame[1:])

    @unittest.skipUnless(shutil.which("blender"), "Blender unavailable")
    def test_blender(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "result.json"
            subprocess.run(["blender", "-b", "-t", "1", "--factory-startup", "--disable-autoexec",
                            "--python-exit-code", "1", "-P", "blender_probe.py", "--",
                            "fixtures/meshes.json", str(path)], check=True, timeout=60,
                           stdout=subprocess.DEVNULL, cwd=Path(__file__).parent)
            results = json.loads(path.read_text())["results"]
            self.assertEqual(results["closed"]["status"], "measured")
            self.assertEqual(results["cloth"]["status"], "review")
            for name in ("missing-face", "bad-index", "flat"):
                self.assertEqual(results[name]["status"], "reject")
