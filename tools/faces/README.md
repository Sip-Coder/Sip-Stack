# Faces

Open `#faces` in Sip-Stack, or serve `docs/` over HTTP and open `/faces/`. The shell creates the scene iframe on entry and removes it on exit. The tab uses Three.js r170 and requires WebGL 2 and browser gzip decompression.

## Working with the face

- Pull the gold crown ring sideways to turn or vertically to nod. Shift-drag sideways or twist with a second finger to tilt. Drag the lower ellipse to hinge the jaw.
- Raise a mouth corner to smile, pull it down to frown or out to stretch. Drag upper lip points down to pucker, or the chin to the right to extend the tongue. The chin also drives jaw opening.
- Move lid points vertically to blink, widen or squint. Move them horizontally to look around. Use **Sliders** for keyboard control of all 26 shapes and five bone rotation channels. L and R refer to the sitter.
- The layers button hides the wire and widgets together. **Replay reference** plays the 21.8-second study. Pause, scrub, resume or grab a control to take over. Reduced motion removes preset tweening, portrait fades, the camera move, head turns and ghost cursor. Replay only starts on request.

The right or lower pane displays twelve offline AI portraits of a fictional adult. They were generated in two matching six-pose studio sheets and encoded as individual WebPs. Ten match the preset buttons. A soft smile and a pucker cover additional expressions. The portrait follows the nearest expression and opening camera zoom. It cannot reproduce continuous head turns, eye direction, quick blinks or every combination of the sliders.

The matcher uses squared distance over the expression channels, weighting active controls more strongly. A challenger must improve the distance by more than 0.06. Portrait changes are at least 285 ms apart. The previous image stays visible until the new one decodes and its 180 ms fade completes. Only Neutral loads at startup. The remaining images load on demand or when replay starts.

## Rebuild

Run from the repository root with Blender 4.3.2, NumPy and SciPy available to Blender's Python, and Node 22.15 or newer. The script starts from an empty scene. It saves an editable neutral bust with a head and eye armature to `/tmp/faces.blend` and a raw export to `/tmp/faces.glb`.

```sh
blender -b -t 4 -P tools/faces/build.py -- /tmp/faces
npm ci --prefix tools/faces/pack
node tools/faces/pack/pack.mjs
node tools/faces/check-asset.mjs
```

The packer preserves the sculpt's vertex order and quantizes positions, normals and skin weights before Meshopt compression. It validates the decoded asset with the Khronos validator. To inspect the exact shipping GLB in another viewer, run `gzip -dc docs/faces/bust.glb.gz > /tmp/shipping.glb`.

The quad UV layout makes the shader draw only the original four edges of each face. The widgets resolve saved landmarks to packed vertices at startup and project the skinned, morphed positions on each draw. The renderer warms both passes, clears only the offscreen target and presents one opaque frame to the preserved canvas. It redraws on input, animation, resize or restoration. Stale asset failures use the shared one-retry recovery path.

## Browser checks and capture

Install Playwright for Python, Chromium, FFmpeg and a local copy of the pinned Three.js npm package. Set `CHROME` if Chromium is outside `/usr/bin/chromium`.

```sh
npm install --prefix /tmp/faces-test three@0.170.0
export THREE_ROOT=/tmp/faces-test/node_modules/three
python tools/faces/check.py --output /tmp/faces-review
python tools/faces/record.py --output /tmp/faces-review/replay.mp4
```

The browser suite uses the repository benchmark server with gzip, local copies of the exact Three.js modules and system fonts. It compares cold HTTP traffic through network idle for both routes, then measures the total after all expressions. This includes the shell, iframe, headers, model and images. These figures come from Chromium emulation. The capture advances the real player's clock at 24 frames per second to avoid dropping poses on a software renderer. Review media stays outside the Pages tree.
