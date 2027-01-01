# Hands at Villa Solara

Open [Sippy](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-sippy) or [Roma](https://sip-coder.github.io/Sip-Stack/#upgrades/astra/tours-roma) in **Upgrade**. Check the watch or bracelets at rest. Pause around 1.6 seconds and rotate from the back of the waving hand to the palm. Around six seconds the fingers open partway as the guide invites the visitor forward. Rotate toward Sippy’s trouser pocket to see the other thumb.

![Prior Upgrade above the revision. From left to right, Sippy’s resting hand, his pocket thumb, Roma’s open palm and the back of Sippy’s hand during the greeting.](media/astra-hands.webp)

## What changed

The old moving hand used separate tubes and round caps. The fingers met a straight edge on the palm, the thumb overlapped the side and some nails looked like raised beads. The revised hand shares a continuous surface from the forearm through the web of each finger. The thumb turns towards the palm as the fingers relax. Skin shading follows the tendons, palm creases, joints and nail beds.

Both guides retain their own wrist position, skin tone, gesture timing and accessories. The free hand uses the campus finger solver with the wrist frame measured from the posed Astra sleeve and palm. The other hand keeps its pocket pose. Its thumb now shares a curved surface with the visible palm and bends through the existing joint towards the original fingertip. Roma’s bag obscures most of that thumb.

This applies to Sippy and Roma in Astra’s Upgrade pane. Hummin, People and Original retain their existing hands.

## Checks and limits

With `docs/` served at `$URL` and `CHROME` set to Chromium, run

```sh
python tools/check-upgrade-astra-hands.py "$URL"
python tools/check-upgrade-guides.py "$URL"
python tools/check-upgrade-guide-portrait.py "$URL"
python tools/check-upgrade-campus-fingers.py "$URL"
python tools/check-upgrade-campus-fingers.py --seated "$URL"
```

* The moving hands matched all 24 points on each wrist over 193 samples per guide, including both ends of the 24-second loop. Seeking backwards reproduced the same positions. Each fingertip moved at least 21.6 mm relative to the palm. The greatest measured change in a joint span was under 0.40 mm.
* The geometry checks covered 499,484 moving-hand triangles and 2,772 pocket-hand triangles. Each visible thumb joined the palm. Each nail region stayed on its own finger. The checks found no flipped faces or crossing edges away from shared seams.
* The existing gesture, portrait and hand checks passed, including 2,200 standing and 544 seated campus hand samples.

The checks sample the motion at eight frames per second and test the tucked hand once in its local frame. They do not measure clearance against every garment or accessory. The pocket fingers remain concealed. Nail detail is shaded, and the fingertips can still look angular at very high zoom.
