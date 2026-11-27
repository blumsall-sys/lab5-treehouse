# Test log · 2026-11-27

## Rear-window/audio revision

- 18/18 tests pass: previous regressions plus reaching the rear windows and left rear bay, rotated perimeter blocking, absence of arrow symbols/duplicate interaction button, user-gesture audio gating, outside/inside ambience and toggle behavior, footstep stop states, and computer/click one-shots.
- Blender QA: 38 proxies / 456 triangles pass independently; accepted global-height warnings reflect their scene placement. Solid and wire multiview sheets inspected.
- Browser: walked from spawn to rear window boundary, then looked back over the full interior. Dialogue desktop bounds: 1920×1080 panel x=844.8, width=729.6; 3840×2160 x=1689.6, width=960. Both remain inside safe margins and closer to the host.
- Mobile portrait panel bounds: x=12, width=366 at 390×844. Landscape bounds: x=460.64, width=371.36 at 844×390, unchanged from prior placement. No arrow glyphs and no separate #action button in rendered DOM. Ambience control switches on/off; volume control present. No browser audio fetch/decode warnings or errors observed.
- Audio behavior unit tests use a mock AudioContext; subjective speaker/headphone loudness balance and real-device mobile audio remain owner playtest items.
- Audio level review: original runtime wind mean -52.8dB/peak -35.9dB; balanced copy mean -22.8dB/peak -5.9dB. Continuous walking run uses source 23–28.8s with a short crossfade. Supplied originals unchanged; generated v2 filenames avoid stale audio caching. Final GitHub Actions run 46052155702 build and deploy succeeded.
- Hosted smoke check: sound-enabled load completes without warnings/errors, contextual host prompt works with no duplicate control, live dialogue panel matches desktop bounds, and rendered UI has no arrow glyphs. Saved full-page proof as dialogue-wide-live.png.

## Playtest fixes

- Initial hosted smoke check exposed browser/CDN cached JSON from the previous release with new JavaScript. Added a SHA-256 content-version query shared across the world, projects and dialogue manifests plus no-store fetches. This prevents cross-release content mismatches for returning visitors.
- Final published source 2b69463, Actions run 46048568289: build/test and Pages deployment jobs all successful. Hosted canopy background, conversation framing and corrected contact cards verified. A malformed apostrophe in the first greeting was fixed and added to the regression suite.

- `npm test`: 11/11 pass. New regressions cover backwards/diagonal tree-end movement, rejection of unsupported steps, a complete path around the desk to the monitor-facing side with line-of-sight interaction, removal of panorama demo routes in favour of the exact contact URL, and valid dialogue punctuation across Windows/web builds.
- `npm run build`: passes. Existing large-engine-bundle advisory remains; no errors.
- Blender QA: all 24 independent solid proxy meshes pass (288 total triangles), unit scale, no malformed geometry. Global ground-offset warnings accepted for positioned scene parts. Updated solid/wire multiview sheets inspected.
- Browser: walked into the west alcove, around the workstation and used E from the front of the monitor. Desktop dialogue keeps host face clear. Portrait 390×844 uses a bottom sheet; landscape 844×390 uses a side panel. Buttons measure at least 44px high; logo user-select is none and body touch-action is manipulation. Fixed an existing mobile header inset that vertically centred its controls.
- Exterior skybox visibly replaces grey gaps with canopy/sky/ground. No console warnings/errors during local world loading. Backwards bridge test remains on supported ground; arrival tree/rear/side volumes and support guard prevent leaving the platform.
- Coming-soon thumbnails and CTA hrefs point to https://www.benlum.ca/contact-me with noopener/noreferrer and explicit new-tab navigation. No contact form was submitted. Standalone panorama launch code removed.
- Screenshots: computer-front-access.png, dialogue-desktop.png, dialogue-mobile-portrait.png and dialogue-mobile-landscape.png. Mobile checks are viewport emulation, not real touch hardware testing.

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
