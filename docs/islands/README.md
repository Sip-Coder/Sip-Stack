# Islands

Open the [Islands tab](https://sip-coder.github.io/Sip-Stack/#islands) or the [island on a page of its own](https://sip-coder.github.io/Sip-Stack/islands/). A seed grows an island with cliffs, beaches, meadows and groves. Reshape it, plant it, move the tide and the hour. The island and your changes are kept in this browser for the next visit.

It follows [Shadeland](https://github.com/xikhar/shadeland) by Shikhar ([@xikhar](https://x.com/xikhar/status/2137858653722165281)). See [Credits](#credits).

## Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Turn | Drag, right-drag while a tool is in hand, or Q and E | Drag with one finger while **Look** is chosen |
| Move | Shift + drag, middle-drag, WASD or arrow keys | Drag with two fingers |
| Zoom | Scroll, + and − | Pinch |
| Drop in close, and back again | Double-click | Double-tap |
| Use a tool | Press and drag, Shift for its opposite | Press and drag |
| Larger or smaller brush | ] and [ | **Size** slider |
| Undo, redo | Ctrl Z, Ctrl Shift Z | Arrows beside the title |
| New island, picture, full screen, hide the controls | N, P, F, H | Buttons |

**Sculpt** has Raise, Lower, Push, Smooth, Flatten, Cliff and Roughen (1–7). **Paint** has Sand, Grass, Bare rock and Natural (8). **Place** has Rock, Sea stack, Palm, Tree, Bush, Plant and Shell (9), and Erase (0). A slider returns to its start with a double-click or Backspace. **Copy link** shares the seed and the sliders. Hand-made changes stay in the browser that made them.

## Run locally

```sh
python3 -m http.server 8000 --directory docs
```

Open `http://127.0.0.1:8000/#islands`. There is nothing to install or build. The browser needs WebGL 2.

```sh
CHROME=/usr/bin/chromium python3 tools/check-islands.py http://127.0.0.1:8000
```

An address can hold a recipe: `islands/?seed=33&peak=110&palette=amber&hour=18.5`. The names are those of `DEFAULTS` in `src/island.js` and `LOOK` in `src/world.js`. `still` stops the clock for screenshots, `tier=phone` draws as a phone would.

## How it is drawn

One unit is one foot. The world is a square of 1,280 ft with a height sample every 2 ft. No library, image or model is loaded.

| File | Part |
| --- | --- |
| `src/island.js`, `src/scatter.js` | The land from layered noise, its light and shade, the distance to the shore, and what grows where |
| `src/grower.js`, `src/studio.js` | A worker that grows land off the page; edits, undo and the island rising from the sea |
| `src/brush.js`, `src/editor.js`, `src/tools.js` | What each tool does to the ground, and how pointers, fingers and keys use them |
| `src/bake.js` | Noise, brush marks, foam lace, rock facets and leaves, painted once into tiling textures at the start |
| `src/land.js`, `src/meadow.js`, `src/props.js`, `src/shapes.js` | Ground, blades of grass, plants and stones |
| `src/sea.js`, `src/sky.js`, `src/light.js` | Waves that run up the beach, foam, the net of light on the sea bed, clouds, palettes and the hour |
| `src/paint.js` | The painted finish: a brush filter, ink lines and paper |
| `src/world.js`, `src/camera.js` | Order of the passes, resolution, and where the camera stands |

The picture gives up resolution when frames take too long and takes it back when there is time to spare. Phones start with a smaller picture, smaller shadows and a shorter reach of grass.

## Credits

The idea, the painted look, the set of tools and their layout come from Shadeland, which is MIT licensed. The code here was written for Sip-Stack after reading parts of Shadeland's source. [LICENSE.txt](LICENSE.txt) holds the note and Shadeland's license.
