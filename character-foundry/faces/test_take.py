import unittest

try:
    from check_take import flags
except ModuleNotFoundError as exc:
    if exc.name not in {"numpy", "PIL"}:
        raise
    flags = None


@unittest.skipIf(flags is None, "capture checks need NumPy and Pillow")
class SurfaceTests(unittest.TestCase):
    def test_flags(self):
        rest = dict(cheek_widening_pct=.8, jaw_drift_pct=.5, cheek_forward_mm=1.2,
                    peak_lip_step_mm=.62, peak_lip_accel_mm_per_tick2=.15,
                    seam_mm=0., seam_rgb_rms=0., lip_range_mm=6.,
                    mouth_width_range_mm=2., closures=2, repeated=4, repeat_failures=0)
        self.assertFalse(flags(rest))
        for k, v in dict(cheek_widening_pct=4., jaw_drift_pct=6., cheek_forward_mm=3.2,
                         peak_lip_step_mm=1.38, peak_lip_accel_mm_per_tick2=.28,
                         seam_mm=.1, seam_rgb_rms=1., lip_range_mm=.4,
                         mouth_width_range_mm=.5, closures=1, repeat_failures=1).items():
            with self.subTest(metric=k):
                self.assertTrue(flags({**rest, k:v}))
