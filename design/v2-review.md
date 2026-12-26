# V2 playable visual slice — sponsor review

Status: **implemented; V2 sponsor approval pending** (26 December 2026). The sponsor approved the visual style, city layout, camera perspective and scoped V2 work at V1. No approval for mission development or deployment is implied.

## Actual browser renders

- [Desktop overview (1280×800)](v2-desktop-overview.jpg)
- [Mobile overview (390×844)](v2-mobile-overview.jpg)
- [Street perspective at the fabrication destination (1280×800)](v2-fabrication-arrival.jpg)
- [Mobile fabrication arrival (390×844)](v2-mobile-fabrication-arrival.jpg)

These are screenshots of the actual rendered prototype, not generated concept art.

## What is now playable

| Stop | Visual identity | Current behavior |
|---|---|---|
| Solar Home | Pitched roofs, solar modules, wood accents, porch and bike docking area | Begin on the bikeway and select Home as a destination. |
| Smart Manufacturing Academy | Terraced, rounded glass-and-composite campus building | Ride to the exterior and read the destination preview. |
| Wafer Fabrication | Low-rise glass facility with distinctive amber entry and fictional demonstration robots | Arrive at the entrance marker; read the preview. The proposed Wafer Detective mission is not yet implemented. |

The same original compact 3D scene is used for the aerial overview and a close trailing rider camera. Manual navigation is path-constrained. The destination menu provides an alternate to map labels. Auto-ride can be cancelled or redirected; the route strip shows progress, and arrival opens a landmark information card. Reduced-motion mode disables decorative animations and camera easing. No external service requests, user-data collection, employer branding, institutional logo or music.

## Originality and performance

The three GLB models are built from scratch with editable parametric Blender source (`scripts/create-hero-assets.py`); the rider, decorative props, maps, textures, signage and architecture are original procedural content. Three.js and Vite remain dependencies. No third-party game assets were used. No resemblance to an actual manufacturing site or actual manufacturing process is intended.

Static geometry is batched by material and spatial cell; trees and other planting are instanced, and mobile has a lower shadow-map and pixel-ratio budget. At the 1280×800 overview in headless software-rendered Chromium the render reported 262 draw calls, versus 817 in the initial unbatched development render (not a physical-device FPS benchmark). The GLB is 1,647,780 bytes. The production build succeeds; Vite warns that the minified Three.js vendor chunk exceeds 500 kB (about 144 kB gzip). Initial files remain comfortably below the 8 MB download budget by size, but startup latency and real-device frame rates are unmeasured.

## Browser validation

Desktop (1280×800) automated route check passed: keyboard travel, zoom, destination selection, cancel, academy arrival, fabrication arrival, return to map, no page errors, no horizontal overflow, and visible buttons at least 44 CSS pixels high. The street-view arrival screenshot confirms the rider is no longer blocked by a streetlight.

Mobile (390×844) automated route check also passed, including touch taps and manual forward input, zoom, cancellation, academy and fabrication arrivals, return to map, no page errors, no horizontal overflow and visible buttons at least 44 CSS pixels high. Mobile arrival card overlays the lower part of the bicycle, but the cyclist and entrance stay visible. Both browser projects ran with reduced-motion preference enabled; the visual checks and passage of the tests do not constitute a full accessibility audit. Final Playwright result: 2 passed (3.3 minutes in headless software-rendered Chromium); the duration is automation time, not a real-device gameplay benchmark.

## Known limitations

- The art is original stylized 3D, not the photoreal illustrative concept.
- Only three exterior destinations and one constrained route; other buildings are visual context.
- No learning missions, interior gameplay, Career Passport, free roaming, or public deployment.
- Physical mobile/Chromebook performance, broader accessibility/user testing and technical validation still need to be completed. Headless browser screenshots are not real-device tests.
- Benchmark observations informed the behavior spec; no competitor screen or asset was carried into implementation. The approved spec and concept board were used as the build reference. This build took place in the ongoing conversation, not a separately staffed clean-room implementation.

## Run

```sh
npm install
npm run dev
```

Open the URL Vite prints. Use `npm run build` and serve `dist/` for a local production-build review. Run the desktop and mobile Playwright checks with `npm test`.

## V2 decision 

- [ ] Approve playable visual slice
- [ ] Request changes to the visual slice
- [ ] Separately authorize the first educational mission after technical reviewer confirms its specification

Further implementation is paused at this gate. 
