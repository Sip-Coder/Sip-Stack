# ComfyUI reference graphs

These are ComfyUI **API** prompts for a trusted local server. Run the commands in the parent motion directory. Preflight checks registered nodes, options, required inputs, numeric bounds and link output types. The server remains authoritative. The client makes no model downloads. Only use reviewed graphs and node implementations.

## First CPU pass

1. Use a dedicated environment for [ComfyUI](https://github.com/Comfy-Org/ComfyUI). The smoke test used tag v0.3.76 on loopback with CPU PyTorch 2.7.1, torchvision 0.22.1 and torchaudio 2.7.1, its requirements with transformers below 5, and no custom nodes. This describes the test environment. Revalidate on a maintained release before deployment.
2. Start `python main.py --cpu --disable-all-custom-nodes --listen 127.0.0.1` from ComfyUI. Place a short constant-rate clip called host-pass.mp4 under its input folder. To reproduce with the studio capture, run `ffmpeg -ss 2 -i /tmp/takes/host.mp4 -frames:v 48 -vf scale=384:576 -an /path/to/ComfyUI/input/host-pass.mp4`.
3. Run `python comfy.py workflows/reference.json` and then repeat with `--run`. Set `--port` if needed. The run prints the prompt ID and output paths relative to the ComfyUI output directory. Save this log with the source, graph, version and take ID. Check dimensions, duration and frame count with ffprobe.
4. The reference branch removes audio, extracts the first frame as a slate and writes a video under foundry. Auto format avoids an explicit MP4 enum bug in the tested version. LoadVideo decodes the whole clip, so trim long takes first. A 410-frame RGB batch at 384×576 alone needs about 1 GiB in float32. Keep the original clock when merging chunks.

## Generation lanes

Use a separate GPU server bound to loopback. Save a working copy of the graph and edit the positive prompt, seed and shot length. Pin every weight and plugin revision on the take sheet. The output of either graph is a **reference**. Compare it with a motion brief before spending time on tracking.

- **Wan 2.1** · `python comfy.py workflows/wan.json`. The graph uses built-in nodes and the [native Wan layout](https://comfyanonymous.github.io/ComfyUI_examples/wan/). Place the three named files in models/diffusion_models, models/text_encoders and models/vae respectively. The 1.3B FP16 model generates 81 frames at 832×480, played at 16 fps. Keep length at 4n+1. Start at 33 frames to check memory. The FP8 text encoder and offloading behavior depend on the device. Inspect the silhouette for foot swaps, changes of handedness, occluded wrists and impossible props.
- **AnimateDiff research only** · `python comfy.py workflows/animatediff.json`. This skeleton uses the Gen1 node from [AnimateDiff-Evolved](https://github.com/Kosinkadink/ComfyUI-AnimateDiff-Evolved/blob/9257651221002dcba0a12f9cff37e1944e58fb60/animatediff/nodes_gen1.py). Use an isolated compatible server with that extension enabled. The two names are intentionally unfilled. Match a cleared SD 1.5 checkpoint to a compatible cleared motion module. Start with one 16-frame batch, 512×512 at 8 fps. Increasing the context or batch increases memory pressure. Check the join before trying overlapping windows. Do not promote academic-only weights to commercial production.

For an approved and fully provisioned graph, repeat its preflight command with `--run --timeout 3600`. A client timeout does not cancel the server job. No diffusion inference was executed during the CPU smoke test.
