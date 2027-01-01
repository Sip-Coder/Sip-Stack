import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from body import Build
from conditioning import coco18, from_detector, project, write_control


class Controls(unittest.TestCase):
    def test_anatomical_sides_and_reserved_slots(self):
        points = project(Build().rest())
        slots = coco18(points)
        self.assertEqual(len(slots), 18)
        self.assertLess(slots[2][0], slots[5][0])
        self.assertEqual(slots[1][0], 256)
        self.assertEqual(slots[4], points["right_wrist"])
        for i in (0, 14, 15, 16, 17):
            self.assertEqual(slots[i], (0, 0, 0))

    def test_view_and_clipping(self):
        pose = Build().rest()
        front, side = project(pose), project(pose, yaw=90)
        self.assertEqual(side["left_hip"][0], side["right_hip"][0])
        self.assertGreater(front["right_ankle"][1], front["right_knee"][1])
        with self.assertRaises(ValueError):
            project(pose, height_m=1.)

    def test_detector_indices(self):
        for layout, count, left_ankle, right_wrist in (
                ("coco17", 17, 15, 10), ("dwpose133", 133, 15, 10),
                ("body25", 25, 14, 4), ("openpose18", 18, 13, 4)):
            points = [(i, i+30, .8) for i in range(count)]
            data = dict(layout=layout, width=256, height=256, points=points)
            result = from_detector(data)
            self.assertEqual(result["left_ankle"], points[left_ankle])
            self.assertEqual(result["right_wrist"], points[right_wrist])
            self.assertEqual(len(result), 12)

    def test_mediapipe_visibility(self):
        points = [dict(x=.6, y=.25, visibility=.9) for _ in range(33)]
        points[12] = dict(x=.7, y=.4, visibility=.1)
        points[25] = dict(x=-.1, y=.25, visibility=.9)
        result = from_detector(dict(layout="mediapipe33", width=500, height=800, points=points))
        self.assertEqual(result["left_shoulder"], (300, 200, .9))
        self.assertNotIn("right_shoulder", result)
        self.assertNotIn("left_knee", result)
        self.assertFalse(coco18(result)[1][2])

    def test_render(self):
        from PIL import Image
        with TemporaryDirectory(dir=".") as path:
            out = Path(path)/"control"
            with self.assertRaises(ValueError):
                write_control({}, out)
            points = project(Build().rest())
            write_control(points, out)
            with Image.open(out/"body.png") as image:
                self.assertEqual(image.size, (512, 768))
                self.assertEqual(image.getpixel((0, 0)), (0, 0, 0))
                self.assertIsNotNone(image.getbbox())
            data = json.loads((out/"body.json").read_text())
            self.assertEqual(len(data["people"][0]["pose_keypoints_2d"]), 54)
            with self.assertRaises(FileExistsError):
                write_control(points, out)

    def test_api_wiring(self):
        graph = json.loads(Path(__file__).with_name("control.api.json").read_text())
        self.assertEqual(graph["6"]["inputs"]["image"], ["1", 0])
        self.assertEqual(graph["8"]["inputs"]["positive"], ["6", 0])
        self.assertEqual(graph["8"]["inputs"]["negative"], ["6", 1])
        self.assertTrue(graph["2"]["inputs"]["ckpt_name"].startswith("REPLACE-"))
        for key, node in graph.items():
            for value in node["inputs"].values():
                if isinstance(value, list):
                    self.assertIn(value[0], graph)
                    self.assertLess(int(value[0]), int(key))

    def test_preflight(self):
        from preflight import check
        spec = {"Read": {"input": {"required": {"asset": [["a.png"]]}}, "output": ["IMAGE"]},
                "Write": {"input": {"required": {"image": ["IMAGE"]}}}}
        graph = {"1": {"class_type": "Read", "inputs": {"asset": "a.png"}},
                 "2": {"class_type": "Write", "inputs": {"image": ["1", 0]}}}
        self.assertFalse(check(graph, spec))
        spec["Read"]["output"] = ["MASK"]
        with self.assertRaises(ValueError):
            check(graph, spec)
        graph["2"]["inputs"] = {}
        with self.assertRaises(ValueError):
            check(graph, spec)
