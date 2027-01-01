import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from zipfile import ZipFile

import handoff
import tiles
from spec import CATALOG, ROOT


class Handoff(unittest.TestCase):
    def test_package(self):
        (ROOT / ".lab").mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(dir=ROOT / ".lab") as work, \
                patch.object(tiles, "ROOT", Path(work)), patch.object(handoff, "ROOT", Path(work)):
            actor = "Hummin"
            slots = CATALOG["benchmarks"][actor]
            for name in set(slots.values()):
                tiles.write(name, "mobile")
            file = handoff.package(actor, "mobile")
            meta = json.loads(file.read_text())
            archive = file.parent / meta["file"]
            self.assertEqual(meta["sha256"], tiles.digest(archive))
            self.assertEqual(meta["stage"], "experiment")
            self.assertEqual(meta["checks"]["mobile"]["result"], "untested")
            self.assertEqual(meta["checks"]["rights"]["result"], "untested")
            with ZipFile(archive) as z:
                self.assertEqual(json.loads(z.read("slots.json")), slots)
                self.assertIsNone(z.testzip())
                self.assertEqual(len(z.namelist()), 1 + 5 * len(set(slots.values())))
            with self.assertRaises(FileExistsError):
                handoff.package(actor, "mobile")
            with self.assertRaises(ValueError):
                handoff.package(actor, "mobile", version="../other")
