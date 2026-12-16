# Sip Academy playtest

[Play Sip Academy](https://sip-coder.github.io/Sip-Stack/#uni) · [Controls and test commands](../docs/campus/README.md) · [Equipment review](atlas.md)

**Keep the compact toolbar. Reduce interruptions on the way to a lesson.** From the entrance I could see Mira and the option to meet her. The harder part came after choosing a goal. As I followed a batch, a new interaction could appear for a bench I was passing. At the next stop the worker, text, music and equipment list all asked for attention at once. It was easy to lose track of what happened to the drink.

## Two ways to arrive

| Standard | Quiet mode | Tools open in Quiet mode |
| --- | --- | --- |
| ![Mira at the gate with the compact toolbar](play-default.jpg) | ![Mira with a single Tools menu beside sound, settings and fullscreen](play-quiet.jpg) | ![Tools opens Walks, Journal, Film and Map](play-menu.jpg) |

Standard keeps one-tap access and the soundtrack. Guided travel now hides prompts for passing benches, and audio softens while you read. Quiet mode is available before Start and in Settings. It groups four actions under Tools, steadies the trail, pauses music and automatic demonstrations, and leaves a softer outdoor ambience. Go back to Standard by switching Quiet mode off. Your earlier settings return.

## Follow one orange

For a first visit, open **Walks → Try Juice**. At the orchard, notice which fruit goes on to the washer. At the extractor, see what the screen lets through. The distributor splits the batch between a restaurant and a shop. Visit them in either order, then try the field check. **Continue** in the journal brings you back after a detour. The chef’s mystery and the sketch collection can wait.

| First Quiet mode draft | Revised lesson | Equipment inspection |
| --- | --- | --- |
| ![The sorter is cropped and the text asks the learner to watch a movement](play-first-draft.jpg) | ![The sorter and the oranges are both visible, with a question about fruit selection](play-lesson.jpg) | ![The picking bag is paused with numbered parts and a Play control](play-inspect.jpg) |

The first draft stopped motion but still asked me to watch the sorter turn the fruit. I also had to scroll past the explanation to discover the tools. Now a question draws attention to something you can learn while the scene is still. The phone's **Tools ↓** link goes straight to equipment. A close-up waits for **Play** in Quiet mode, and returning keeps your place in the lesson.

## What broke during the review

- A guided run from Carbonation to Apple grading could snag at the edge of an obstacle. The run now clears it at each of the three tested frame rates.
- A portrait map control could overlap the way back to the walk. The controls now have separate touch targets.
- The equipment viewer could count a failed first draw as a visit. The notes now stay available during recovery, and credit waits for a successful draw.
- A phone could crop the worker or hide the focus of a film shot. Lesson framing now accounts for the operator. Ten film shots received camera adjustments.

## How I checked

I started with empty browser storage and played through the entry, exploration and lesson controls in Chromium. I used accelerated browser checks for exhaustive routes and retries, and reviewed rendered views separately.

| Area | Coverage |
| --- | --- |
| Learning | All 15 academies and 145 visits in guided phone and manual desktop runs. Both delivery orders, incorrect and correct answers, replay, reload and lesson framing. |
| Exploration | Both chef outcomes, all 15 sketches, seven interiors, the upper walkway, swimming and five exits, wildlife, bridges, the sun and the herbarium. |
| Travel | All 81 trolley origin and destination combinations, seven cellar boarding points, map travel, interruption and arrow-key looking while following a route. |
| Media | Three frames per film shot across 21 shots. All nine songs decoded. Audio levels, mute, pause and restoration checked in the browser audio graph. |
| Rendering | Light, Adaptive and High settings, simulated missing texture uploads, resizing, graphics context loss and recovery. Automated construction and animation checks on 584 models. |
| Maintenance | Checked module reachability, duplicate loading, unused bindings and the standalone build. Removed unused rendering work, stale imports and obsolete settings. |

These are browser observations and repeatable checks. Phone sizes were emulated, audio output was muted, and the model checks do not establish physical accuracy. Comfort varies by person. The most useful next observation on a real phone is whether a new player can explain what changed at the first two stops and find their way back after inspecting a tool.
