# KTX2 selection study

Use the [Khronos KTX tools](https://github.com/KhronosGroup/KTX-Software/releases/tag/v4.4.2) locally. This study used the Linux x86_64 4.4.2 tarball verified against the release SHA-256 a8781bad05f9624edbf910b7f258cd0a4ba7d3e63b49ecc0a0ab440bf6a0a245. See [component licenses](https://github.com/KhronosGroup/KTX-Software/blob/main/LICENSE.md) before packaging tools or decoders. None are vendored here.

Generate each tier once with the same seed. Skip existing outputs. The study validates the source, writes new directories under .lab/codecs and refuses to overwrite earlier studies.

```sh
for tier in mobile desktop portrait; do python tiles.py all "$tier"; done
python compress.py .lab/tiles/*-6
python totals.py
```

Use --ktx to pass a tool path. For each recipe, metrics.json records whether to use the original PNG or the KTX2 candidate. The PNGs inside the codecs directory are lossy readbacks for evaluation. **Use the originals under tiles for fallbacks.** The default accepts mixed delivery. Add --require-all to fail the command if any encoding fails the quality thresholds. Invalid sources, missing mips, bad headers or CLI errors always fail.

| Seed 6 | Runtime maps | KTX2 selections | Quality fallbacks | PNG bytes | Selected bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Portrait | 33 | 13 | 1 | 13,233,825 | 9,683,878 |
| Desktop | 33 | 15 | 4 | 4,619,160 | 3,479,715 |
| Mobile | 33 | 14 | 5 | 1,507,938 | 1,120,608 |

## Selection rules

Validate transfer metadata, codec and complete mip count. Sample edges with wrap during mip generation. Decode the top mip to RGB8 and compare it against the source.

* Base uses ETC1S at quality 200. Limit the largest per-channel mean absolute error to 5 codes and peak to 32. In the most variable channel limit centered error deviation to 65% of source deviation with a one-code floor. This catches lost thread contrast. Cotton at all tiers, metal and silk at desktop and mobile, and mobile skin use PNG for quality.
* Normal uses normalized RGB UASTC quality 2 with Zstd 9. Require lengths within 15% of unity and 95th percentile angular error at most 3°. Wool measured 3.80° mobile and 3.88° desktop. Quality 4 retries still measured 3.50° and 3.42°. Preserve the source for both.
* ORM uses linear UASTC with the same compression, without normalization. Limit mean error in each channel to 3 codes and peak conductor-mask leakage to 4.
* Only select smaller passing files. PNG has a single level and KTX2 carries mips. These are actual encoded file sizes for this study, excluding decoders and HTTP overhead. An installed decoder and device support are prerequisites. A device with no tested transcoder should use the original PNG and observe the RGBA8 limits.

The readback tests do not predict every GPU transcode target. Before shipping, inspect oblique angles, block seams, lower mips and motion on actual devices. Verify orientation against PNG using an asymmetric calibration tile. KTX2 compressed uploads cannot rely on Texture.flipY. Bake matching orientation or supply the correct UV transform and tangent basis. Do not ship both paths eagerly.

## Three.js browser readback

Use the same repository server as [the swatch studio](STUDIES.md). The optional harness needs the Three.js 0.170.0 example loader and its Basis transcoder on the test machine only. The server uses the application's own Three.js module. No decoder is installed into production. Use a local copy of the [official package](https://registry.npmjs.org/three/0.170.0) and verify the published integrity before extraction. From the materials directory with the study already generated, the following POSIX shell steps reproduce the test.

```sh
(
  set -eu
  cd .lab
  test ! -e package
  curl -fsSL https://registry.npmjs.org/three/-/three-0.170.0.tgz -o three-0.170.0.tgz
  test "$(openssl dgst -sha512 -binary three-0.170.0.tgz | openssl base64 -A)" = 'FQK+LEpYc0fBD+J8g6oSEyyNzjp+Q7Ks1C568WWaoMRLW+TkNNWmenWeGgJjV105Gd+p/2ql1ZcjYvNiPZBhuQ=='
  tar xzf three-0.170.0.tgz package/LICENSE package/examples/jsm/loaders/KTX2Loader.js \
    package/examples/jsm/libs package/examples/jsm/utils/WorkerPool.js package/examples/jsm/math/ColorSpaces.js
)
export CHROME=/usr/bin/chromium
mkdir .lab/readbacks
python gpu.py http://127.0.0.1:8925 > .lab/readbacks/auto.jsonl
python delivery.py .lab/readbacks/auto.jsonl
```

The [Three.js license](https://github.com/mrdoob/three.js/blob/r170/LICENSE) is MIT. The [Basis transcoder](https://github.com/mrdoob/three.js/tree/r170/examples/jsm/libs/basis) carries Apache 2.0 terms. Keep notices and review the additional bundled libraries before any redistribution. This repository does not redistribute them.

Use --target with dxt, etc2, bptc or astc to **restrict** detected support for a stress test. Only run those available on the machine. Save each completed run as its own JSONL. Pass all applicable files together to delivery.py for the intersection. No profiles selects all PNGs. The selector expects the full seed sweep and checks both file hashes. Keep receipts local to the browser and hardware tested. Missing decoder, changed hardware or an untested target means use source PNG until revalidated.

In Chromium software WebGL, 99 top-mip readbacks per profile used the same limits as the CLI. The harness flips the sampling coordinate for compressed rows, checks transfer type, disables tone mapping and samples at native dimensions. The reported bytes per texture represent the transcoded mip payload, excluding driver overhead.

| Loader constraint | Actual target | Quality passes | KTX2 selected | Selected file bytes |
| --- | --- | ---: | ---: | ---: |
| Automatic | BPTC color, ASTC 4×4 data | 89 | 42 | 14,284,201 |
| BPTC only | BPTC | 89 | 42 | 14,284,201 |
| ASTC only | RGBA fallback color, ASTC data | 89 | 42 | 14,284,201 |
| DXT only | DXT1 | 76 | 30 | 15,357,937 |
| ETC2 only | RGB ETC2 | 27 | 25 | 15,609,076 |
| All five required | Intersection | — | 21 | 15,752,711 |

On the ETC2 path all 33 ORM maps failed channel limits and 10 normal maps had damaged lengths. Do not generalize the CLI RGB8 results to a phone. The conservative intersection saves 18.64% against 19,360,923 PNG bytes before decoder costs. The automatic mobile-size compressed payload was 87,408 bytes per map with mips. That is a software test of 256² inputs, not physical phone telemetry. Verify mobile sorting, texture allocation, shader cost and animation on the intended hardware before changing the budget.
