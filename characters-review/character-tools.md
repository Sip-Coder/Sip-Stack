# Character tools for Upgrade II

Start with the [tasting host](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1). Check how the apron and sleeves move when the bottle tilts. Use the [hero turnarounds](README.md) for detail at the cuff and seams. The workflow below proposes an experiment. It adds no runtime dependencies.

## What the wardrobe demonstration establishes

The [24-second clip](https://x.com/dhruvalgolakiya/status/2138645918861668392) shows a jacket around 8 seconds and a flat layout of garment pieces around 12 seconds. The creator links to a [gallery](https://wardrobe-physika.floralbox256.chatgpt.site/) and describes [Python stitching](https://x.com/dhruvalgolakiya/status/2138701251063792045), [wind simulation and browser playback](https://x.com/dhruvalgolakiya/status/2138645926415569377) and [fitting a jacket to 15 bodies](https://x.com/dhruvalgolakiya/status/2138721553336451147). The useful test for Sip is whether one seam pattern survives a change of body size and pose.

[Physika](https://github.com/voyager-so/physika) publishes its engine under [MIT or Apache-2.0](https://github.com/voyager-so/physika/blob/main/LICENSE). Its Blender extension is GPL-3.0-or-later. We found no public generator repository or explicit redistribution license for the 667 outfits. Use Sip-authored patterns and textures.

## First trial and rejection criteria

1. Make one short apron panel from our own geometry. Pin the waistband and seams. Record the original pour, including a frame before and after the loop boundary. Retain the current Upgrade II version as the baseline.
2. On [supported hardware](https://github.com/voyager-so/physika/blob/main/docs/cloth.md), bake the same action with cloth. Physika's direct animated GLB export covers rigid bodies. For a short deforming clip, sample the baked vertices into Blender shape keys and export glTF morph targets. Preserve vertex order. Compare transfer size and frame time on a phone before expanding the trial.
3. Replay the pour from the front, side and below. Inspect cuffs, wrist creases, belt anchors and both hands at first contact, maximum tilt and release. For an independent contact check, use [Rapier scene queries](https://rapier.rs/docs/user_guides/javascript/scene_queries/) on simple colliders, then confirm the closest frames against the rendered mesh. A proxy alone can miss a sleeve intersection.
4. Reject detached pins, new clipping, a slipping grip, a visible snap on wrap or different poses after seeking to the same time. Check both forward and reverse playback. Keep Original unchanged. Record a matched clip, the worst frame and the measured gap for each body tested.
5. Add a repeatable test for the new failure case to the [character gate](../tools/character-gate.py). Run `python tools/character-gate.py` from the repository root with Playwright and Chromium installed. The existing checks cannot establish garment quality on their own.

## The 20 game projects

The [second post](https://x.com/JamesDa55049936/status/2138417351460864376) links to these projects in this order. The [credited clip](https://x.com/0xcarrera/status/2138022361802702867) shows a game and a list of tools. It does not establish that every project was used in the game. Each license link leads to the repository terms. Check pinned versions and any separately licensed assets before bundling.

### Rendering

| Repository | Possible use | License |
| --- | --- | --- |
| [pmndrs/postprocessing](https://github.com/pmndrs/postprocessing) | Compare lighting with fixed exposure after checking the ungraded model. | [Zlib](https://github.com/pmndrs/postprocessing/blob/main/LICENSE.md) |
| [patriciogonzalezvivo/lygia](https://github.com/patriciogonzalezvivo/lygia) | Shader reference. Verify a suitable commercial license before shipping. | [Prosperity Public License 3.0.0 (30-day commercial trial) or separate Patron/commercial license](https://github.com/patriciogonzalezvivo/lygia/blob/main/LICENSE.md) |
| [00vchannel/00GameDevs-VFX-Library](https://github.com/00vchannel/00GameDevs-VFX-Library) | Effects for the world around the actor. | [MIT (repo code and effects, excludes site UI, logos and promotional assets)](https://github.com/00vchannel/00GameDevs-VFX-Library/blob/main/LICENSE) |
| [PavelDoGreat/WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | Screen-space fluid effects. Measure liquid contact separately. | [MIT](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation/blob/master/LICENSE) |

### World building

| Repository | Possible use | License |
| --- | --- | --- |
| [mxgmn/WaveFunctionCollapse](https://github.com/mxgmn/WaveFunctionCollapse) | Generate scene layouts with original tiles. | [MIT (code only, excludes provided image samples and tiles)](https://github.com/mxgmn/WaveFunctionCollapse/blob/master/LICENSE) |
| [dgreenheck/ez-tree](https://github.com/dgreenheck/ez-tree) | Create background vegetation. | [MIT](https://github.com/dgreenheck/ez-tree/blob/main/LICENSE) |
| [ZyFou/ProceduralTerrains](https://github.com/ZyFou/ProceduralTerrains) | Shape landscapes for outdoor scenes. | [MIT (core and Unity), GPL-3.0-or-later (Blender extension)](https://github.com/ZyFou/ProceduralTerrains/blob/main/LICENSE) |
| [sparkjsdev/spark](https://github.com/sparkjsdev/spark) | Render scanned scene backgrounds in Three.js. | [MIT](https://github.com/sparkjsdev/spark/blob/main/LICENSE) |

### Engines and examples

| Repository | Possible use | License |
| --- | --- | --- |
| [mrdoob/three.js](https://github.com/mrdoob/three.js) | Keep the existing renderer and test morph playback in the studio. | [MIT](https://github.com/mrdoob/three.js/blob/dev/LICENSE) |
| [BabylonJS/Babylon.js](https://github.com/BabylonJS/Babylon.js) | Study alternate engine workflows. | [Apache-2.0](https://github.com/BabylonJS/Babylon.js/blob/master/license.md) |
| [playcanvas/engine](https://github.com/playcanvas/engine) | Compare web delivery and asset workflows. | [MIT](https://github.com/playcanvas/engine/blob/main/LICENSE) |
| [KilledByAPixel/LittleJS](https://github.com/KilledByAPixel/LittleJS) | 2D gameplay reference. | [MIT](https://github.com/KilledByAPixel/LittleJS/blob/main/LICENSE) |
| [phoboslab/q1k3](https://github.com/phoboslab/q1k3) | Compact first-person game reference. | [MIT (modified Sonant-X under Zlib)](https://github.com/phoboslab/q1k3/blob/master/LICENSE.md) |

### Physics, cameras and input

| Repository | Possible use | License |
| --- | --- | --- |
| [dimforge/rapier](https://github.com/dimforge/rapier) | Probe finger, prop and torso clearance using shape queries. | [Apache-2.0](https://github.com/dimforge/rapier/blob/master/LICENSE) |
| [yomotsu/camera-controls](https://github.com/yomotsu/camera-controls) | Test damped camera framing while keeping both sides synchronized. | [MIT](https://github.com/yomotsu/camera-controls/blob/dev/LICENSE) |
| [KilledByAPixel/ZzFX](https://github.com/KilledByAPixel/ZzFX) | Short procedural interaction sounds. | [MIT](https://github.com/KilledByAPixel/ZzFX/blob/master/LICENSE) |
| [juliangarnier/anime](https://github.com/juliangarnier/anime) | Interface transitions. | [MIT](https://github.com/juliangarnier/anime/blob/master/LICENSE.md) |
| [yoannmoinet/nipplejs](https://github.com/yoannmoinet/nipplejs) | Mobile joystick input. | [MIT](https://github.com/yoannmoinet/nipplejs/blob/master/LICENSE) |

### Networking and packaging

| Repository | Possible use | License |
| --- | --- | --- |
| [dmotz/trystero](https://github.com/dmotz/trystero) | Peer-to-peer interactive sessions. | [MIT](https://github.com/dmotz/trystero/blob/main/LICENSE) |
| [richardtallent/vite-plugin-singlefile](https://github.com/richardtallent/vite-plugin-singlefile) | Packaging for small isolated demos. | [MIT](https://github.com/richardtallent/vite-plugin-singlefile/blob/main/LICENSE) |
