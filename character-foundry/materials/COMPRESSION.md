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
