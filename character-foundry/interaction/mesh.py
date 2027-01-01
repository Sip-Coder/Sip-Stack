"""Optional BVH comparison against the production apple and spoon surfaces."""
import argparse
import functools
import hashlib
import http.server
import json
import os
import threading
from playwright.sync_api import sync_playwright
from capture import DOCS, HERE, Quiet, provenance


def probe_hash():
    return hashlib.sha256((HERE / 'mesh.mjs').read_bytes() +
                          (HERE / 'pad-fit.mjs').read_bytes()).hexdigest()


def compare(fit):
    handler = functools.partial(Quiet, directory=str(DOCS))
    folder = HERE / '.bench'
    output = folder / 'mesh.json'
    receipt = folder / 'mesh.sha256'
    receipt.unlink(missing_ok=True)
    output.unlink(missing_ok=True)
    probe = probe_hash()
    source = provenance('campus')
    package = folder / 'node_modules' / 'three-mesh-bvh'
    version = json.loads((package / 'package.json').read_text())['version']
    if version != '0.8.3':
        raise RuntimeError('Use three-mesh-bvh 0.8.3 for this comparison')
    modules = {name: HERE / name for name in ('mesh.mjs', 'pad-fit.mjs', 'campus.mjs', 'observe.mjs', 'geometry.mjs')}
    modules['bvh.mjs'] = package / 'build/index.module.js'
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv('CHROME'),
                                    args=['--enable-unsafe-swiftshader'])
        try:
            page = browser.new_page(reduced_motion='reduce')
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.route('**/__lab__/*.mjs', lambda r: r.fulfill(
                path=modules[r.request.url.split('/')[-1]], content_type='text/javascript'))
            page.goto(f'http://127.0.0.1:{server.server_port}/people/')
            page.wait_for_selector('article')
            data = page.evaluate("""async fit=>{
                const mod=await import('/__lab__/mesh.mjs');
                return mod.compare(fit);
            }""", fit)
            if (errors or source != provenance('campus') or
                    probe != probe_hash()):
                raise RuntimeError(('Capture failed or source changed', errors))
            output.write_text(json.dumps(dict(
                version=version, browser=browser.version, source=source,
                probe=probe,
                data=data), allow_nan=False))
            receipt.write_text(hashlib.sha256(output.read_bytes()).hexdigest())
            print(output, flush=True)
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--fit', action='store_true', help='also test a copied apple grip')
    compare(parser.parse_args().fit)
