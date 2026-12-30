# ISG visitor hands

Pause [Visitor 01](https://sip-coder.github.io/Sip-Stack/#upgrades/isg/tours-isg01) in **Upgrade** during the walk. The thumb now opposes the fingers as they curl. Step forward to watch the little finger trail the index. During the stop, orbit from the guide cover to the thumb on the printed side.

![Prior Upgrade above the revision. Visitor 01 walking, Visitor 02 at rest, Visitor 01 holding the guide and Visitor 04 reading the reverse.](media/museum-grips.webp)

The 60 free hands previously swung as rigid parts. Each now has one connected surface through the palm, thumb and finger webs. The original moving wrist drives the hand. Finger joints bend with the stride and settle independently at the artwork. A single subdivision pass rounds the fingers. The skin chart follows the nails, tendons and creases.

The 12 guide grips keep the original paper, wrist and finger positions. The revision blends shading where the fingers meet the palm and places the cuticles on the curved nail beds. The pinch still uses overlapping skin surfaces and maintains a steady grip throughout the reading action. There is no page turn.

## Checks

Serve `docs/` at `$URL` and set `CHROME` to the Chromium executable.

```sh
python tools/check-upgrade-museum-hands.py "$URL"
python tools/check-upgrade-leaflet.py "$URL"
python tools/check-upgrade-visitor-clearance.py "$URL"
```

All 36 visitors passed. Across 1,680 free-hand poses, the single open wrist rim sat at least 2.07 mm inside the forearm at the sampled points. No visible triangle flipped against its skin normals. Each finger moved at least 6.15 mm relative to its own wrist and each thumb at least 5.82 mm. The largest change in any measured joint segment was below 0.197 mm. Returning to the same time restored identical hand positions.

The leaflet check covered 192 poses, including all 12 readers. The largest gap between a pad and the print envelope was below 0.046 mm. The clothing and bag screen estimated 14.96 mm minimum hand clearance across 1,836 frames. That screen samples a 5 mm grid and does not measure continuous collision distance.

For the visual comparison, the top row uses `94a270b` with the same camera and lights. A separate 18-frame comparison on Visitors 01, 02 and 04 found identical positions outside the free hands, including the faces, sleeves, guide and supporting grip.
