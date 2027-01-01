"""Verify the closed direct-pour study against the recorded pelvis path."""
import argparse
import json
from pathlib import Path

from rotations import audit


def check(host, folder):
    source = host["points"]["hips"]
    for actor, height in [('Sippy', 1.78), ('Roma', 1.68)]:
        clip = json.loads((folder/f'{actor}.clip.json').read_text())
        metrics = json.loads((folder/f'{actor}.metrics.json').read_text())
        tracks = {t['name']:t for t in clip['tracks']}
        p = tracks['hips.position']['values']
        if len(p) != 3*len(source) or len(tracks) != 12:
            raise ValueError('Incomplete performance')
        delta = max(abs(height*(value-p[j%3])-(source[j//3][j%3]-source[0][j%3]))
                    for j, value in enumerate(p))
        if not delta < .00001 or audit(clip, loop=True)['flagged']:
            raise ValueError('Pelvis or orientation mismatch')
        stance = metrics['stance']
        if not (0 <= stance['maxFootDriftM'] < .00001 and
                0 <= stance['maxFootTurnRad'] < .0001 and
                all(0 <= h['max_m'] < .0001 for h in metrics['fit']['hands'])):
            raise ValueError('Constraint drift')
        print(actor, len(source), 'frames, pelvis path error (m)', delta)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('host', type=Path)
    parser.add_argument('directory', type=Path)
    args = parser.parse_args()
    check(json.loads(args.host.read_text()), args.directory)
