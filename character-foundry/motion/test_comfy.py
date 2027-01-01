import unittest

from comfy import validate


class WorkflowChecks(unittest.TestCase):
    def setUp(self):
        self.registry = {
            "Load": {"input": {"required": {"file": ["COMBO", {"options": ["clip"]}]}},
                     "output": ["VIDEO"]},
            "Read": {"input": {"required": {"video": ["VIDEO"]}}, "output": ["IMAGE"]}
        }
        self.graph = {
            "1": {"class_type": "Load", "inputs": {"file": "clip"}},
            "2": {"class_type": "Read", "inputs": {"video": ["1", 0]}}
        }

    def test_valid_and_missing_assets(self):
        self.assertEqual(validate(self.graph, self.registry), [])
        self.graph["1"]["inputs"]["file"] = "absent"
        self.assertIn("unavailable", validate(self.graph, self.registry)[0])

    def test_invalid_links(self):
        for link in [["3", 0], ["1", -1], ["1", 2]]:
            self.graph["2"]["inputs"]["video"] = link
            self.assertTrue(validate(self.graph, self.registry))
        self.graph["2"]["inputs"]["video"] = ["2", 0]
        with self.assertRaises(ValueError):
            validate(self.graph, self.registry)
