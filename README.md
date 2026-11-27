# Lab5 Canopy Lab

First-person browser prototype built from the owner's edited Blender treehouse scene. Cross the bridge, talk to the animated host, and use the computer to browse the walkable lab and coming-soon private demonstrations. The private-demo cards link explicitly to https://www.benlum.ca/contact-me .

## Run

Node 22+, then `npm ci`, `npm test`, `npm run dev`. Production: `npm run build` and `npm run preview`. GitHub Pages builds from `main` through `.github/workflows/pages.yml`. All runtime paths are relative for project Pages hosting.

WASD/arrows move; mouse or drag looks; E/click interacts; Escape pauses; Menu exposes settings, reset and collision guides. Touch uses a left stick and drag-look, with one contextual interaction prompt. Menu settings include Ambience on/off and sound volume. Supplied wind loops outdoors, footsteps play during actual movement, computer interaction plays its startup effect, and interface interactions play clicks. Audio starts only after a user gesture. The DOM directory remains accessible without entering 3D.

## Assets and scene

`public/content/world.json` is the shared collision/spawn manifest. Blender Z-up is converted once to browser Y-up: `(x,y,z) -> (x,z,-y)`. Collision uses a single fixed-step kinematic controller, a horizontal circle with a 1.75m vertical interval, and analytical sloped support planes. The baked splats are visuals only. Meshes use opaque materials to write depth before splat composition.

Raw PLYs and .blend working copies are local and ignored under `source-assets/`. The owner’s original scene and downloads are unchanged. The current reviewed scene is `source-assets/Lab5_Rear_Windows_Audio.blend` (38 proxies, 456 triangles). `Before_Rear_Audio_Revision.blend` preserves the unsaved scene state before this revision. Runtime SOG exports preserve edited point positions, SH DC colours, opacity, scale, rotation, and object transforms. The source Blender point clouds contain DC radiance only; no higher SH bands were invented. Both clouds remain independently aligned rather than being destructively merged. The exterior panorama is used solely as an environment background, converted to a skybox cubemap at runtime. Supplied WAV originals stay local; runtime MP3 copies and conversion details are in `docs/AUDIO_REGISTER.json`.

See `docs/STATUS.md`, `docs/DECISIONS.md`, `docs/TEST_LOG.md`, and `docs/ASSET_REGISTER.json`. Asset rights remain with their respective owners/providers; this repository is not an unrestricted asset library. PlayCanvas, Vite and SplatTransform use MIT licences.

## Limits

Desktop test build. Initial 3D payload is approximately 67MB before transfer compression, plus the exterior background image, above the handoff’s proposed 30MB budget. No 60fps or 10-second loading claim is made. Portrait/landscape responsive layouts have been checked in browser viewports; real mobile/Firefox/low-power testing remains outstanding. Panorama demo routes are removed. No AI service, analytics, source photographs, audio autoplay, or runtime secrets.

## Re-export

`tools/blender_rpc.py` talks to the local Blender MCP add-on's documented null-delimited execute protocol on localhost:9876. Review scripts before running: they use this owner's Windows workspace paths. `build_assets.py` records the initial export process; `refine_assets.py` is an abandoned slow Blender animation reduction attempt and should not be rerun. The successful runtime mesh pipeline used glTF Transform 4.3.0 weld, simplify, resample and quantize plus `optimize_glb.py`. `review_collision.py` renders solid/wire QA. Keep originals and inspect exports before replacement.
