"""Foundry QA v1. A point means one complete, evidenced category."""
from math import isfinite

# Each tuple is (minimum observations, advisory ceiling, rejection ceiling).
# Measures are nonnegative worst-case values, never means across characters.
POLICY = {
    "anatomy": (12, {"landmark_error_pct": (3, 6), "impossible_joints": (0, 0)}),
    "mesh": (1, {"invalid_elements": (0, 0), "missing_parts": (0, 0),
                 "unexpected_open_edges": (0, 0)}),
    "joints": (24, {"gap_mm": (0.5, 2), "length_change_pct": (1, 3)}),
    "hands": (24, {"broken_digits": (0, 0), "joint_limit_excess_deg": (3, 10)}),
    "identity": (3, {"aligned_landmark_error_pct": (3, 6), "missing_features": (0, 0)}),
    "clothing": (24, {"exposed_penetration_mm": (0.5, 2)}),
    "contact": (24, {"slip_mm": (1, 3), "penetration_mm": (0.5, 2), "gap_mm": (1, 3)}),
    "motion": (60, {"seek_error_mm": (0.1, 1), "loop_jump_mm": (1, 5),
                    "unexplained_spikes": (0, 0)}),
    "materials": (1, {"invalid_channels": (0, 0), "missing_maps": (0, 0),
                      "reference_delta_e": (3, 8)}),
    "views": (4, {"ssim_loss": (.02, .10), "silhouette_loss": (.02, .08)}),
    "mobile": (120, {"p95_ms": (25, 33.34), "context_losses": (0, 0)}),
    "gpu": (1, {"peak_mib": (48, 96), "texture_edge_px": (2048, 4096)}),
    "workflow": (2, {"unpinned_inputs": (0, 0), "output_mismatches": (0, 0)}),
    "rights": (1, {"missing_sources": (0, 0), "unlicensed_assets": (0, 0),
                   "commercial_restrictions": (0, 0)}),
}

HUMAN = {"anatomy", "identity", "hands", "clothing", "materials", "views", "rights"}
ORDER = ("reject", "warning", "review", "partial", "untested", "pass")


def number(value):
    return type(value) in (int, float) and isfinite(value) and value >= 0


def evaluate(category, sample):
    minimum, rules = POLICY[category]
    count = sample.get("samples")
    metrics = sample.get("metrics")
    if type(count) is not int or count < 1 or not isinstance(metrics, dict):
        raise ValueError("Invalid observation")
    if not metrics or not metrics.keys() <= rules.keys() or not all(map(number, metrics.values())):
        raise ValueError("Unknown or invalid metric")
    issues = []
    for key, value in metrics.items():
        warn, reject = rules[key]
        if value > warn:
            issues.append(("reject" if value > reject else "warning", key, value))
    if issues:
        return min((i[0] for i in issues), key=ORDER.index), issues
    if count < minimum or metrics.keys() != rules.keys():
        return "partial", []
    return ("review" if category in HUMAN else "pass"), []


def screen(m):
    """Visible draw data at t=0 cannot establish semantic completeness or VRAM."""
    findings = []
    if m["invalid"] or not m["triangles"] or not m["meshes"]:
        findings.append(("reject", "mesh", "invalid or empty draw", m["invalid"]))
    if m["badMaterials"]:
        findings.append(("reject", "materials", "invalid PBR ranges", m["badMaterials"]))
    estimated = (m["geometryBytes"] + m["textureBytes"]) / 2**20
    for label, value, target in [
        ("estimated MiB", round(estimated, 2), 48),
        ("texture edge px", m["maxTexture"], 2048),
        ("unknown textures", m["unknownTextures"], 0),
        ("triangles", m["triangles"], 250000),
    ]:
        if value > target:
            findings.append(("warning", "gpu", label, value))
    return findings
