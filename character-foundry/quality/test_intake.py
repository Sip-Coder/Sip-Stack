import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

from intake import digest, handoff, local, replay, rights


class IntakeTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = Path(tmp.name)

    def fixture(self, name, content="fixture"):
        path = self.folder / name
        path.write_text(content)
        return dict(file=name, sha256=digest(path))

    def test_denied_terms_and_path_escape(self):
        for item in ("Unknown", "CC-BY-NC-4.0", "research only", "NonCommercial", "NOASSERTION"):
            with self.assertRaises(ValueError):
                rights(item)
        with self.assertRaises(ValueError):
            local(self.folder, str(Path(__file__).resolve()))

    @unittest.skipUnless(importlib.util.find_spec("jsonschema"), "Cloud 01 gate requires jsonschema")
    def test_manifest(self):
        names = "identity geometry motion materials mobile rights human".split()
        checks = {k: self.fixture(k+".txt") for k in names}
        item = self.fixture("fixture-001-quality-probe-v001.bin")
        data = dict(**item, schema=1, character="fixture-001", department="quality", kind="probe",
                    version="v001", source="synthetic:test", license="CC0-1.0", stage="candidate",
                    checks={k: dict(result="pass", evidence=v["file"]) for k, v in checks.items()})
        self.fixture("manifest.json", json.dumps(data))
        manifest = self.folder / "manifest.json"
        source = dict(**self.fixture("source.txt"), license="CC0-1.0", terms=self.fixture("terms.txt"),
                      commercial=True, credit="fixture", origin="synthetic:test")
        record = dict(revision="a"*40, manifest_sha256=digest(manifest), inputs=[source],
                      character=data["character"], source=data["source"], checks=checks)
        self.fixture("ledger.json", json.dumps(record))
        ledger = self.folder / "ledger.json"
        self.assertEqual(handoff(manifest, ledger)["status"], "human-review")
        source["commercial"] = False
        ledger.write_text(json.dumps(record))
        with self.assertRaises(ValueError):
            handoff(manifest, ledger)

    @unittest.skipUnless(importlib.util.find_spec("PIL"), "Pillow unavailable")
    def test_receipts(self):
        from PIL import Image
        graph = self.folder / "api.json"
        graph.write_text('{"1":{"class_type":"EmptyImage","inputs":{}}}')
        runs = [self.folder / str(n) for n in range(2)]
        for run in runs:
            run.mkdir()
            file = run / "output.png"
            Image.new("RGB", (8, 8), "white").save(file)
            receipt = dict(job=run.name, workflow_sha256=digest(graph),
                           assets=[dict(file=file.name, sha256=digest(file))])
            (run / "receipt.json").write_text(json.dumps(receipt))
        self.assertEqual(replay(graph, runs)["status"], "human-review")
        with self.assertRaises(ValueError):
            replay(graph, [runs[0]]*2)
        Image.new("RGB", (8, 8), "black").save(file)
        with self.assertRaises(ValueError):
            replay(graph, runs)
        receipt["assets"][0]["sha256"] = digest(file)
        (runs[1] / "receipt.json").write_text(json.dumps(receipt))
        with self.assertRaises(ValueError):
            replay(graph, runs)
        graph.write_text('{"1":{"class_type":"Sampler","inputs":{"seed":-1}}}')
        with self.assertRaises(ValueError):
            replay(graph, runs)
