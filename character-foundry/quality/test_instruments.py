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

    @unittest.skipUnless(importlib.util.find_spec("PIL"), "Pillow unavailable")
    def test_capture_health(self):
        from gallery import gallery_entry, ANGLES
        from PIL import Image
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            row = dict(id=12, revision="demo", name="fixture", tab="sample")
            (folder/"12.json").write_text(json.dumps(row))
            for view in ANGLES:
                image = Image.new("RGBA", (128, 128))
                if view != "front":
                    image.paste("white", (0 if view == "side" else 4, 4, 40, 40))
                image.save(folder/f"12-{view}.png")
            frames, flags = gallery_entry(folder, 12, "demo", row)
            self.assertEqual(len(frames), 4)
            self.assertEqual([f[0] for f in flags], ["reject", "warning"])
            with self.assertRaises(ValueError):
                gallery_entry(folder, 12, "other", row)

    def test_scoped_oar_warning(self):
        from production import oar_contact
        text = ("Checking village-oars\n"
                "  rendered pad gap -1.58 to -0.14 mm, rendered seat offset 1.63 mm\n"
                "Checking another\n")
        row = dict(name="Oarsman", tab="Village")
        self.assertEqual(oar_contact(text, row)["status"], "warning")
        self.assertEqual(oar_contact(text.replace("-1.58", "-2.30"), row)["status"], "reject")
        self.assertIsNone(oar_contact(text, dict(row, tab="Uni")))
        self.assertIsNone(oar_contact(text.replace("village-oars", "other"), row))

    @unittest.skipUnless(importlib.util.find_spec("cv2"), "OpenCV unavailable")
    def test_camera_pin(self):
        from visual import run
        with tempfile.TemporaryDirectory() as tmp:
            first, second = Path(tmp)/"one", Path(tmp)/"two"
            for folder, pin in ((first, "0"*64), (second, "1"*64)):
                folder.mkdir()
                data = dict(id=5, name="fixture", tab="example", revision="abc", probe=pin)
                (folder/"5.json").write_text(json.dumps(data))
            with self.assertRaisesRegex(ValueError, "Camera"):
                run(first, second, Path(tmp), 5)
