"""The release CLI must distinguish bad evidence from physical rejections."""
import json
import unittest
from validate import SCENES, verdict


class TestVerdict(unittest.TestCase):
    def setUp(self):
        self.rows = [dict(scene=name, ok=True) for name in SCENES]
        self.campus = self.rows[1]
        self.campus.update(surface='triangles', reports={
            edition+'/'+prop: dict(ok=True)
            for prop in ('apple', 'spoon') for edition in ('Uni', 'Sip Academy')
        })

    def lines(self):
        return [json.dumps(row) for row in self.rows]

    def test_both_editions_are_required(self):
        self.assertEqual(sum(verdict(self.lines(), 0).values()), 6)
        self.campus['reports']['Sip Academy/apple']['ok'] = False
        self.campus['ok'] = False
        self.assertFalse(verdict(self.lines(), 1)['apple'])
        with self.assertRaises(ValueError):
            verdict(self.lines(), 0)

    def test_missing_or_proxy_evidence_cannot_pass(self):
        with self.assertRaises(ValueError):
            verdict(self.lines()[:-1], 1)
        self.campus['surface'] = 'proxy'
        with self.assertRaises(ValueError):
            verdict(self.lines(), 0)

    def test_partial_gate_cannot_pass(self):
        self.campus['ok'] = False
        with self.assertRaises(ValueError):
            verdict(self.lines(), 1)


if __name__ == '__main__':
    unittest.main()
