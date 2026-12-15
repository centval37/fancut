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
- **Mediabunny** by Vanilagy (https://github.com/Vanilagy/mediabunny), Mozilla Public License 2.0.
  `vendor/mediabunny.min.js` is the unchanged 1.66.7 build, used to save videos quickly.
- **@mediabunny/aac-encoder** 1.66.7 (MPL 2.0, with FFmpeg's AAC encoder under LGPL 2.1).
  `vendor/mb-aac.min.js` is the published build; the only change is that its import of `mediabunny`
  points at `./mediabunny.min.js`. It is loaded only on phones that cannot make AAC sound themselves.
  Licences: `mediabunny-aac-encoder/`.

## Ideas only (no code copied)
- auto-editor (Unlicense, public domain): the "keep the loud parts, add a margin, drop quiet gaps" idea behind Cut silence.
- PySceneDetect (BSD-3-Clause): used outside the app to double-check Auto cut results.
