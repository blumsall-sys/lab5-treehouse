# Current desktop/mobile audio recovery - 2026-12-01

Desktop sound defaults enabled (starts on first browser-authorized user interaction); mobile/coarse-pointer sound defaults disabled. Explicit choices persist independently by desktop/mobile in lab5-sound-v2. Former universal sound:false saved in lab5-settings is no longer used as a default. Settings checkbox sets an explicit value rather than blindly toggling.

AudioContext creation/resume and a silent buffer start happen synchronously in the sound-button user gesture. Supported navigator.audioSession uses playback routing. pointerdown, touchend, keyboard, click, pageshow and visible-page return recover enabled audio; sound controls are excluded from automatic capture unlock so a blocked-to-running transition cannot accidentally turn sound back off. Enable plays a supplied click as feedback. Context state and decoded-file count drive actual readiness feedback; blocked contexts show Tap for sound / Retry audio. Failed file promises are evicted and can retry rather than remaining rejected forever. Loops do not repeatedly retry failed files every frame. Pending effects recheck mute before playback.

27 tests pass, including platform defaults and saved choices, synchronous priming, simulated interruption recovery, failed-download retry, and mute behavior. Production build succeeds. Real desktop Chromium preview reported enabled:true, state:running, loaded:4, errors:[], volume:0.65. Mute, reload with saved mute, and explicit re-enable were checked with all four MP3 files decoded and no console warnings/errors. MP3s inspected as valid 44.1 kHz stereo files. Physical iPhone/Android speaker output has not been verified; viewport resizing is not a mobile audio test. Awaiting the user's phone/browser details for any remaining device-specific issue. Proof: audio-unlock-review.png. Published source 1593172; Actions 46737571425 build/deploy successful. Hosted browser also reached running / loaded:4 / errors:[] at volume 0.65. Live proof: audio-unlock-live.png.

References: https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/state and https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type .

# Current dialogue reveal - 2026-12-01

All NPC spoken paragraphs use DialogueReveal. Master settings in src/dialogue-reveal.js: enabled, wordIntervalMs (55), maxDurationMs (1800). Each topic animates only on its first view per browser session; the greeting shares one key across intro/return. Text changes invalidate the corresponding seen entry. Seen state uses sessionStorage, with in-memory fallback. Switching topic or leaving dialogue cancels queued animation. Buttons remain enabled. Tap the paragraph to finish immediately; reduced-motion preference bypasses reveal. Hidden layout copy reserves paragraph height; one text node updates via requestAnimationFrame. Full text is provided as the accessible name during the reveal.

24 tests pass, including 10,000-word duration cap, cancellation, repeat visits, reduced motion and tap completion. Production build succeeds. Browser verified first-word-only initial state with all choices enabled, followed by immediate full text when returning to a visited topic; no console warnings/errors. Proof: dialogue-reveal-review.png.

# Current branding and optional audio - 2026-12-01

Supplied transparent Lab5 logo cropped to artwork bounds and resized without changing artwork. Bold Manrope headings, regular DM Sans body/buttons, dark blue panels and cyan accents. Level/location HUD retained. Conversation welcome now introduces Ben using the supplied wording; world-made answer stays high-level. Mobile conversation position and alignment rules retained. Sound defaults off, with explicit welcome/header/settings controls and saved preference. User gesture unlock retained; disabled sound does not create an audio context or request audio files. Master mute covers ambience and effects.

Validation: 21 tests pass including new opt-in/mute regression. Production build succeeds. Desktop, 390x844 portrait and 844x390 landscape reviewed; conversation remains scrollable within original bounds; no console warnings/errors in local review. Screenshots: brand-desktop.png, brand-mobile.png. Physical phone audio hardware not tested. Published source e68a38b; Actions 46728930795 build and deployment succeeded. Live welcome and Sound off/on toggle verified with no console errors/warnings. Hosted screenshot: brand-live.png.

# Current loading optimization

See [LOADING_OPTIMIZATION.md](LOADING_OPTIMIZATION.md) for progressive streaming, protected splat counts, new panorama, mesh compression and device cache behavior. 20 regression tests pass. Published source 3f51341; Actions 46075376134 build/deploy successful. Hosted cold/warm startup 2.406s / 0.859s on the test desktop connection; warm startup had zero scene asset fetches.

