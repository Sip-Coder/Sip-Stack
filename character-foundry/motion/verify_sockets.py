"""Compare matched measure and solve exports for the direct host study."""
import argparse
import json
import math
from pathlib import Path


def verify(before, after):
    def read(folder, suffix):
        return json.loads(folder.with_suffix(suffix).read_text())

    if read(before, '.goals.json') != read(after, '.goals.json'):
        raise ValueError('Unmatched targets')
    original, solved = [read(folder, '.metrics.json') for folder in (before, after)]
    goals = read(after, '.goals.json')
    if original['frames'] != solved['frames'] or any(
            len(v) != solved['frames'] for v in goals.values()):
        raise ValueError('Frame count mismatch')
    if original['fit']['scale'] != solved['fit']['scale']:
        raise ValueError('Unmatched scale')
    for key in ('maxReplay', 'maxStretch'):
        if not 0 <= solved[key] < .00001:
            raise ValueError(key)
    hands = {}
    for folder, result in ((before, original), (after, solved)):
        tracks = read(folder, '.clip.json')['tracks']
        if {t['name'] for t in tracks} != {joint+s+'.quaternion'
                for joint in ('upperArm', 'forearm') for s in 'LR'}:
            raise ValueError('Missing channel')
        for track in tracks:
            q = track['values']
            if len(q) != 4*solved['frames'] or any(
                    not math.isclose(math.hypot(*q[i:i+4]), 1, abs_tol=1e-5)
                    for i in range(0, len(q), 4)):
                raise ValueError('Invalid rotation')
        hands[folder] = {item['side']: item for item in result['fit']['hands']}
    for side in 'LR':
        start, end = (hands[folder][side] for folder in (before, after))
        if not 0 <= end['max_m'] < .0001 < start['max_m']:
            raise ValueError('Expected a resolved wrist offset')
        print(after.name, side, 'peak mm', start['max_m']*1000, 'to', end['max_m']*1000)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('before', type=Path)
    p.add_argument('after', type=Path)
    args = p.parse_args()
    for actor in ('Sippy', 'Roma'):
        verify(args.before / actor, args.after / actor)
