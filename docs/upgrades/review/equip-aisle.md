# Sip Equip aisle walks

The previous trousers exposed a rounded thigh end in front and a shelf beneath the back pockets. The upper leg panels now meet the waistband and bend with each thigh. A periodic cubic spline eases the transfer of weight through the hips, shoulders and swinging arms. The feet retain their recorded height, spacing and pitch. Their fore-aft travel eases through the loop.

![Matched front, oblique, rear and full-length views of the same four aisle walkers before and after the trouser and gait changes](media/equip-aisle.webp)

These are matched **Upgrade** renders against `3546077`. Percentages refer to each guest's stride. The stills show the garment fit. They cannot establish smooth motion by themselves.

## Coverage

I checked front, oblique, side, raised oblique and rear views at 5%, 26%, 50%, 68% and 88% of the stride. The 13 appearances reuse several actors.

- Tasting guests with a satchel — Winery #7, Brewery #15, Juice #67, Health #83, Protein #91 and Regional drinks #123
- Café customer with a satchel — Coffee #31
- Tasting guests without a satchel — Kombucha #51, Water #59, Milk #75, Energy #99, Carbonated #107 and Fermented dairy #115

## Motion checks

The table reports the largest change in displacement between successive intervals across all 13 appearances, including the loop boundary. Each interval lasts 1/96 of that actor's stride. A lower value means less abrupt movement at that sampling rate.

| Joint | Before | Revised |
| --- | ---: | ---: |
| Hip | 4.23 mm | 1.25 mm |
| Elbow | 8.33 mm | 1.94 mm |
| Knee | 19.08 mm | 9.73 mm |
| Shoe | 15.10 mm | 4.22 mm |

The hips still rise 43.2–45.7 mm per stride. Across 1,248 sampled poses the lowest shoe point stayed within 0.45 mm of floor height. The 18 outer leg-to-waist attachments met within 0.001 mm. Both leg segments retained their authored lengths. The test also seeks back to a previously sampled pose.

These are in-place walks. Shoe travel changed by up to 12.65 mm fore and aft, and the floor check measures vertical contact only. A crease remains at the inner leg in some close views. The bag stays fixed to the belt and the elbow fold is still sculpted.

Run with the site's `docs/` directory served locally.

```sh
python tools/check-upgrade-equip-aisle.py http://localhost:8000
python tools/check-upgrade-equip-stride.py http://localhost:8000
```
