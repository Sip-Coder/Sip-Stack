"""Capture the real #faces player frame-by-frame in Chromium, including its UI.

Advance a Playwright clock by one video frame per screenshot, so software
WebGL on a build host can render the 21.8-second performance without skipping
its short gestures. No changes to the rig, weights or controls for recording.
"""
import argparse
import datetime as dt
import os
from pathlib import Path
import subprocess
import sys

sys.dont_write_bytecode = True
from check import ROOT, benchmark, sync_playwright

FPS = 24


def record(browser, origin, output):
    page = browser.new_page(viewport=dict(width=1280, height=820), device_scale_factor=1)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    start = dt.datetime(2026, 1, 1, tzinfo=dt.timezone.utc)
    page.clock.install(time=start)
    page.goto(origin + '/#faces')
    frame = page.locator('#faces iframe').element_handle().content_frame()
    frame.wait_for_selector('body[data-ready]')
    page.mouse.move(0, 0)
    page.clock.pause_at(start + dt.timedelta(minutes=5))
    frame.evaluate("document.querySelector('#replay').click()")
    seconds = float(frame.locator('#time').get_attribute('max'))
    previous, seen = 0, []
    with subprocess.Popen([
        'ffmpeg', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS),
        '-c:v', 'mjpeg', '-i', '-', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-threads', '2',
        '-preset', 'fast', '-crf', '22', '-movflags', '+faststart', str(output),
    ], stdin=subprocess.PIPE) as video:
        for i in range(1, round(seconds * FPS) + FPS):
            stamp = round(i * 1000 / FPS)
            page.clock.fast_forward(stamp - previous)
            previous = stamp
            if i % FPS == 0:
                now, pose = frame.evaluate("""() => [
                  document.getElementById('time').valueAsNumber,
                  document.getElementById('portrait').dataset.pose]""")
                print(now, pose, flush=True)
                seen.append(pose)
            video.stdin.write(page.screenshot(type='jpeg', quality=93))
        video.stdin.close()
        assert video.wait() == 0
    assert len(set(seen)) >= 8 and not errors, (seen, errors)
    assert frame.locator('#replay').get_attribute('aria-pressed') == 'false'
    page.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--three', type=Path, default=os.getenv('THREE_ROOT'))
    args = parser.parse_args()
    if not args.three:
        parser.error('Set THREE_ROOT to the unpacked three@0.170.0 npm package')
    httpd = benchmark.server(ROOT, args.three.resolve())
    try:
        with sync_playwright() as p:
            chromium = p.chromium.launch(executable_path=os.getenv('CHROME', '/usr/bin/chromium'),
                                         args=['--enable-unsafe-swiftshader'])
            record(chromium, f'http://127.0.0.1:{httpd.server_port}', args.output)
            chromium.close()
    finally:
        httpd.shutdown()
