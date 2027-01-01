"""Run from any directory. Exit nonzero on missing evidence, timeout or regression."""
import functools
import http.server
from pathlib import Path
import subprocess
import sys
import threading
import time

ROOT = Path(__file__).resolve().parents[1]
CHECKS = (
    'reviews', 'face-contour', 'wrist-blend', 'wrist-fit', 'nape',
    'visitors', 'visitor-stride', 'visitor-clearance', 'campus-grasp', 'campus-grading',
    'campus-grip-material', 'neckwear', 'fibre-motion', 'anatomy',
    'hero-continuity', 'hero-hands', 'servo', 'guide-portrait',
    'equip-continuity', 'equip-cradle',
    'village-oars', 'village-walk', 'astra-hands', 'astra-press',
    'wildlife-perch', 'wildlife-waterfowl', 'campus-herd',
    'campus-pours', 'campus-crates', 'freight-roll', 'museum-pack',
    'village-listening', 'village-vat', 'astra-picker', 'actors',
)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    handler = functools.partial(Quiet, directory=str(ROOT / 'docs'))
    results = {}
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        for name in CHECKS:
            print('Checking', name, flush=True)
            cmd = [sys.executable, '-E', f'tools/check-upgrade-{name}.py']
            if name != 'reviews':
                cmd.append(f'http://127.0.0.1:{server.server_port}')
            start = time.monotonic()
            try:
                subprocess.run(cmd, cwd=ROOT, check=True, timeout=1800 if name == 'actors' else 420)
                status = 'pass'
            except (subprocess.CalledProcessError, subprocess.TimeoutExpired) as error:
                status = str(error)
            results[name] = dict(status=status, seconds=round(time.monotonic()-start, 2))
            print(name, results[name], flush=True)
        server.shutdown()
    return len(results) != len(CHECKS) or any(r['status'] != 'pass' for r in results.values())


if __name__ == '__main__':
    sys.exit(main())
