import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from importlib.util import find_spec

from body import Build
from pipeline import run


@unittest.skipUnless(find_spec("PIL"), "Optional Pillow export")
class PipelineTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory(dir=".")
        self.addCleanup(temp.cleanup)
        root = Path(temp.name)
        self.target = root/"take"
        clip = root/"stand.json"
        clip.write_text(json.dumps(dict(schema="sip-body/1", task="stand", frames=[
            dict(pose=Build().rest(), t=i/30) for i in range(10)])))
        self.args = (clip, Path(__file__).with_name("compact-build.json"), self.target,
                     "fixture-compact", "v001", "synthetic", "internal test")

    def test_complete(self):
        run(*self.args)
        files = list(self.target.glob("*.manifest.json"))
        self.assertEqual(len(files), 7)
        for path in files:
            manifest = json.loads(path.read_text())
            self.assertEqual(manifest["stage"], "experiment")
            content = (self.target/manifest["file"]).read_bytes()
            self.assertEqual(hashlib.sha256(content).hexdigest(), manifest["sha256"])
        with self.assertRaises(FileExistsError):
            run(*self.args)

    def test_fails_closed(self):
        with self.assertRaises(ValueError):
            run(*self.args, frame=-1)
        with patch("pipeline.make_rig", side_effect=RuntimeError("bad rig")):
            with self.assertRaisesRegex(RuntimeError, "bad rig"):
                run(*self.args, blender=True)
        self.assertFalse(self.target.exists())
