# Test log · 2026-11-27

- `npm test`: six tests pass: supporting spawn, continuous bridge-to-lab route, rail blocking, counter/NPC blocking, wall line of sight, interaction distance.
- Native Blender mesh QA: all 15 proxy volumes pass independently; 12 triangles each, 180 triangles total; unit scale, no boundary/non-manifold edges, degenerate faces, duplicate vertices or inverted islands. No UVs required for invisible physics. Accepted warnings: scene volumes intentionally sit above/below global Z=0.
- Solid and wire multiview review sheets rendered and inspected under docs/. Floor/wall/rail layout and doorway are continuous with clear passage.
- Browser preview: edited splat colour/orientation verified visually; walked bridge into workshop; host visible with opaque material; nearby E prompt opens dialogue; topic selection updates copy; workstation targeting opens desktop directory. Browser console had no warnings/errors during these checks.
- In-app browser denies pointer lock. Drag-look fallback works. Native desktop browser pointer lock must be checked separately.
- Fixed drag release accidentally activating an interaction. Modal input clears movement; browser native dialog provides focus containment.
- Build and final production checks recorded in STATUS.md.
- Final quantized host mesh verified visually in browser; no deformation/placement regression observed. Panorama launch and return restore the saved lab pose. Final `npm test`: 6/6; `npm run build`: pass. Build reports a large PlayCanvas bundle warning (2.28MB uncompressed); no build errors.
- Production smoke check: https://blumsall-sys.github.io/lab5-treehouse/ loads landing and all 3D assets. Walked bridge into workshop on the hosted build, verified opaque animated host and E prompt. No console warnings/errors during hosted loading. Screenshot saved as gameplay-preview.png.
- During preview teardown, Vite reported G: drive EBUSY on a documentation file watcher. Local dev config now polls and ignores docs/source-assets/.git. Restarted successfully on port 5173. This server-only change does not alter production output.
- Not claimed: real mobile device QA, Firefox QA, low-power GPU QA, five-minute memory/performance profile, 30Mbps time-to-interactive, all-angle furniture fit. This is a first playable test with conservative authored proxies.
