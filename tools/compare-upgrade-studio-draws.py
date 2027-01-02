"""Compare paired Studio runs. Use a fresh input directory per build pair."""
import argparse
import csv
import json
import shutil
from pathlib import Path
from PIL import Image, ImageChops

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('inputs', type=Path, help='previews, postviews, precaps, postcaps and adjacent .log files')
parser.add_argument('output', type=Path)
args = parser.parse_args()
out = args.output


def load(name):
    lines = (args.inputs / (name + '.log')).read_text().splitlines()
    return {r['view']: r for r in map(json.loads, lines)}


def difference(suite, name, before, after):
    files = [args.inputs / (side + suite) / (name + '.png') for side in ('pre', 'post')]
    a, b = map(Image.open, files)
    assert a.getbbox() and b.getbbox(), name
    assert list(a.size) == before and list(b.size) == after, name
    if a.size != b.size:
        assert suite == 'caps', name
        a = a.resize(b.size, Image.Resampling.LANCZOS)
    diff = ImageChops.difference(a, b)
    peak = diff.getchannel(0)
    for channel in diff.split()[1:]:
        peak = ImageChops.lighter(peak, channel)
    if '-split-' in name:
        folder = out / suite
        folder.mkdir(exist_ok=True, parents=True)
        for file, tag in zip(files, ('main', 'candidate')):
            shutil.copyfile(file, folder / f'{name}-{tag}.png')
        peak.point(lambda v: min(v * 24, 255)).save(folder / f'{name}-diff.png')
    total = sum((i % 256) * count for i, count in enumerate(diff.histogram()))
    return dict(peak=peak.getextrema()[1], over2=sum(peak.histogram()[3:]),
                mae=round(total / (peak.width * peak.height * 4), 6))


records = []
failures = []
for suite, minimum in [('views', 81), ('caps', 27), ('phone', 18)]:
    pre, post = load('pre' + suite), load('post' + suite)
    assert pre.keys() == post.keys() and len(pre) >= minimum, suite
    for name in sorted(pre):
        a, b = pre[name], post[name]
        assert a['elapsed'] == b['elapsed'] and min(a['draws'], b['draws']) > 0, name
        row = dict(suite=suite, view=name, main=a['draws'], candidate=b['draws'],
                   saving=round(100 * (1 - b['draws'] / a['draws']), 1),
                   seconds=round(a['elapsed'], 4), before='x'.join(map(str, a['size'])),
                   after='x'.join(map(str, b['size'])))
        if suite == 'phone':
            for label, data in [('main', a), ('candidate', b)]:
                assert len(data['ms']) >= 5, name
                row[label + '_ms'] = data['median']
                row[label + '_samples'] = data['ms']
            row['cost_change'] = round(100 * (b['median'] / a['median'] - 1), 1)
        else:
            row.update(difference(suite, name, a['size'], b['size']))
            if a['size'] == b['size'] and row['peak'] > 2:
                failures.append(name)
            if suite == 'views' and '-desktop-' in name and name.endswith('-split-front'):
                actor = name.split('-')[2]
                if actor == 'sippy' and b['draws'] > 350:
                    failures.append(name)
                if actor in ('roma', 'hummin') and b['draws'] > .7 * a['draws']:
                    failures.append(name)
        records.append(row)
    if suite == 'caps':
        for side, data in [('pre', pre), ('post', post)]:
            groups = {}
            for name in data:
                path = args.inputs / (side + suite) / (name + '.json')
                groups[name] = json.loads(path.read_text())
                assert sum(groups[name].values()) == data[name]['draws'], name
            (out / (side + '-parents.json')).write_text(json.dumps(groups, indent=2) + '\n')

with (out / 'measurements.csv').open('w', newline='') as file:
    columns = list(dict.fromkeys(k for row in records for k in row))
    writer = csv.DictWriter(file, fieldnames=columns, lineterminator='\n')
    writer.writeheader()
    writer.writerows(records)
print(len(records), 'paired samples')
if failures:
    raise SystemExit(failures)
