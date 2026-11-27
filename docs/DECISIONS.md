# Decisions

- The user's current instruction authorizes implementation and GitHub deployment. The attached handoff's stale preproduction gates and missing-repository statements do not override that instruction. Existing approved/supplied assets are used instead of generating new art.
- The target repository was empty. Source is published on main; GitHub Pages uses Actions. No prior live site was overwritten.
- Measured scene coordinates supersede the handoff's example 8x7m room. Exterior bridge rises from about Z=0 to Z=1.2; interior floor is near Z=1 and slightly sloped. Host root is Blender (1.788,12.875,1.013).
- Use native solid box collision authored in Blender and exported as JSON, not splat point physics. Proxies are conservative and deliberately simplify decorative surfaces. Each independent physics volume passes mesh QA; ground-offset warnings are accepted because these are positioned scene parts.
- WebGL2 selected for a predictable first test. SOG files retain all edited points (1,683,460 exterior and 1,802,301 interior). Blender `radiance:base` is SH DC RGB plus linear alpha, not linear display RGB.
- Host and workstation GLB materials forced opaque. Original BLEND materials caused incorrect ordering against Gaussian splats in browser testing.
- NPC NLA idle/talk clips retained and selected by dialogue state. Mesh quantization uses supported KHR_mesh_quantization, with no runtime network decoder dependency.
- Authored dialogue is sample explanatory copy based on the handoff. Three demo choices are supplied asset experiences; external demo destinations were not provided.
- Blender's temporary animated decimation export stalled. User explicitly authorized stopping it and reopening the saved copy. Recovered successfully from the separately saved collision scene; original .blend was not overwritten. Final runtime optimization was performed outside the live scene.