# Status · 2026-11-27

## Current rear-window/audio revision

Implemented all requested desktop/audio/interior changes and single interaction prompt. Current Blender scene: source-assets/Lab5_Rear_Windows_Audio.blend; pre-edit backup: source-assets/Before_Rear_Audio_Revision.blend. 38 proxies, 456 triangles, all QA pass. Rear window access verified in browser and tests. Desktop dialogue widened/moved inward; mobile layouts retain approved placement. Four supplied sounds integrated with ambience and volume settings, movement-driven footsteps, computer startup and clicks. All arrow glyphs removed.

Checks: 18/18 tests pass; production build passes; 1920/3840 desktop and portrait/landscape viewport checks pass; no local sound loading/decoding warnings. Published source 5384d26da97f81c91490f3575589e627a4bb66ee, Actions run 46052155702: build and deploy both successful. Wind level balanced after measured source loudness review; footsteps use a continuous walking run. Historical release notes below remain for provenance.

## Current playtest revision

All five requested fixes implemented and locally verified. Current Blender deliverable: source-assets/Lab5_Playtest_Fixes.blend; backup of unsaved pre-edit state: source-assets/Before_Playtest_Fixes.blend. 24 proxies, 288 triangles. West desk alcove/counter/floor aligned from measured splat wall data; bridge arrival closed with a tree blocker and controller support checks. Exterior panorama is a skybox background. Standalone 360 demo routes removed; coming-soon cards link to the contact page. Responsive conversation camera/panel framing preserves face visibility and restores the previous view on close. Mobile chrome is nonselectable; double-tap zoom is suppressed using touch-action manipulation.

Validation: 11/11 regression tests; production build passes; desktop desk-front walkthrough and portrait/landscape dialogue layout checks complete. Hosted verification also confirmed the canopy skybox and coming-soon contact links. A returning-visitor cache mismatch found during publication was fixed by hashing/versioning all content manifest URLs. A Windows punctuation encoding issue found in the hosted greeting was corrected and covered by a regression test. Historical initial-release notes below remain for provenance.

Published source: 2b69463c1ca30b38b52a21dd11cbfea7afdcedff. GitHub Actions run 46048568289: build and deploy both successful. Public URL: https://blumsall-sys.github.io/lab5-treehouse/ . Current working tree includes local/hosted screenshots and test records. No source photo or supplied recording was published.

Working directory: Lab5_Prototype 2.0. Branch: main. Target: https://github.com/blumsall-sys/lab5-treehouse . Pages: https://blumsall-sys.github.io/lab5-treehouse/ .

Implemented: native Blender collision scene, transformed edited splat exports to SOG, opaque animated host and computer meshes, first-person bridge route, host dialogue, workstation directory, two panorama studies with hub return pose, accessible DOM dialogs/directory, touch input, pause/settings/reset/collision diagnostics, relative Vite build, Pages workflow.

Pinned versions: PlayCanvas 2.24.3, Vite 6.4.6, SplatTransform 3.6.0. Temporary glTF Transform 4.3.0 CLI removed after asset preparation. npm audit reports zero vulnerabilities after removal.

Local working .blend: source-assets/Lab5_Collision_Reviewed.blend. It contains 15 native proxy meshes, 180 triangles total. Original source .blend untouched. Live Blender recovered after explicit user approval to stop stalled temporary export.

Deployed source commit: 50fc71b98a206a964147cd913176f00d35413202. Public HTTPS URL verified in browser: landing, all four 3D assets loaded, bridge-to-workshop traversal, animated host and interaction prompt. No browser console warnings/errors observed during hosted loading. Gameplay screenshot: docs/gameplay-preview.png.

Validation complete: 6/6 tests, production build, final quantized host appearance, panorama launch/return and production smoke check. Remaining validation: mobile/low-power performance and native browser pointer lock (in-app browser denies it; drag-look fallback verified). See TEST_LOG.md for limits. Initial 3D payload 66,853,379 bytes (about 67MB); no measured performance target claimed.
