"""Seat each shared grip's fingertips on its prop and reject clipping.

The library is pure data plus a fit step, so this check runs in Node as
well as in the studio page. Tolerance is 0.10 in (2.5 mm).
"""
import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('url', nargs='?', help='Optional docs server, unused by the numeric fit')
args = parser.parse_args()

script = r"""
import {fitGrip, tipReport, GRIP_IDS, gripPose, COUPLING} from './docs/upgrades/grip-poses.js';
const ids = ['wine-glass-stem','mug-handle','pen-tripod','bottle-wrap','bottle-pour','phone-one-hand'];
if (GRIP_IDS.join() !== ids.join()) throw Error('grip set changed');
const reports = [];
for (const id of ids) {
  const pose = fitGrip(id);
  const report = tipReport(pose, 0.0025);
  const fingers = pose.fingers;
  const power = id.startsWith('bottle') || id === 'phone-one-hand' || id === 'mug-handle';
  const cascade = !power || (fingers.little.mcp >= fingers.ring.mcp - 1
    && fingers.ring.mcp >= fingers.middle.mcp - 1
    && fingers.middle.mcp >= fingers.index.mcp - 1);
  const coupled = Math.abs(fingers.ring.mcp - gripPose(id).fingers.ring.mcp) < 1e-6;
  if (!report.ok) throw Error(id + ' contact ' + JSON.stringify(report.rows));
  if (!cascade) throw Error(id + ' missing cascade');
  if (!pose.thumb.rotation) throw Error(id + ' thumb does not rotate at the CMC');
  if (pose.clipped) throw Error(id + ' clips the prop');
  reports.push({id, gaps: report.rows.map(r => [r.digit, +r.gap.toFixed(5)]),
    thumb: pose.thumb.rotation, cascade, coupled, coupling: COUPLING.ringFromMiddle});
}
console.log(JSON.stringify(reports));
"""
node = subprocess.run(
    ['node', '--input-type=module', '-e', script],
    cwd=ROOT, capture_output=True, text=True)
if node.returncode:
    sys.stderr.write(node.stderr)
    sys.exit(node.returncode)
print(node.stdout.strip())
rows = json.loads(node.stdout)
assert len(rows) == 6
print('grip poses seated', len(rows))
