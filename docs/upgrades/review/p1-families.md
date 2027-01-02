# Codex P1 · 1C · Family neck fits

[Draft #442](https://github.com/Sip-Coder/Sip-Stack/pull/442) depends on [#437](https://github.com/Sip-Coder/Sip-Stack/pull/437) and [#432](https://github.com/Sip-Coder/Sip-Stack/pull/432). Cloud 10 reviews independently. Roma coordinates landing.

[Desktop PDF](p1-families.pdf) · [Pose results](p1-poses/results.txt) · [Nape output](p1-poses/nape.txt) · [Character gate](p1-poses/characters.txt)

## Reading the sheets

Columns show front, profile and back. Read down from neutral through +70° and −70° yaw, +45° and −45° pitch, then +35° and −35° roll. Each 384 px square is a 4× study of a 96 px detail. Desktop uses 1440×900, tablet 768×1024 and phone 390×844. Phone requests low tier, the other two request high. The test injects poses at the studio sockets and keeps the same framing under common lighting. It hides secondary portrait accessories for campus and clips foreground vines for Astra. Roma’s hair covers the rear join in several views.

|Subject|Desktop|Tablet|Phone|Rest front/profile|Worst / neutral|Phone ms|
|---|---|---|---|---:|---:|---:|
|Uni Aline|[View](p1-poses/desktop-74.webp)|[View](p1-poses/tablet-74.webp)|[View](p1-poses/phone-74.webp)| 1.053 |0.850| 208.1 |
|ISG Visitor 07|[View](p1-poses/desktop-138.webp)|[View](p1-poses/tablet-138.webp)|[View](p1-poses/phone-138.webp)| 1.288 |0.836| 223.1 |
|Sip Academy Aline|[View](p1-poses/desktop-215.webp)|[View](p1-poses/tablet-215.webp)|[View](p1-poses/phone-215.webp)| 1.053 |0.850| 183.6 |
|Astra Grape picker|[View](p1-poses/desktop-17.webp)|[View](p1-poses/tablet-17.webp)|[View](p1-poses/phone-17.webp)| 0.944 |0.925| 333.4 |
|Village Harvester|[View](p1-poses/desktop-6.webp)|[View](p1-poses/tablet-6.webp)|[View](p1-poses/phone-6.webp)| 0.951 |0.846| 248.5 |
|Village Cellar worker|[View](p1-poses/desktop-9.webp)|[View](p1-poses/tablet-9.webp)|[View](p1-poses/phone-9.webp)| 0.975 |0.872| 252.9 |
|Heroes Sippy|[View](p1-poses/desktop-0.webp)|[View](p1-poses/tablet-0.webp)|[View](p1-poses/phone-0.webp)| 1.011 |0.990| 285.3 |
|Heroes Roma|[View](p1-poses/desktop-1.webp)|[View](p1-poses/tablet-1.webp)|[View](p1-poses/phone-1.webp)| 1 |0.792| 307 |

## Measurements and scope

Run `python tools/check-upgrade-neck.py http://127.0.0.1:8794 --families-only` against a server rooted at docs. The default command also runs Equip. This capture used Chromium with software OpenGL and NECK_GL=1. The phone column gives median elapsed milliseconds for seven pose updates and synchronized front renders at the fixed study resolution on a shared host. It estimates the cost of the complete probe in an emulated viewport. A physical phone and isolated neck cost remain unmeasured.

At 15 stations between sockets, the test expands a centered span to the first background pixel on either side, capped at half the image width. Each side must cover at least six pixels. The table compares the narrowest front and profile spans at rest and the lowest posed span relative to its own neutral view. These silhouette ratios include occluding hair and clothes. They cannot establish anatomical head proportions or prove hidden surfaces intersect. The separate nape check measures surface continuity during authored motion.

Campus and ISG use a 16-row shared cervical loft with skin tint from the lower socket. Astra keeps its 15-row registration and passes forward reach into the chain. Village blends the shoulder rings through the neck and atlas, sharing the fourth row with the throat. Sippy and Roma each have 197 vertices influenced by a new cervical joint. The worst absolute deviation from unit total weight is 0.0000000298. Hummin remains outside this human fitting pass.

All images use existing Sip-Stack assets. No external material was added.
