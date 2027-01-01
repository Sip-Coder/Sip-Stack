"""Run a full offline interaction screen and bundle its evidence."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from zipfile import ZIP_DEFLATED, ZipFile

HERE = Path(__file__).resolve().parent
OUT = HERE / '.bench'
SCENES = ('picker', 'campus', 'porter', 'host', 'vat')


def run(*command, log=None, allow_rejection=False):
    print(' '.join(command), flush=True)
    result = subprocess.run(command, cwd=HERE, stdout=subprocess.PIPE if log else None)
    if result.returncode and not (allow_rejection and result.returncode == 1):
        if log:
            print(result.stdout.decode()[-2000:], file=sys.stderr)
        result.check_returncode()
    if log:
        (OUT / log).write_bytes(result.stdout)
    return result.returncode


def verdict(lines, code):
    rows = [json.loads(line) for line in lines]
    if [r['scene'] for r in rows] != list(SCENES):
        raise ValueError('Incomplete run')
    entries = {}
    for row in rows:
        if row['scene'] == 'campus':
            if row.get('surface') != 'triangles':
                raise ValueError('Missing shell check')
            for name in ('apple', 'spoon'):
                entries[name] = all(row['reports'][edition+'/'+name]['ok'] is True
                                    for edition in ('Uni', 'Sip Academy'))
            if row['ok'] is not (entries['apple'] and entries['spoon']):
                raise ValueError('Inconsistent campus result')
        else:
            entries[row['scene']] = row['ok'] is True
    if code != int(not all(entries.values())):
        raise ValueError('Exit status mismatch')
    return entries


def main(args):
    OUT.mkdir(exist_ok=True)
    archive = OUT / 'interaction-review.zip'
    archive.unlink(missing_ok=True)
    run(sys.executable, '-m', 'unittest', 'test_validate')
    run('node', '--test', log='tests.log')
    if not args.reuse:
        run(sys.executable, 'capture.py')
        run(sys.executable, 'mesh.py', *(['--fit'] if args.experiments else []))
        if args.stills:
            run(sys.executable, 'stills.py')
    files = ['tests.log', 'checks.ndjson', 'controls.json', 'review.html',
             'mesh.json', 'mesh.sha256', 'review-test.log']
    for scene in SCENES:
        files.extend((scene+'.json', scene+'.receipt.json'))
    code = run('node', 'check.mjs', '--mesh', log='checks.ndjson', allow_rejection=True)
    results = verdict((OUT / 'checks.ndjson').read_text().splitlines(), code)
    run('node', 'controls.mjs', log='controls.json')
    run('node', 'report.mjs', '--mesh', *([] if args.stills else ['--data-only']))
    run(sys.executable, 'check-review.py', log='review-test.log')
    if args.experiments:
        run('node', 'benchmark.mjs', log='benchmark.json')
        run('node', 'trials.mjs', log='trials.json')
        run('node', 'check-fit.mjs', log='fit.ndjson', allow_rejection=True)
        fits = [json.loads(line) for line in (OUT / 'fit.ndjson').read_text().splitlines()]
        if sorted(f['edition'] for f in fits) != ['Sip Academy', 'Uni']:
            raise ValueError('Incomplete fit trial')
        files.extend(('benchmark.json', 'trials.json', 'fit.ndjson'))
    if args.stills:
        from stills import VIEWS
        for view, (_, times) in VIEWS.items():
            files.append('stills/'+view+'.json')
            files.extend(f'stills/{view}-{i}.jpg' for i in range(len(times)))
    # Only allowlisted evidence goes in the zip. No scratch files or packages.
    manifest = dict(results=results, exitCode=code,
                    docs=json.loads((OUT/'picker.receipt.json').read_text())['docs'],
                    sha256={f: hashlib.sha256((OUT/f).read_bytes()).hexdigest() for f in files})
    with ZipFile(archive, 'w', compression=ZIP_DEFLATED) as bundle:
        for name in files:
            bundle.write(OUT / name, name)
        bundle.writestr('manifest.json', json.dumps(manifest, indent=2))
    print(json.dumps(results), archive)
    return code


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--reuse', action='store_true', help='verify existing captures')
    parser.add_argument('--stills', action='store_true', help='include studio stills')
    parser.add_argument('--experiments', action='store_true', help='benchmark and run candidate trials')
    try:
        sys.exit(main(parser.parse_args()))
    except Exception as exc:
        print('Incomplete validation.', exc, file=sys.stderr)
        sys.exit(2)
