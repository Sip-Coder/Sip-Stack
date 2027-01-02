import tempfile
from pathlib import Path
from unittest import TestCase
from unittest.mock import patch
import capture


class CaptureTest(TestCase):
    def test_check_revision_before_and_after(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(capture, "source_revision", return_value="abc") as revision, patch.object(capture, "sync_playwright") as pw:
            folder = Path(tmp)/"out"
            browser = pw.return_value.__enter__.return_value.chromium.launch.return_value
            browser.version = "test"
            browser.new_page.return_value.evaluate.side_effect = ["170", {"images": {}, "name": "Roma"}]
            with patch("sys.argv", ["capture", str(folder), "1"]):
                capture.main()
            self.assertTrue((folder/"1.json").exists())
            self.assertEqual([call.args for call in revision.call_args_list], [(None,), ("abc",)])
