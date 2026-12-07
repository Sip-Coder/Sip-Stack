# Hero GLB rebuild

Open `#heros` for the lineup or `#heros/play` for the movement floor. Both views use the same three Blender models. The floor’s anatomy and old reference sheets are available in its archive sections.

- [Sippy turnaround](sippy-turnaround.jpg) · [Roma turnaround](roma-turnaround.jpg) · [Hummin turnaround](hummin-turnaround.jpg)
- [Phone lineup](phone-lineup.png)

The Blender rigs use articulated parts and PBR surfaces. Sippy stands 5′10″, Roma 5′5″ and Hummin 4′10″. The idle clips animate the torso, neck and a secondary pivot for hair or scarf. Hummin’s visor has four separately authored glyphs.

## Build

These commands use Blender 4.3.2, gltfpack 1.1.0, Three.js 0.170.0, and esbuild 0.25.12. Run them from the repository root.

```sh
scratch=$(mktemp -d)
blender -b --factory-startup --python-exit-code 1 --python tools/hero_glb/build.py -- "$scratch/raw" sippy roma hummin
npm install --prefix "$scratch" gltfpack@1.1.0 three@0.170.0 esbuild@0.25.12
for hero in sippy roma hummin; do
  ratio=0.52
  if [ "$hero" = hummin ]; then ratio=0.40; fi
  "$scratch/node_modules/.bin/gltfpack" -cc -kn -vp 13 -vn 8 -si "$ratio" -se 0.008 \
    -i "$scratch/raw/$hero.glb" -o "docs/hero-gallery/models/$hero.glb"
done
NODE_PATH="$scratch/node_modules" "$scratch/node_modules/.bin/esbuild" docs/hero-gallery/gallery.js \
  --bundle --minify --format=esm --target=es2022 --legal-comments=eof \
  --external:../assets/sip-warm.js --outfile=docs/hero-gallery/gallery.bundle.js
sed -i 's/[[:blank:]]\+$//' docs/hero-gallery/gallery.bundle.js
```

The gallery bundle includes the pieces of the pinned Three.js release used by the viewer. The movement floor uses the existing Three.js import map and the shared model-loading source.

## Verify

Install Python Playwright and Chromium, then run the comparison against the unpacked package from the build step.

```sh
python tools/hero_glb/check.py --three "$scratch/node_modules/three" --output /tmp/hero-glb-check.json
```
