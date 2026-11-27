# Status · 2026-11-27

## Current playtest revision

All five requested fixes implemented and locally verified. Current Blender deliverable: source-assets/Lab5_Playtest_Fixes.blend; backup of unsaved pre-edit state: source-assets/Before_Playtest_Fixes.blend. 24 proxies, 288 triangles. West desk alcove/counter/floor aligned from measured splat wall data; bridge arrival closed with a tree blocker and controller support checks. Exterior panorama is a skybox background. Standalone 360 demo routes removed; coming-soon cards link to the contact page. Responsive conversation camera/panel framing preserves face visibility and restores the previous view on close. Mobile chrome is nonselectable; double-tap zoom is suppressed using touch-action manipulation.

Validation: 10/10 regression tests; production build passes; desktop desk-front walkthrough and portrait/landscape dialogue layout checks complete. Awaiting publication/smoke check for this revision. Historical initial-release notes below remain for provenance.

Working directory: Lab5_Prototype 2.0. Branch: main. Target: https://github.com/blumsall-sys/lab5-treehouse . Pages: https://blumsall-sys.github.io/lab5-treehouse/ .

Implemented: native Blender collision scene, transformed edited splat exports to SOG, opaque animated host and computer meshes, first-person bridge route, host dialogue, workstation directory, two panorama studies with hub return pose, accessible DOM dialogs/directory, touch input, pause/settings/reset/collision diagnostics, relative Vite build, Pages workflow.

Pinned versions: PlayCanvas 2.24.3, Vite 6.4.6, SplatTransform 3.6.0. Temporary glTF Transform 4.3.0 CLI removed after asset preparation. npm audit reports zero vulnerabilities after removal.

Local working .blend: source-assets/Lab5_Collision_Reviewed.blend. It contains 15 native proxy meshes, 180 triangles total. Original source .blend untouched. Live Blender recovered after explicit user approval to stop stalled temporary export.

Deployed source commit: 50fc71b98a206a964147cd913176f00d35413202. Public HTTPS URL verified in browser: landing, all four 3D assets loaded, bridge-to-workshop traversal, animated host and interaction prompt. No browser console warnings/errors observed during hosted loading. Gameplay screenshot: docs/gameplay-preview.png.

Validation complete: 6/6 tests, production build, final quantized host appearance, panorama launch/return and production smoke check. Remaining validation: mobile/low-power performance and native browser pointer lock (in-app browser denies it; drag-look fallback verified). See TEST_LOG.md for limits. Initial 3D payload 66,853,379 bytes (about 67MB); no measured performance target claimed.
