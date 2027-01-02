import hashlib
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock

from comfy import Client, ComfyError
from gate import validate
from jsonschema import ValidationError


class Foundry(unittest.TestCase):
    def test_media(self):
        self.client._get.return_value = b"\0\0\0\x18ftypisom" + bytes(12)
        out = {"1": {"images": [{"type": "input", "filename": "input.mp4"}]},
               "4": {"images": [{"type": "output", "filename": "../clip.mp4"}]}}
        with self.assertRaises(ComfyError):
            self.client.retrieve(out, self.root / "truncated")
        self.client._get.return_value += bytes.fromhex("000000096d6f6f7600000000096d64617400")
        result = self.client.retrieve(out, self.root / "new")
        self.assertEqual(len(result), 1)
        self.assertEqual(result[0]["node"], "4")
        self.assertEqual(result[0]["file"], "asset-000.mp4")
        self.client._get.return_value = b"invalid"
        with self.assertRaises(ComfyError):
            self.client.retrieve(out, self.root / "bad")

    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.client = Client()
        self.client._get = Mock()
        self.graph = json.loads(Path(__file__).with_name("smoke.api.json").read_text())

    def test_submission(self):
        with self.assertRaises(ValueError):
            self.client.submit({"nodes": []})
        self.client._get.return_value = {"node_errors": {"2": "invalid"}}
        with self.assertRaises(ComfyError):
            self.client.submit(self.graph)
        self.client._get.assert_called_once()

    def test_wait(self):
        self.client._get.side_effect = [{}, {"x": {"status": {"completed": True,
                                         "status_str": "success"}, "outputs": {"2": {}}}}]
        self.assertEqual(self.client.wait("x", interval=0), {"2": {}})
        with self.assertRaises(TimeoutError):
            self.client.wait("x", 0)
        self.client._get.side_effect = None
        self.client._get.return_value = {"x": {"status": {"status_str": "error"}}}
        with self.assertRaises(ComfyError):
            self.client.wait("x")

    def test_corrupt(self):
        self.client._get.return_value = b"html"
        with self.assertRaises(ComfyError):
            self.client.retrieve({"2": {"images": [{"filename": "../bad.png",
                                  "type": "output"}]}}, self.root / "new")
        self.assertFalse((self.root / "bad.png").exists())

    def test_gate(self):
        path = self.root / "manifest.json"
        file = self.root / "fixture-hands-mesh-v001.bin"
        file.write_bytes(b"fixture")
        checks = {k: dict(result="pass", evidence="unit test fixture")
                  for k in "identity geometry motion materials mobile rights human".split()}
        data = dict(schema=1, character="fixture", department="hands", kind="mesh",
                    version="v001", file=file.name, stage="candidate", source="unit test",
                    license="internal", checks=checks, sha256=hashlib.sha256(b"fixture").hexdigest())
        path.write_text(json.dumps(data))
        self.assertEqual(validate(path), file.stem)
        for change in [dict(stage="experiment"), dict(license="pending"), dict(file="../bad"),
                       dict(sha256="0"*64), dict(checks={}),
                       dict(checks={**checks,"motion":dict(result="untested",evidence="pending")})]:
            path.write_text(json.dumps({**data, **change}))
            with self.assertRaises((ValueError, ValidationError)):
                validate(path)

    def test_reports(self):
        out = self.root / "reports"
        receipt = self.client.retrieve({"2": {"text": ['{"subject":"Roma"}']}}, out)
        self.assertEqual(json.loads((out / receipt[0]["file"]).read_text()), {"subject":"Roma"})
        self.assertEqual(receipt[0]["node"], "2")
        for bad in ["{", '{"x":NaN}', "3"]:
            with self.assertRaises(ComfyError):
                self.client.retrieve({"2": {"text": [bad]}}, self.root / "invalid")
