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

    def test_binary_image_signatures(self):
        from io import BytesIO
        from PIL import Image

        payloads = {}
        for kind in ("png", "jpeg"):
            buf = BytesIO()
            Image.new("RGB", (2, 2)).save(buf, kind)
            payloads[kind] = buf.getvalue()
        generic = "application/octet-stream"
        for kind, data in payloads.items():
            mime = "image/" + kind
            self.assertFalse(matches_type(generic, mime))
            self.assertTrue(matches_type(generic, mime, data))
            with patch("comfy.request.urlopen") as urlopen:
                response = urlopen.return_value.__enter__.return_value
                response.headers.get_content_type.return_value = generic
                response.read.return_value = data
                self.assertEqual(Client()._get("/view", binary=mime), data)
                for bad in (b"<html>", data[1:], data[:-1],
                            payloads["jpeg" if kind == "png" else "png"]):
                    response.read.return_value = bad
                    with self.assertRaises(ComfyError):
                        Client()._get("/view", binary=mime)
