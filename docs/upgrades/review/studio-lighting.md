# Studio lighting

[Review index](../REVIEW.md) · [Checks and controls](../README.md#checks)

Open **Upgrade** and **Face**. The upgrade pane is lit as a portrait set. The left pane in Split stays on the People lights and the previous output, so a comparison still has a fixed reference.

## What changed

- A procedural softbox room is painted once per preset and filtered with `PMREMGenerator`. Skin, eyes, hair and the visor pick up broad reflections instead of three hard highlights. No HDRI is downloaded.
- Neutral tone mapping rolls highlights off on the upgrade pane. Exposure stays near 1.05 so wardrobe colours stay recognisable. AgX was tried and left the stylized skin too pale.
- Studio, Daylight and Dusk use a key, a weaker fill and a narrower rim. The old Studio rim was almost as strong as the key.
- Mid and high tiers add a contact shadow rendered from under the floor. High tier also darkens creases from the depth buffer. Low tier keeps the painted contact patch and skips both depth passes.
- Phones and software rasterizers stay on the low tier. A coarse pointer with a short side under 600 CSS pixels, two cores, or 2 GB of memory also selects low. `upgrades/?tier=low|mid|high` forces a tier for review.

## Portraits

Same camera and Upgrade view, before and after. The after stills use the high tier.

| Appearance | Before | After |
| --- | --- | --- |
| [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) | ![Sippy before](studio-lighting/before-cast-sippy-portrait.jpg) | ![Sippy after](studio-lighting/after-cast-sippy-portrait.jpg) |
| [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) | ![Roma before](studio-lighting/before-cast-roma-portrait.jpg) | ![Roma after](studio-lighting/after-cast-roma-portrait.jpg) |
| [Hummin](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-hummin) | ![Hummin before](studio-lighting/before-cast-hummin-portrait.jpg) | ![Hummin after](studio-lighting/after-cast-hummin-portrait.jpg) |
| [Espresso barista](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-25) | ![Barista before](studio-lighting/before-shots-25-portrait.jpg) | ![Barista after](studio-lighting/after-shots-25-portrait.jpg) |

Full-body Sippy, including the contact shadow: [before](studio-lighting/before-cast-sippy-body.jpg), [after](studio-lighting/after-cast-sippy-body.jpg). Low tier, which phones use: [Sippy](studio-lighting/after-low-cast-sippy-portrait.jpg).

Look for a warmer key on the near cheek, a readable shadow under the nose and chin, and a softer edge where the shoe meets the floor. Hummin should still read as the same guide. The faces remain stylized. Lighting does not change proportions, hair masses or ears.

## Tiers

| Tier | DPR cap | Pixel budget | MSAA | Shadows | Contact | Occlusion |
| --- | --- | --- | --- | --- | --- | --- |
| Low | 1.5 | 0.6 M | off | 512² | painted patch | off |
| Mid | 2 | 1.2 M | on | 1024² | rendered | off |
| High | 2 | 2.4 M | on | 1536² | rendered | on |

The low tier is what phones, coarse short screens and software rasterizers get. It does not download the depth-pass module. If playback stays slow, high drops occlusion and then the rendered contact shadow. The painted patch remains.

Measured on this box with software GL, Split view, one animated frame. Draw calls are reliable here. Frame rate is not: the rasterizer is software, so these are not device times.

| Study | Before | Low | Mid | High |
| --- | --- | --- | --- | --- |
| Espresso barista, desktop | 38 draws, 976×513 | 38 draws, 976×513, MSAA off | 55 draws | 57 draws |
| Sippy, desktop | 1,862 draws | 1,862 draws | 2,376 draws | 2,378 draws |
| Hummin, desktop | 466 draws | 466 draws | 486 draws | 488 draws |
| Sippy, phone 390×844 at DPR 2 | 1,862 draws, 744×742 | 1,862 draws, 558×557 | — | — |

Low keeps the previous draw count and, on the phone viewport, cuts the canvas from 552,048 pixels to 310,806. Mid and high add the contact-shadow pass. High adds only a few more draws for the occlusion composite. The Heroes stay near 1,862 draws on low because batching is outside this change.

## Limits

`micro-surface.js` still compresses peaks above 0.72 by hand. With a real tone curve that shoulder is stricter than it needs to be. Changing it is outside this lighting pass.

Hero draw calls are unchanged. In Split, Sippy is still about 1,862 draws because Upgrades builds the Heroes at the high geometry tier and does not call the Heroes-tab batcher. Those changes live in the People and character modules, so they are a follow-up. So is defaulting phones to Upgrade view instead of Split (`studio.js`), a cheaper low-tier surface shader, and stepping the pixel ratio down while playback stays slow. This pass only gates the studio passes that live in the upgrade stage.

Depth of field was left off. The studio camera is orthographic, so a blur would read as a tilt-shift rather than a portrait lens. Bloom on the corneal glints was also left off.

## Sources

The room, lights and depth passes are original code in this repository. Three.js r170 supplies `PMREMGenerator` and Neutral tone mapping (MIT). No Poly Haven or other HDRI was used.
