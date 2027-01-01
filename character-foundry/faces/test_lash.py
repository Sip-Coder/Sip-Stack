import unittest

from lash import backtrack


class Lash(unittest.TestCase):
    def test_edge_reversal(self):
        self.assertEqual(backtrack([15, 50, 70, 70, 60, 20]), 0)
        self.assertEqual(backtrack([15, 58, 86, 71, 71, 72, 80, 63, 14]), 8)
