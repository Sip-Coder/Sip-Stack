#!/usr/bin/env python3
"""Create the local, single-file review build of the Uni campus."""
import base64
import os
from pathlib import Path
import re
import subprocess
import sys


def bundle(destination):
    docs = Path(__file__).resolve().parents[1] / 'docs'
    root = docs / 'campus'
    html = (root / 'index.html').read_text(encoding='utf-8')
    code = subprocess.check_output([
        os.environ.get("ESBUILD", "esbuild"), str(root / 'campus.js'),
        '--bundle', '--format=iife', '--target=es2020', '--legal-comments=inline'
    ], cwd=root).decode('utf-8')

    def include_style(match):
        return '<style>\n' + (root / match[1]).read_text(encoding='utf-8') + '\n</style>'

    html = re.sub(r'<link rel="stylesheet" href="([\w.-]+\.css)(?:\?[^"]*)?">', include_style, html)
    def include_icon(match):
        icon = docs / 'assets' / match[1]
        mime = 'image/svg+xml' if icon.suffix == '.svg' else 'image/png'
        data = base64.b64encode(icon.read_bytes()).decode('ascii')
        return f'href="data:{mime};base64,{data}"'

    html = re.sub(r'href="\.\./assets/(sip-crest[\d-]*\.(?:svg|png))"', include_icon, html)
    html = re.sub(r'<script [^>]+></script>', '', html)
    poster = base64.b64encode((root / 'compass-court.jpg').read_bytes()).decode('ascii')
    html = html.replace('src="compass-court.jpg?v=field1"', f'src="data:image/jpeg;base64,{poster}"')
    def include_image(match):
        data = base64.b64encode((root / match[1]).read_bytes()).decode('ascii')
        return f'url(data:image/webp;base64,{data})'

    html = re.sub(r'url\(([\w.-]+\.webp)\)', include_image, html)
    html = re.sub(r'<script type="importmap">.*?</script>', '', html, flags=re.DOTALL)

    def include_track(match):
        track = base64.b64encode((root / match[1]).read_bytes()).decode('ascii')
        return f'data-track="data:audio/mpeg;base64,{track}"'

    html = re.sub(r'data-track="([\w.-]+\.mp3)"', include_track, html)
    license_text = (docs / 'isg/THREE-LICENSE.txt').read_text(encoding='utf-8')
    inline = ['\n<!-- ' + license_text + ' -->\n']
    for script in [(docs / 'isg/three.min.js').read_text(encoding='utf-8'),
                   code]:
        if '</script' in script.lower():
            raise ValueError('Unsafe closing tag in script')
        inline.append('<script>\n' + script + '\n</script>\n')
    destination.write_text(html.replace('</body>', ''.join(inline) + '</body>'), encoding='utf-8')
    print(f'Wrote {destination.name}, {destination.stat().st_size:,} bytes')


if __name__ == '__main__':
    if len(sys.argv) != 2 or Path(sys.argv[1]).suffix.lower() != '.html':
        sys.exit('Usage: python3 tools/bundle-campus.py OUTPUT.html')
    bundle(Path(sys.argv[1]))
