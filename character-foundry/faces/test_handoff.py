import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from handoff import HERE, package, verified_clip
from performance import make


class Handoff(unittest.TestCase):
    def test_reject_stale_take_and_receipt(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            take = root/"Roma.json"
            take.write_text(json.dumps(make("Roma")))
            graph = json.loads((HERE/"workflows/rehearsal.api.json").read_text())
            graph["1"]["inputs"]["subject"] = "Roma"
            receipt = {"job": "example",
                       "sha256": hashlib.sha256(take.read_bytes()).hexdigest(),
                       "graph": hashlib.sha256(json.dumps(graph, sort_keys=True).encode()).hexdigest()}
            self.assertEqual(verified_clip("Roma", root, receipt), (take.read_bytes(), graph))
            with self.assertRaises(ValueError):
                verified_clip("Roma", root, dict(receipt, graph="wrong"))
            take.write_text(json.dumps(make("Sippy")))
            with self.assertRaises(ValueError):
                verified_clip("Roma", root, receipt)

    def test_reject_missing_provenance(self):
        with self.assertRaises(ValueError):
            package(None, None, "latest", {})
        with self.assertRaises(ValueError):
            package(None, None, "v001", {"repository": "main"})
