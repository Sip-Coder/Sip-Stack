# Codex P1 · 1C · Family neck fits

[Draft #442](https://github.com/Sip-Coder/Sip-Stack/pull/442) depends on [#437](https://github.com/Sip-Coder/Sip-Stack/pull/437) and [#432](https://github.com/Sip-Coder/Sip-Stack/pull/432). Cloud 10 reviews independently. Roma coordinates landing.

[Desktop PDF](p1-families.pdf) · [Pose results](p1-poses/results.txt) · [Round 4 nape sample](p1-poses/focused-nape.txt) · [Neck sections](p1-poses/ratios.txt)

Round 2 already included 504 views at 4505c40. Its [hosted character gate](p1-poses/characters.txt) and [nape run](p1-poses/nape.txt) passed. Round 4 updates the 24 sheets in place after the new body fit, keeps the whole portrait visible and adds protraction. The 576 current views cover eight subjects. Use the PR checks for the current head.

## Reading the sheets

Columns show front, profile and back. Read down from neutral through +70° and −70° yaw, +45° and −45° pitch, then +35° and −35° roll. The last row advances the skull by 0.87 inches along the local forward direction. Each 384 px square is a 4× study of a 96 px detail. Desktop uses 1440×900, tablet 768×1024 and phone 390×844. Phone requests low tier, the other two request high. The test injects poses at the studio sockets and keeps the same framing under common lighting. It keeps the portrait and clothing visible. The Astra camera clips foreground vines so the skull and collar joins can be seen together. Roma’s hair covers the rear join in several views.

|Subject|Desktop|Tablet|Phone|Section W/D|Rest front/profile|Worst / neutral|Phone ms|
|---|---|---|---|---:|---:|---:|---:|
|Uni Aline|[View](p1-poses/desktop-74.webp)|[View](p1-poses/tablet-74.webp)|[View](p1-poses/phone-74.webp)| 1.088| 1.091 |0.833| 221.9 |
|ISG Visitor 07|[View](p1-poses/desktop-138.webp)|[View](p1-poses/tablet-138.webp)|[View](p1-poses/phone-138.webp)| 0.984| 1.288 |0.836| 288.4 |
|Sip Academy Aline|[View](p1-poses/desktop-215.webp)|[View](p1-poses/tablet-215.webp)|[View](p1-poses/phone-215.webp)| 1.088| 1.091 |0.833| 240.9 |
|Astra Grape picker|[View](p1-poses/desktop-17.webp)|[View](p1-poses/tablet-17.webp)|[View](p1-poses/phone-17.webp)| 0.911| 0.944 |0.925| 196.6 |
|Village Harvester|[View](p1-poses/desktop-6.webp)|[View](p1-poses/tablet-6.webp)|[View](p1-poses/phone-6.webp)| 1.069| 0.9 |0.725| 244.9 |
|Village Cellar worker|[View](p1-poses/desktop-9.webp)|[View](p1-poses/tablet-9.webp)|[View](p1-poses/phone-9.webp)| 1.019| 1.026 |0.763| 374.3 |
|Heroes Sippy|[View](p1-poses/desktop-0.webp)|[View](p1-poses/tablet-0.webp)|[View](p1-poses/phone-0.webp)| 0.586| 1.011 |0.990| 260.5 |
|Heroes Roma|[View](p1-poses/desktop-1.webp)|[View](p1-poses/tablet-1.webp)|[View](p1-poses/phone-1.webp)| 0.669| 1 |0.792| 238.9 |

## Measurements and scope

Run `python tools/check-upgrade-neck.py http://127.0.0.1:8794 --families-only` against a server rooted at docs. The default command also runs Equip. This capture used Chromium with software OpenGL and NECK_GL=1. The phone column gives median elapsed milliseconds for eight pose updates and synchronized front renders at the fixed study resolution on a shared host. It estimates the cost of the complete probe in an emulated viewport. A physical phone and isolated neck cost remain unmeasured.

Section W/D measures model-space width over depth at the neutral middle ring. For the irregular Hero topology it encloses the vertices with at least 35% cervical weight. These sections describe the sampled skin and exclude hair. Run tools/check-upgrade-neck-families.py with the same URL and --ratios-only to repeat them.

The probe checks adjacent normal angles on the sleeve, spacing between posed stations and the median contrast of narrow lines across the central chord. Hero spacing uses axial separation in the chest frame because triangle edges can run diagonally. It records full edge lengths separately. Hero and Village normals are sampled in the skin buffer before GPU deformation. The image probe also checks the rendered result. A single garment edge does not count as a stripe. Thresholds are 80° for adjacent normals, 1.5 inches for spacing, 2 inches for arbitrary edges and 32 levels for the stripe, with at least 55% projected span retained.

At 15 stations between sockets, the test expands a centered span to the first background pixel on either side, capped at half the image width. Each side must cover at least six pixels. The table compares the narrowest front and profile spans at rest and the lowest posed span relative to its own neutral view. These silhouette ratios include occluding hair and clothes. They cannot establish anatomical head proportions or prove hidden surfaces intersect. The separate nape check measures surface continuity during authored motion.

Campus and ISG use a 16-row shared cervical loft with skin tint from the lower socket. Astra keeps its 15-row registration and passes forward reach into the chain. Village shares the fourth row with the throat and distributes the net rotation over the neck and atlas. The residual at the skull preserves its authored transform. Sippy and Roma each have 197 vertices influenced by a new cervical joint. In the first 0.4 seconds of the unmodified Sequence playback the new joint moved 1.35° for Sippy and 5.07° for Roma before stress poses were applied. The worst absolute deviation from unit total weight is 0.0000000298. Hummin remains outside this human fitting pass.

All images use existing Sip-Stack assets. No external material was added.
