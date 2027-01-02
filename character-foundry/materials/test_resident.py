from unittest import TestCase
from copy import deepcopy
from spec import CATALOG, MAPS, RESIDENT_MAPS, audit


class BudgetTest(TestCase):
    def test_bake_only_height(self):
        self.assertEqual(RESIDENT_MAPS, MAPS.keys()-{"height"})
        audit(CATALOG)
        for tier in CATALOG["tiers"]:
            changed = deepcopy(CATALOG)
            changed["tiers"][tier]["limitMiB"] -= 1
            with self.assertRaisesRegex(ValueError, "texture memory"):
                audit(changed)
