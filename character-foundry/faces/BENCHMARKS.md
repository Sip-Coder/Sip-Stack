# Four-character review record

The reference checkout was Sip-Stack 19dab4f with the desktop bench runner layered on top. Captures used the gallery’s Three.js r170, Chromium 155 on desktop software rendering, MediaPipe 1.5.0 with the task pinned in landmarks.py, and ComfyUI 0.50.0 on CPU. The original five-angle references were established at b434cb8. These numbers are artistic regression references for this cast and framing. They do not establish likeness, lifelike acting or commercial clearance.

## First review priorities

| Appearance | What to inspect | Evidence and decision |
|---|---|---|
| Sippy 000 | Mouth shape at rest and under surprise | The rehearsal never seals. Its minimum signed central gap is 6.07 mm. The native focus target still leaves 3.24 mm. Inspect the dedicated contact study before attempting speech. Keep the expressive smile in the neutral design. |
| Roma 001 | Blink recovery, lash corner contact and profile | The aperture signal passed while the drawn crescent moved in the wrong direction. Inspect both blinks and the 45° angle. Her far contour also gave the largest multi-view error. Do not fit a narrower jaw from that contour. |
| Chef Leo 027 | Lip clearance under the moustache | Largest jaw-width change of the group, 2.19%. Compare rest, welcome and surprise from 55° and check whether facial hair stays seated. The raw jaw score ran opposite the observed lip motion. |
| Aline 074 | Quiet mouth, lower lids and cheek highlights | Only 0.51 mm mouth excursion in the authored work sample. Collect an intentional speaking take for speech calibration. Under frontal grazing light 1.9% of the screen-right cheek sample reached 255 in at least one channel. Retain freckles when investigating lighting. |

## Identity and measurement reliability

MediaPipe detected 14 of 20 references, including all frontal and ±35° views but only two of eight ±70° views. Keep every profile in the contact sheet. Record an undetected face as missing. The proportion screen held all twelve directed cross-character swaps on this small set. This does not measure general recognition accuracy.

| Subject | Held-out contour error | Authored jawOpen r | Authored projected gap r | Rehearsal landmark peak | Tracked surface peak |
|---|---:|---:|---:|---:|---:|
| Sippy | 10.27% | 0.23 | 0.79 | 5.13% | 0.152% |
| Roma | 23.11% | −0.08 | 0.91 | 7.44% | 0.159% |
| Chef Leo | 7.66% | −0.49 | 0.95 | 2.03% | 0.442% |
| Aline | 11.72% | −0.17 | 0.32 | 1.98% | 0.430% |

Contour error is the worst frontal residual after fitting the two 35° views. Percentages use projected iris-center distance. Correlations compare each signal against native mouth separation over 151 samples per actor, 10 seconds at 15 Hz including both endpoints. The last two columns measure independent maxima on the separate held-camera rehearsal. At the largest detector displacement for each Hero the corresponding original triangle point moved less than 0.001%. Review both detector flags, especially at blinks. Keep the fixed surface measurements alongside the detector estimate.

## Directed motion

The rehearsal has 481 numeric samples over eight seconds per actor. Widths are relative to the opening pose, forward displacement and lip steps are in scene millimetres at 60 Hz. Probe spacing and stylization vary by character. The limits are declared in check_take.py.

| Subject | Cheek widening | Cheek advance | Jaw width drift | Largest lip step | Chin down / back during surprise |
|---|---:|---:|---:|---:|---:|
| Sippy | 0.965% | 1.446 | 0.047% | 0.840 | 2.83 / 3.33 |
| Roma | 0.735% | 0.973 | 0.012% | 0.503 | 2.66 / 2.36 |
| Chef Leo | 0.145% | 0.730 | 2.191% | 0.395 | 5.58 / 1.38 |
| Aline | 0.155% | 0.894 | 1.381% | 0.422 | 5.98 / 1.32 |

Each directed rehearsal closed both eyes twice. Relative to local open span, the closing phase took four ticks, the hold five to seven ticks and recovery five to six ticks. Physical gaps are used on three characters and an aperture driver on Roma. Opening and ending pictures matched exactly. Sixteen rendered backward seeks were exact and 36 overlapping renders agreed with the tracked replay. The control-space and geometry studies are separate. [Bridge notes](BRIDGE.md) describe which movements are coupled, the disposable corrections and which judgments remain manual.

## Release decision

Keep all outputs experimental. Request independent review of identity, blink corners, lip release into speech, teeth, tongue, cheek volume and lighting. Check GPU and phone behavior separately. Reconfirm asset and model rights at release. No approval follows from a clean numerical run.
