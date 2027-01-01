"""Collect posed world geometry from a loopback docs server with Playwright."""
import argparse
import functools
import hashlib
import subprocess
import http.server
import json
import os
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
DOCS = HERE.parents[1] / 'docs'


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def provenance(scene):
    def git(*args):
        return subprocess.check_output(['git', *args], cwd=HERE, text=True).strip()

    if git('status', '--porcelain', '--', '../../docs'):
        raise RuntimeError('Use a clean production docs tree for comparable evidence')
    probes = [scene + '.mjs', 'geometry.mjs', 'observe.mjs', 'capture.py']
    return dict(revision=git('rev-parse', 'HEAD'), docs=git('rev-parse', 'HEAD:docs'),
                probes={name: hashlib.sha256((HERE/name).read_bytes()).hexdigest()
                        for name in probes})


def capture(scenes):
    handler = functools.partial(Quiet, directory=str(DOCS))
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv('CHROME'),
                                    args=['--enable-unsafe-swiftshader'])
        try:
            for scene in scenes:
                folder = HERE / '.bench'
                folder.mkdir(exist_ok=True)
                target = folder / (scene + '.json')
                receipt = target.with_suffix('.receipt.json')
                receipt.unlink(missing_ok=True)
                target.unlink(missing_ok=True)
                source = provenance(scene)
                page = browser.new_page(reduced_motion='reduce')
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                # Serve lab modules in the test page's origin without adding to docs.
                def serve(route):
                    name = route.request.url.split('/')[-1]
                    if name not in ('geometry.mjs', 'observe.mjs', scene + '.mjs'):
                        route.abort()
                    else:
                        route.fulfill(path=HERE / name, content_type='text/javascript')

                page.route('**/__lab__/*.mjs', serve)
                page.goto(f'http://127.0.0.1:{server.server_port}/people/')
                page.wait_for_selector('article')
                data = page.evaluate("""async scene => {
                    const probe = await import('/__lab__/'+scene+'.mjs');
                    return probe.capture();
                }""", scene)
                page.close()
                if errors or not data:
                    raise RuntimeError((scene, errors))
                target.with_suffix('.tmp').write_text(json.dumps(data, allow_nan=False))
                target.with_suffix('.tmp').replace(target)
                if source != provenance(scene):
                    raise RuntimeError('Source changed during capture')
                receipt.write_text(json.dumps(dict(**source, browser=browser.version,
                    scene=scene, sha256=hashlib.sha256(target.read_bytes()).hexdigest()), indent=2))
                print(scene, target.stat().st_size, 'bytes', flush=True)
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('scenes', nargs='*', metavar='scene')
    scenes = parser.parse_args().scenes or ['picker','campus','porter','host','vat']
    if set(scenes) - {'picker','campus','porter','host','vat'}:
        parser.error('Unknown scene')
    capture(scenes)
