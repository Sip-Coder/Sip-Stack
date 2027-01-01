"""Optional production views for the offline review. Camera times are seconds."""
import base64
import functools
import hashlib
import http.server
import json
import os
import sys
import threading
from playwright.sync_api import sync_playwright
from capture import DOCS, HERE, Quiet, provenance

VIEWS = {
    'picker': ('tours-astra01', [2.65, 2.66, 2.70, 2.74]),
    'porter': ('cast-porter', [5]),
    'apple': ('uni-6', [2]),
    'spoon': ('uni-0', [4.45]),
    'host': ('shots-1', [46/60, .9, 2, 3]),
    'drain': ('shots-1', [8.7, 9.4]),
    'vat': ('cast-cellar-worker', [1.95])
}


def main(views):
    handler = functools.partial(Quiet, directory=str(DOCS))
    out = HERE / '.bench' / 'stills'
    out.mkdir(parents=True, exist_ok=True)
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv('CHROME'),
                                    args=['--enable-unsafe-swiftshader'])
        try:
            for view in views:
                asset, times = VIEWS[view]
                source = provenance('stills')
                (out / f'{view}.json').unlink(missing_ok=True)
                page = browser.new_page(reduced_motion='reduce')
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.route('**/__lab__/stills.mjs', lambda r: r.fulfill(
                    path=HERE / 'stills.mjs', content_type='text/javascript'))
                page.goto(f'http://127.0.0.1:{server.server_port}/people/')
                page.wait_for_selector('article')
                frames = page.evaluate("""async arg=>{
                    const mod=await import('/__lab__/stills.mjs');
                    return mod.render(arg);
                }""", dict(asset=asset, times=times, view=view))
                page.close()
                if errors or [f['t'] for f in frames] != times:
                    raise RuntimeError((view, errors))
                if source != provenance('stills'):
                    raise RuntimeError('Source changed during rendering')
                hashes = []
                for i, frame in enumerate(frames):
                    data = base64.b64decode(frame['image'])
                    hashes.append(hashlib.sha256(data).hexdigest())
                    (out / f'{view}-{i}.jpg').write_bytes(data)
                (out / f'{view}.json').write_text(json.dumps(dict(
                    asset=asset, times=times, docs=source['docs'], hashes=hashes)))
                print(view, len(frames), flush=True)
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    main(sys.argv[1:] or VIEWS)
