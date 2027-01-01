import unittest
from inventory import validate_nodes


class Inventory(unittest.TestCase):
    def test_nested_combo(self):
        def combo(name, children):
            return ["COMFY_DYNAMICCOMBO_V3", {"options": [
                {"key": name, "inputs": {"required": children}}]}]
        registry = {"SaveVideo": {"input": {"required": {
            "format": combo("auto", {"codec": combo("auto", {})})}}}}
        node = {"class_type": "SaveVideo", "inputs": {"format": "auto", "codec": "auto"}}
        self.assertEqual(validate_nodes({"4": node}, registry), [])
        node["inputs"]["codec"] = "bad"
        self.assertTrue(validate_nodes({"4": node}, registry))
        del node["inputs"]["codec"]
        self.assertTrue(validate_nodes({"4": node}, registry))
