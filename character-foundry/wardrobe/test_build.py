from hashlib import sha256
import json
from pathlib import Path
import tempfile
import unittest

from build import record
from folds import export


class Handoff(unittest.TestCase):
    def test_content_and_no_overwrite(self):
        with tempfile.TemporaryDirectory() as root:
            blob = export(True)
            args = Path(root), "accessory-study", "bow-tie", "v003", blob, dict(checks={})
            path = record(*args)
            manifest = json.loads(path.read_text())
            self.assertEqual(path.stem, "accessory-study-wardrobe-bow-tie-v003")
            self.assertEqual(manifest["stage"], "experiment")
            self.assertEqual(manifest["sha256"], sha256(blob).hexdigest())
            self.assertEqual((path.parent/manifest["file"]).read_bytes(), blob)
            self.assertTrue(all(check["result"] == "untested" for check in manifest["checks"].values()))
            with self.assertRaises(FileExistsError):
                record(*args)
            for key in ("Bad name", "../out"):
                with self.assertRaises(ValueError):
                    record(Path(root), key, "bow", "v001", blob, {})


if __name__ == "__main__":
    unittest.main()
