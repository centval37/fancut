# Open-source credits

Umacut uses code and ideas from these open-source projects. Thank you to their authors.

- **HyperFrames** by HeyGen (https://github.com/heygen-com/hyperframes), Apache License 2.0.
  The 14 WebGL transition shaders in `fx-gl.js` (Ink warp, Burn, Whip pan, Iris, Ripple, Black hole,
  Movie zoom, Colour split, Glitch, Swirl, Heat wave, White flash, Morph, Light leak) are copied from
  `packages/shader-transitions/src/shaders`. Changes: the TypeScript was turned into plain JavaScript;
  the shader code itself is unchanged. Full licence: `HYPERFRAMES-LICENSE.txt`.
- **FreeCut** by walterlow (https://github.com/walterlow/freecut), MIT License.
  Ideas only (no code copied): the motion loops (drift, breathe, wobble), spring and elastic easing,
  and finding scene changes by comparing colour histograms of frames.

## Ideas only (no code copied)
- auto-editor (Unlicense, public domain): the "keep the loud parts, add a margin, drop quiet gaps" idea behind Cut silence.
- PySceneDetect (BSD-3-Clause): used outside the app to double-check Auto cut results.
- Hook Trifecta / "triple hook" (a creator tip: visual hook, on-screen text hook, spoken hook): the idea behind the Hook button.
