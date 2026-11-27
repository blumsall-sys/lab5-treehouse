# Decisions

## Rear windows, desktop dialogue and audio revision

- Rear geometry continues to about Blender Y=19.5–20, beyond the original Y=15.6 rear collider. Removed the old back wall and cross-room workbench proxies, extended sloped support floor, and fitted a segmented rotated-box perimeter to the window bay. Physics/interaction raycasts now handle the same box yaw as Blender/debug visuals.
- Desktop-only fine-pointer layout at >=1001px wide and >=551px tall uses a wider panel at 44vw from the left, capped inside safe margins. Approved mobile portrait and landscape position/alignment rules and conversation camera framing are unchanged.
- All UI arrow glyphs removed, including CSS-generated choice arrows. The separate touch Interact button is removed; contextual target prompt remains clickable and keyboard E remains supported.
- The four supplied WAV files are converted to MP3 runtime copies (~1.11MB total). Wind/footstep loops have short crossfaded seams. Source wind measured ~-53dB mean/-36dB peak; its runtime copy receives +30dB gain. Footsteps use the continuous 23–28.8s section with compression/makeup instead of long pauses in the full recording. Versioned filenames avoid stale audio caches. Web Audio unlocks on user gestures; wind is audible outdoors with persisted Ambience control, actual grounded displacement gates footsteps, and computer/click effects are one-shot. Volume persists; hidden tabs mute loops. No additional audio services or generated sounds used.

## Playtest revision · 2026-11-27

- Measured desk-side splat wall at X≈-5.3, replaced straight X=-3.65 wall with an alcove, extended support floor, and aligned west counter to outer wall. Terminal desk still blocks movement while a route reaches its monitor-facing side.
- Added closed arrival rear/side boundaries and a tree blocker. Movement also rejects unsupported next positions, avoiding falls through missing proxy coverage.
- Removed both standalone panorama demos and their unused interior image assets. Both coming-soon thumbnail links and calls to action lead to the user-specified contact page; no form is submitted automatically.
- Exterior panorama remains a skybox environment only, filling splat gaps with sky/canopy/ground without drawing a background sphere through nearby geometry.
- Conversation orientation preserves player position, frames host beside a desktop panel or above a portrait bottom sheet, and restores the original view on close. Transparent unblurred backdrop retains facial visibility. Interface text is nonselectable and touch-action manipulation suppresses double-tap zoom while allowing browser pinch accessibility.
- Backed up unsaved Blender work before edits and saved revised proxies in a new file. The supplied screen recording is reviewed locally; its contact sheet is ignored rather than published.

- The user's current instruction authorizes implementation and GitHub deployment. The attached handoff's stale preproduction gates and missing-repository statements do not override that instruction. Existing approved/supplied assets are used instead of generating new art.
- The target repository was empty. Source is published on main; GitHub Pages uses Actions. No prior live site was overwritten.
- Measured scene coordinates supersede the handoff's example 8x7m room. Exterior bridge rises from about Z=0 to Z=1.2; interior floor is near Z=1 and slightly sloped. Host root is Blender (1.788,12.875,1.013).
- Use native solid box collision authored in Blender and exported as JSON, not splat point physics. Proxies are conservative and deliberately simplify decorative surfaces. Each independent physics volume passes mesh QA; ground-offset warnings are accepted because these are positioned scene parts.
- WebGL2 selected for a predictable first test. SOG files retain all edited points (1,683,460 exterior and 1,802,301 interior). Blender `radiance:base` is SH DC RGB plus linear alpha, not linear display RGB.
- Host and workstation GLB materials forced opaque. Original BLEND materials caused incorrect ordering against Gaussian splats in browser testing.
- NPC NLA idle/talk clips retained and selected by dialogue state. Mesh quantization uses supported KHR_mesh_quantization, with no runtime network decoder dependency.
- Authored dialogue is sample explanatory copy based on the handoff. Three demo choices are supplied asset experiences; external demo destinations were not provided.
- Blender's temporary animated decimation export stalled. User explicitly authorized stopping it and reopening the saved copy. Recovered successfully from the separately saved collision scene; original .blend was not overwritten. Final runtime optimization was performed outside the live scene.
