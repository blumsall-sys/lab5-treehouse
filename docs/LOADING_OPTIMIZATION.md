# Browser loading optimization - 2026-11-27

The browser release now uses the current live Blender splat transforms, cropped to the bridge/workshop envelope indicated in the supplied front/top screenshots. The new Golden-Hour Pacific Northwest Wilderness Panorama is the environment background, encoded at 2048 x 1024 WebP (597,786 bytes). Original Blender point clouds remain untouched. Backup: source-assets/optimization/Before_Optimization.blend.

## Preservation and asset QA

Protected browser coordinates: x [-7,6], y [-2,11], z [-22,3], including the interior walls, ceiling, host, computer and bridge margins. Every interior sample is retained: 1,802,301. Exterior retains 971,107 of 1,683,460; 712,353 distant samples removed. Splat support overlapping the envelope is retained conservatively using 3 x maximum scale. Full-resolution LOD0 contains 2,773,408 samples. Source records within the protected volume have identical before/after SHA256; see SPLAT_PRESERVATION.json. SOG still uses its normal lossy attribute encoding; the hash verifies crop preservation before encoding, not byte-identical compressed output.

Host and terminal use lossless meshopt compression and vertex reordering only. No additional mesh simplification, quantization, texture downscale, rig or animation edits. Host: 255,040 triangles, IDLE ACTION and TALKING ACTION. Terminal: 58,742 triangles. GLB roundtrip validation confirmed both animation names. Existing Blender geometry QA remains applicable because topology/deformation were not edited. Browser walk-through verified room depth, host rendering/animation and exterior canopy composition.

## Loading and caching

Previous visual startup waited for 68,690,067 bytes in serial. New coarse-first startup observed 12,675,462 visual asset bytes across 17 requests, then native spatial LOD streaming refines nearby detail. About 81.5% fewer scene asset bytes before interaction. Engine JS (~586 KB gzip), HTML/CSS/content and audio are additional. Initial coarse rendering is temporary; full near samples remain available. Full-detail distance is 12 units, multiplier 3, distance-based budget LIMIT with no global count cap. Levels 1/2 are progressively decimated previews; LOD0 is not decimated. Not all retained detail is required before walking.

Host: 22,798,148 -> 7,352,464 bytes. Terminal: 5,132,320 -> 2,505,644 bytes. Environment: 1,836,688 -> 597,786 bytes. The complete streamed tree includes multiple LOD versions (43,316,174 bytes); do not confuse the full package with the small startup subset.

Engine is imported only on Enter, with a small landing bundle. Independent environment/mesh/world loading runs concurrently. Mobile skybox cubemap is 512 rather than 1024 when coarse pointer is detected. Existing balanced DPR cap remains 1. Native LOD URLs are preserved for relative texture/chunk resolution.

Service worker caches only content-addressed assets under assets/optimized on this project's own scope, cache-first. It does not cache HTML/content manifests. New versions use hashed paths and old scene entries are pruned against the current manifest. Settings has Clear saved scene files. Cache failures fall back to normal network/HTTP caching. Browsers can evict storage; private sessions and clearing site data remove it. No persistent-storage permission is requested. Reload still decodes assets and prepares GPU resources; this is not a zero-cost revisit or a guaranteed fully offline app.

## Verification

Local production preview: cold startup 906 ms, warm startup 604 ms. These are desktop localhost measurements, not slow-network or real-phone benchmarks. Warm startup reused all 17 scene files / 12,675,462 bytes, with zero scene asset fetches. Clearing the saved scene cache was checked in settings. Final build passes; 20 tests pass. Mobile layout CSS was not changed. Proof: optimized-workshop.png and optimized-canopy.png.

References: https://developer.playcanvas.com/user-manual/gaussian-splatting/building/lod-streaming/ and https://developer.mozilla.org/en-US/docs/Web/API/Cache .

## Hosted verification

Published source 3f51341af4008acda9cf1498118ecbdcd6227d2e. GitHub Actions run 46075376134: build and deploy successful. Live browser: cold interactive 2,406 ms, warm interactive 859 ms. Warm startup reused all 17 asset responses and made zero scene asset fetches. Reported Content-Length totals were 10,469,602 bytes on HTTPS (host compression), versus 12,675,462 raw response bytes in the local preview. These counts exclude engine/app/audio requests and do not claim to measure total network traffic. No hosted console errors/warnings observed. Published bridge-to-workshop traversal and new panorama reviewed. Proof: optimized-canopy-live.png.

To regenerate mesh assets, install @gltf-transform/core@4.3.0, @gltf-transform/functions@4.3.0, @gltf-transform/extensions@4.3.0 and meshoptimizer@0.25.0 under source-assets/optimizer with npm --prefix, then run tools/compress_runtime_meshes.mjs. Blender source export uses tools/export_web_optimization.py through tools/blender_rpc.py, followed by the two documented 25% preview decimations and tools/build_streaming_assets.py. Never decimate world-lod0.ply. All intermediate source assets remain ignored locally.
