# Sippy and Roma’s hands

Open [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-sippy) or [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/heroes/cast-roma) in **Upgrade**. Select **Emote** and focus on **Hands**. Pause as Sippy checks his watch or Roma waves. Rotate around Roma’s thumb to see where the pad joins the palm. Then look between the curled fingers of each resting hand.

![The previous Upgrade above the revision. From left to right, Sippy’s watch hand and curled fingers, then Roma’s wave and curled fingers.](media/hero-hands.webp)

## What changed

In the earlier hands, closely spaced sections fused into small bridges between fingers. The right hand on each character showed the problem particularly clearly. Some terminal sections tapered so sharply that the fingertips looked pointed. Roma’s waving thumb stayed nearly straight all the way from the wrist.

The revised hands retain each character’s wrist and finger curl. The sections spread apart beyond the web and end in rounded pads. Each nail uses shading attached to the same skin as its finger. Sippy’s thumb motion has a narrower influence so it clears the index finger. Roma’s wave bends through the thumb and opens out from a fuller pad. The thumb keeps the same segment lengths through that change in direction.

This applies to both hands of the two Heroes in Upgrade. The Astra guides use a separate mesh. Hummin, People and Original keep their existing hands.

## Checks and limits

Serve `docs/` at `$URL` and set `CHROME` to the Chromium executable if needed.

```sh
python tools/check-upgrade-hero-hands.py "$URL"
python tools/check-upgrade-heroes.py "$URL"
```

* Each hand formed one connected surface open at the wrist, with five separate nail regions and no bridges between digits. The high and mobile versions share the same hand geometry.
* The crossing test sampled seven stages of each left-hand morph and both fixed right-hand shapes. Across those 16 shapes it found no edge crossing the interior of a separate triangle.
* The existing gesture, walk and run checks passed for Sippy, Roma and Hummin. The comparison above uses close cameras at rest and 51 ticks into the gesture sequence.

The crossing test excludes triangles that share a vertex. It cannot rule out intersections between samples, coplanar overlaps or contact with clothing. At high zoom the skin still shows some facets. The resting fingers keep a fixed curl, and the nails have no raised geometry.
