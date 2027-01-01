import json
from pathlib import Path
import tempfile
import unittest

import audit
from policy import POLICY, evaluate


class QualityTests(unittest.TestCase):
    def test_catalog(self):
        report = audit.build("fixture")
        self.assertEqual(len(report["cards"]), 576)
        self.assertGreaterEqual(len(report["production"]["checks"]), 35)
        self.assertTrue(all(c["verified"] == 0 for c in report["cards"]))
        self.assertFalse(report["production"]["complete"])

    def test_no_implicit_pass(self):
        for category, (count, rules) in POLICY.items():
            sample = {"samples": count, "metrics": dict.fromkeys(rules, 0)}
            if count > 1:
                self.assertEqual(evaluate(category, {**sample, "samples": 1})[0], "partial")
            sample["metrics"][next(iter(rules))] = 99999
            self.assertEqual(evaluate(category, sample)[0], "reject")
        for value in (-1, float("nan"), True, "0"):
            with self.assertRaises(ValueError):
                evaluate("contact", {"samples": 100, "metrics": {"gap_mm": value}})

    def test_evidence_binding(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            proof = folder / "run.log"
            row = audit.inventory()[0]
            info = dict(id=0, revision="abc", name=row["name"], tab=row["tab"])
            metrics = dict(slip_mm=0, penetration_mm=0, gap_mm=0)
            points = [dict(i=i, **metrics) for i in range(60)]
            proof.write_text(json.dumps(dict(**info, samples=points)))
            sample = dict(artifact="run.log", sha256=audit.digest(proof), samples=60,
                          metrics=dict(slip_mm=0, penetration_mm=0, gap_mm=0))
            (folder / "0.json").write_text(json.dumps(dict(**info, observations={"contact": sample})))
            self.assertEqual(audit.assess(0, row, "abc", evidence=folder)["verified"], 1)
            with self.assertRaises(ValueError):
                audit.assess(0, row, "other", evidence=folder)
            with self.assertRaises(ValueError):
                audit.assess(0, row, "abc", evidence=[folder, folder])
            points[-1]["slip_mm"] = 10
            proof.write_text(json.dumps(dict(**info, samples=points)))
            with self.assertRaises(ValueError):
                audit.verify_observations(proof, "contact", sample, 0, row, "abc")
            points[-1] = points[0]
            proof.write_text(json.dumps(dict(**info, samples=points)))
            with self.assertRaises(ValueError):
                audit.verify_observations(proof, "contact", sample, 0, row, "abc")
            proof.write_text("changed")
            with self.assertRaises(ValueError):
                audit.assess(0, row, "abc", evidence=folder)

    def test_gate(self):
        log = "one {'status': 'pass', 'seconds': 1}"
        self.assertFalse(audit.gate_results(["one", "two"], log, 0)["complete"])
        self.assertFalse(audit.gate_results(["one"], log, 1)["complete"])
        self.assertTrue(audit.gate_results(["one"], log, 0)["complete"])
        with self.assertRaises(ValueError):
            audit.gate_results(["one"], log + "\n" + log, 0)


if __name__ == "__main__":
    unittest.main()


class ProvenanceTests(unittest.TestCase):
    def test_alias_scope(self):
        from lineage import identity_flags
        index = dict(appearances=[dict(name=k, primary=p) for k, p in
                                  [("A","a.drc"), ("B","b.drc"), ("C","c.drc"), ("D","d.js")]],
                     assets={k: dict(sha256=v) for k, v in
                             [("a.drc","1"),("b.drc","1"),("c.drc","2"),("d.js","1")]},
                     portrait_groups=[[0,1,2,3]])
        self.assertEqual(identity_flags(index), {0: [1], 1: [0]})
        index["appearances"][1]["name"] = "A"
        self.assertEqual(identity_flags(index), {})


class ReleaseTests(unittest.TestCase):
    def test_unmeasured_catalog_never_clears(self):
        from run import release_blockers
        report = audit.build("fixture")
        self.assertEqual(len(release_blockers(report)), 2)
        report["production"]["complete"] = True
        self.assertEqual(release_blockers(report), ["Unverified categories or unresolved reviews"])
        report["cards"].pop()
        self.assertIn("Catalog coverage incomplete", release_blockers(report))


class ProductionMappingTests(unittest.TestCase):
    def test_individual_binding(self):
        from production import scoped_results
        rows = audit.inventory()
        log = ('Checking visitors\n{"id":1,"frames":232,"gap":0}\n'
               "visitors {'status': 'pass', 'seconds': 1}\n")
        evidence = scoped_results(rows, log, {"visitors": {"status": "pass"}})
        self.assertEqual(list(evidence), [132])
        self.assertEqual(evidence[132][0]["readings"]["frames"], 232)
        self.assertEqual(scoped_results(rows, log, {"visitors": "untested"}), {})
        self.assertEqual(scoped_results(rows, log, {"visitors": {"status": "fail"}}), {})
        with self.assertRaises(ValueError):
            scoped_results(rows, log.replace('"id":1', '"id":0'), {"visitors": {"status": "pass"}})


class SnapshotTests(unittest.TestCase):
    def test_snapshot(self):
        import csv
        from snapshot import freeze, field
        report = audit.build("fixture")
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)/"run"
            freeze(report, folder)
            with (folder/"scorecards.csv").open(newline="") as stream:
                cards = list(csv.DictReader(stream))
            self.assertEqual(len(cards), 576)
            self.assertTrue(all(c["verified"] == "0" and not c["triangles"] for c in cards))
            self.assertEqual(field("=1"), "'=1")
            report["cards"].pop()
            with self.assertRaises(ValueError):
                freeze(report, folder)
