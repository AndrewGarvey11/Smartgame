# Smart Manufacturing City — Volume 1: Chip City

**V2 playable visual slice + M1 Wafer Detective (private review prototype).** A completely original, browser-based 3D career-exploration game for a fictional semiconductor community. Built with Three.js and Vite as a fresh repository; no legacy Smartcities code or copied game assets.

## Design review — approved visual slice

Andrew approved visual style, city layout, gameplay perspective and the next development phase on December 26, 2026. The Home → Academy → Wafer Fabrication route is implemented, and the sponsor separately authorized development of Wafer Detective. Technical/educator sign-off, all other missions and public release gates remain pending.

1. [Benchmark findings](research/findings.md) and [public evidence log](research/evidence/sources.md)
2. [Proposed visual direction](design/visual-direction.md) and [original behavior specification](design/gameplay-specification.md)
3. [Sponsor approval checklist](design/approval-checklist.md)
4. [Research-led development playbook](docs/development-playbook.md)

**Review gate:** V1 approved; formal V2 visual review pending; Wafer Detective development authorized. See [the V2 handoff](design/v2-review.md). The concept board is an art-direction proposal, not implemented gameplay or a promise of photoreal rendering.

## Getting started

```sh
npm install
npm run dev
```

Open the Vite address printed in your terminal. For a production static build, run `npm run build` and serve `dist/` over HTTP (not as a file:// URL).

## Explore the prototype

- Start with the aerial city overview. Select a landmark to learn about it or ride there.
- Start riding to follow the smart bikeway. Use the arrow buttons, keyboard arrows, or W/A/S/D to move along the path.
- Take me there automatically rides to the next landmark. Stop riding or press Escape to cancel; open Destinations to choose any of the three stops. Use Map to return to the aerial view.
- Zoom with +/−, scroll wheel or pinch.
- Sound is off by default; the optional interface ping has no background music.

## Visual sign-off

This release implements a compact original city with solar homes, neighborhood school, curved glass academy, shopping center, landscaped park, fabrication bay, robotics building, elevated animated transit, and a visible cyclist. The architecture is modeled procedurally from original geometry. This is a stylized, lightweight visual interpretation, not a photoreal recreation of the concept images.

This visual slice is deliberately **not** a full game. Wafer Detective is now available as a private fictional inspection activity. Other mission interiors, Career Passport, standalone districts, curriculum, free-roaming, and production deployment require separate approvals. The academy and work destinations feature honest preview descriptions. The rider is constrained to the bikeway.

## Wafer Detective

Arrive at Wafer Fabrication and choose **Enter Wafer Detective**. For direct local review, open the same Vite URL with `/?mission=wafer-detective` (works without WebGL). A guided mission briefing explains wafer inspection and its purpose. In each of six regions, the learner compares reference/sample evidence, selects a classification, and checks it immediately: the best choice, why all three choices fit or do not fit the evidence, and a takeaway appear before proceeding. The final report summarizes first-attempt decisions; the career handoff also gives immediate feedback, followed by a browser-local badge. For offline review, download [wafer-detective.html](review/wafer-detective.html) and open the file in a browser; the same interactive mission works without the city or a server. Regenerate it with `npm run build:review`. See [actual lab screenshots](review/screenshots/guided-briefing.jpg). No sign-in or collection of names. Technical/educator validation and physical-device testing remain outstanding. See [mission specification](design/wafer-detective-spec.md) and [playable review and test report](design/wafer-detective-review.md).

## Code

- `public/assets/chip-city-hero.glb` — three original landmark models, generated offline from `scripts/create-hero-assets.py` (Blender).
- `src/world.js` — original scene geometry, batched static meshes, route, avatar, materials, landmarks and animations.
- `src/landscape.js` — original procedural surface textures and sky.
- `src/landmarks.js` — data-driven navigation and landmark records.
- `src/main.js` — camera, riding, selection, input and HUD interactions.
- `src/style.css` — responsive, touch-first floating HUD.
- `tests/` — browser smoke tests.

Future districts should be separate modules that register a unique ID, learning goal, career IDs, start/reset/completion functions and a score/debrief result. Keep student code independent from the shared city shell.

No personal information is collected. The city and facilities are fictional; no employer endorsement or actual workplace procedures are represented. Technical educational content and public release require reviewer approval. The user-supplied institutional logo is not included or modified in this fictional branded game prototype.
