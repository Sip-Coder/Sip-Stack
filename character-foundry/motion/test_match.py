import unittest

from match import search


class SearchTest(unittest.TestCase):
    def setUp(self):
        self.take = dict(fps=10, points={
            'root': [[0, 1, i/10] for i in range(40)],
            'foot': [[0, 0, i/10 + .02*(i % 10)] for i in range(40)]
        }, contacts={'foot': [i % 10 < 5 for i in range(40)]})

    def test_phase_and_exclusion(self):
        matches = search(self.take, 4, root='root')
        self.assertEqual(sorted(m['frame'] for m in matches), [14, 24])
        self.assertLess(matches[0]['score'], 1e-10)

    def test_custom_path(self):
        stationary = search(self.take, 4, [(0, 0)]*3, 'root')
        self.assertGreater(stationary[0]['trajectory_m'], .4)

    def test_never_falls_back_to_wrong_contact(self):
        self.take['contacts']['foot'][10:] = [False]*30
        self.assertEqual(search(self.take, 4, root='root'), [])
        with self.assertRaises(ValueError):
            search(self.take, 39, root='root')
