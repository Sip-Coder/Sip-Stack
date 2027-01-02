# Round 4b · Rear hair under hats

Each worker has 17 rounded locks with separate smaller strands that diverge near the tips. The groom is built in head space before the hat compresses it. Each lock has closed ends and its own surface normals and fibre directions.

## Studio plates

The paired images show rear and rear three-quarter views side by side on desktop and stacked on tablet and phone. The six-view plates include the front three-quarter view, profile, rear and under-brim details. All views use the studio fibre shader at time zero.

| Worker | Desktop 1440 × 900 | Tablet 768 × 1024 | Phone 390 × 844 |
| --- | --- | --- | --- |
| Harvester | [Pair](p1-fibres/cast-harvester-desktop-orbit.webp) · [Six views](p1-fibres/cast-harvester-desktop.webp) | [Pair](p1-fibres/cast-harvester-tablet-orbit.webp) · [Six views](p1-fibres/cast-harvester-tablet.webp) | [Pair](p1-fibres/cast-harvester-phone-orbit.webp) · [Six views](p1-fibres/cast-harvester-phone.webp) |
| Cellar worker | [Pair](p1-fibres/cast-cellar-worker-desktop-orbit.webp) · [Six views](p1-fibres/cast-cellar-worker-desktop.webp) | [Pair](p1-fibres/cast-cellar-worker-tablet-orbit.webp) · [Six views](p1-fibres/cast-cellar-worker-tablet.webp) | [Pair](p1-fibres/cast-cellar-worker-phone-orbit.webp) · [Six views](p1-fibres/cast-cellar-worker-phone.webp) |
| Oarsman | [Pair](p1-fibres/cast-oarsman-desktop-orbit.webp) · [Six views](p1-fibres/cast-oarsman-desktop.webp) | [Pair](p1-fibres/cast-oarsman-tablet-orbit.webp) · [Six views](p1-fibres/cast-oarsman-tablet.webp) | [Pair](p1-fibres/cast-oarsman-phone-orbit.webp) · [Six views](p1-fibres/cast-oarsman-phone.webp) |
| Pier hand | [Pair](p1-fibres/cast-pier-hand-desktop-orbit.webp) · [Six views](p1-fibres/cast-pier-hand-desktop.webp) | [Pair](p1-fibres/cast-pier-hand-tablet-orbit.webp) · [Six views](p1-fibres/cast-pier-hand-tablet.webp) | [Pair](p1-fibres/cast-pier-hand-phone-orbit.webp) · [Six views](p1-fibres/cast-pier-hand-phone.webp) |
| Packing operator | [Pair](p1-fibres/shots-4-desktop-orbit.webp) · [Six views](p1-fibres/shots-4-desktop.webp) | [Pair](p1-fibres/shots-4-tablet-orbit.webp) · [Six views](p1-fibres/shots-4-tablet.webp) | [Pair](p1-fibres/shots-4-phone-orbit.webp) · [Six views](p1-fibres/shots-4-phone.webp) |

![Harvester in the studio from behind and at a three-quarter angle](p1-fibres/cast-harvester-desktop-orbit.webp)

## Rear silhouette

The check samples the bottom edge of the full projected groom every millimetre across the central 120 mm. Depth measures how far the hairline rises between two tips within 16 mm on either side. Values below are from the desktop view in head coordinates. They measure the shape of the groom, independent of skin colour and image lighting.

| Worker | Deepest gap at 602d1c1 | Deepest gap after fitting | Gaps at least 5 mm deep after fitting |
| --- | ---: | ---: | ---: |
| Harvester | 10.6 mm | 19.1 mm | 11 |
| Cellar worker | 10.8 mm | 25 mm | 11 |
| Oarsman | 10.3 mm | 23 mm | 5 |
| Pier hand | 6.5 mm | 18.5 mm | 10 |
| Packing operator | 14.6 mm | 17.9 mm | 7 |

Each earlier groom had 29 open strips with 1,044 boundary edges in total. Each replacement has 34 separate closed components and zero boundary edges. The regression requires at least three separate gaps and one at least 15 mm deep, with hair in every sampled column.

Run `tools/check-upgrade-worker-locks.py` and `tools/check-upgrade-hat-hair.py` against a server rooted at `docs/`. The former checks the five grooms on desktop, tablet and phone. The latter checks posed vertices and edges against the actual hat triangles.
