import unittest

from acting import direct, follow


class DirectionTest(unittest.TestCase):
    def setUp(self):
        self.take = dict(fps=30, points={k: [[x, 1., 0.]]*210 for k, x in
                         [('armL', .2), ('armR', -.2), ('handL', .3), ('handR', -.3)]})

    def test_seekable(self):
        cues = direct(self.take, 'welcome')
        self.assertEqual(cues, direct(self.take, 'welcome'))
        self.assertEqual(len(cues), 210)
        self.assertTrue(all(0 <= c['face']['studioBlink'] <= 1 for c in cues))
        self.assertGreater(cues[30]['head'][1], 0)
        self.assertLess(cues[90]['head'][1], 0)
        self.assertEqual(cues[-1]['face']['gazeX'], 0)

    def test_emotion_and_timing(self):
        a, b = (direct(self.take, mood) for mood in ('welcome', 'weary'))
        self.assertGreater(a[162]['face']['smile'], b[162]['face']['smile'])
        self.assertGreater(a[-1]['face']['smile'], b[-1]['face']['smile'])
        with self.assertRaises(ValueError):
            direct(dict(self.take, fps=60), 'welcome')

    def test_damped_response(self):
        state = follow(0, 0, 1, .1, 10)
        sub = follow(*state, 1, .1, 10)
        for a, b in zip(sub, follow(0, 0, 1, .2, 10)):
            self.assertAlmostEqual(a, b)
