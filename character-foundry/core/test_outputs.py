from unittest import TestCase
from unittest.mock import patch
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import TimeoutExpired
from comfy import Client, ComfyError, matches_type
from check_teams import run_suite


class OutputTests(TestCase):
    def test_timeout(self):
        with patch("check_teams.subprocess.run", side_effect=TimeoutExpired("test",180)):
            self.assertEqual(run_suite("fixture", ["test"]).returncode, 124)

    def test_media(self):
        self.assertTrue(matches_type("image/JPG; charset=binary", "image/jpeg"))
        self.assertFalse(matches_type("text/html", "image/png"))
        client = Client()
        with TemporaryDirectory() as d:
            for key in ["videos", "gifs"]:
                item = {1:{key:[dict(filename="test.gif", type="output")]}}
                with patch.object(client, "_get", return_value=b"GIF89a123;"):
                    self.assertEqual(len(client.retrieve(item, Path(d)/key)), 1)
            for value in ["null", "false", "0", '"x"']:
                with self.assertRaises(ComfyError):
                    client.retrieve({1:{"text":[value,"{}"]}}, Path(d)/"bad")
            with self.assertRaises(ComfyError):
                client.retrieve({1:{"text":["{}"]}}, Path(d)/"bad", expect_image=True)
