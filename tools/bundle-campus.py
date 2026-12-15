#!/usr/bin/env python3
"""Create the local, single-file review build of the Uni campus."""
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

    html = re.sub(r'<link rel="stylesheet" href="([\w.-]+\.css)">', include_style, html)
    html = re.sub(r'<script [^>]+></script>', '', html)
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
