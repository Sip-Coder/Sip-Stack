"""Compare the unchanged People page against a separately served main."""
import argparse
import io
import os
from pathlib import Path

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('main')
parser.add_argument('candidate')
parser.add_argument('--output', type=Path, required=True)
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    images = []
    for base in (args.main, args.candidate):
        page = browser.new_page(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce')
        page.goto(base.rstrip('/') + '/people/')
        page.locator('article').first.wait_for()
        page.evaluate("""async () => {
          await document.fonts.ready;
          await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().top<900)
            .map(i=>i.decode()));
        }""")
        images.append(Image.open(io.BytesIO(page.screenshot(animations='disabled'))).convert('RGB'))
        page.close()
    browser.close()
delta = ImageChops.difference(*images)
changed = sum(pixel != (0, 0, 0) for pixel in delta.convert('RGB').get_flattened_data())
print('People / 1440 × 900 / changed pixels', changed)
sheet = Image.new('RGB', (1440, 2700))
for index, im in enumerate([*images, delta]):
    sheet.paste(im, (0, 900*index))
sheet.save(args.output, lossless=True)
if changed:
    raise SystemExit('Base page pixels changed')
