"""Check that every studio entry has a review link and its local evidence exists."""
from collections import Counter
import json
from pathlib import Path
import re

docs = Path(__file__).resolve().parents[1] / 'docs'
upgrades = docs / 'upgrades'
source = (docs / 'people/cast.js').read_text(encoding='utf8')
cast, _ = json.JSONDecoder().raw_decode(source[source.index('['):])

# Match the deep links in studio.js, including Academy's pedia_uni identifiers.
def route(row):
    key = row['tab'] + '/' + Path(row['image']).stem
    return re.sub('[^a-z0-9/_-]+', '-', key.lower())


paths = {route(row) for row in cast}
if len(paths) != len(cast):
    raise ValueError('Nonunique studio routes')

linked = set()
errors = []
references = 0
review = upgrades / 'review'
for doc in [*sorted(review.glob('*.md')), upgrades / 'README.md', upgrades / 'REVIEW.md']:
    text = doc.read_text(encoding='utf8')
    routes = set(re.findall(r'#upgrades/([a-z0-9/_-]+)', text))
    if doc.parent == review:
        linked.update(routes)
    for key in routes - paths:
        errors.append(f'{doc.name} links to an unknown appearance {key}')
    for url in re.findall(r'\]\(([^ )]+)', text):
        if url.startswith(('https:', 'http:', '#')):
            continue
        references += 1
        if not (doc.parent / url.split('#')[0]).is_file():
            errors.append(f'{doc.name} has a missing attachment {url}')

# The studio's Review button opens this page. Verify its evidence as
# well as the per-appearance notes.
gallery = review / 'faces-and-hands.html'
html = gallery.read_text(encoding='utf8')
for key in set(re.findall(r'#upgrades/([a-z0-9/_-]+)', html)) - paths:
    errors.append(f'{gallery.name} links to an unknown appearance {key}')
for url in set(re.findall(r'(?:src|href|poster)="(media/[^"]+)"', html)):
    references += 1
    if not (review / url).is_file():
        errors.append(f'{gallery.name} has a missing attachment {url}')

for key in sorted(paths - linked):
    errors.append(f'No dedicated review note links to {key}')
if errors:
    raise SystemExit('\n'.join(errors))
counts = Counter(row['kind'] for row in cast)
print(f'{len(linked)} linked appearances, {references} local references, {dict(counts)}')
