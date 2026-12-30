# Mobile hair and eyelash coverage

Sippy’s forehead and lashes had moving black pinpoints. Hiding only the generated strands removed them. The faint freckles on Sippy and Pia remained, as expected. A single sample on a strand narrower than a pixel could give that entire pixel the strand’s colour.

On the low tier, the Upgrade pass now estimates strand width in screen pixels from the gradient across each ribbon or lash. It fades the narrow tips and retains full coverage at 1.18 pixels. The geometry, original skin, major hair shapes and source animation stay intact. These fine layers still test depth against the face, cap and frames, but no longer write opaque depth or cast solid shadows. Original and the multisampled tiers skip this treatment.

## Matched mobile samples

[Character review](../REVIEW.md) · [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) · [Winery host](https://sip-coder.github.io/Sip-Stack/#upgrades/sip-equip/shots-1) · [Pia](https://sip-coder.github.io/Sip-Stack/#upgrades/uni/uni-6)

The images show Upgrade before on the left and after on the right. From top to bottom, the subjects are Heroes Sippy, the winery tasting host and Uni Pia. The crops are enlarged twice with nearest-neighbour sampling.

![Before and after strand coverage on Sippy, the tasting host and Pia](mobile-filaments.png)

Chromium with SwiftShader, 360 × 360 touch viewport, device scale 1, low tier, Studio lighting and Face focus. Each pair uses the same starting pose and one 1/60 s step. The table counts pixels exceeding a 35-level luminance difference from the local 3 × 3 median at rest, then between the two frames. The crops include moving eyes and other genuine edges. These counts describe the whole region.

| Character | Crop x, y, width, height | At rest before → after | Across one step before → after |
| --- | --- | ---: | ---: |
| Sippy | 78, 73, 199, 95 | 390 → 155 | 578 → 353 |
| Tasting host | 85, 56, 171, 103 | 123 → 72 | 81 → 44 |
| Pia | 108, 80, 108, 92 | 159 → 99 | 47 → 19 |

## Regression

Run `python tools/check-upgrade-filaments.py http://localhost:9000` with the server rooted at `docs/`. The test uses real Upgrade materials and poses, with a separate single-sample camera and fixed lighting. It compares visible strands with the same geometry hidden, checks repeated draws, and uses the coffee quality technician’s cap binding and spectacles to check occlusion.

In a separate 360 × 360 split capture of Pia starting directly in People lighting, all 64,800 Original pixels matched the unfiltered draw exactly. The Upgrade pane changed at 230 pixels.

No visible frame or cap-trim pixels changed when the hair layer was switched on. The test also places the fringe behind each pair of spectacles. Disabling depth testing for that stress pose exposed 122 overlaps on the tasting host and four on the technician. The production material kept all of them hidden.
