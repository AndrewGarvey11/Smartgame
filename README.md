# Smart Manufacturing City — Volume 1: Chip City

**Phase 1 visual prototype.** A completely original, browser-based 3D career-exploration game for a fictional semiconductor community. Built with Three.js and Vite as a fresh repository; no legacy Smartcities code or copied game assets.

## Design review — implementation paused

Andrew's visual approval is required before any further gameplay/campus code is developed. The Phase 1 prototype remains unchanged.

1. [Benchmark findings](research/findings.md) and [public evidence log](research/evidence/sources.md)
2. [Proposed visual direction](design/visual-direction.md) and [original behavior specification](design/gameplay-specification.md)
3. [Sponsor approval checklist](design/approval-checklist.md)
4. [Research-led development playbook](docs/development-playbook.md)

**Review gate:** Pending. The concept board is an art-direction proposal, not implemented gameplay or a promise of photoreal rendering.

## Getting started

```sh
npm install
npm run dev
```

Open the Vite address printed in your terminal. For a production static build, run `npm run build` and serve `dist/` over HTTP (not as a file:// URL).

## Explore the prototype

- Start with the aerial city overview. Select a landmark to learn about it or ride there.
- Start riding to follow the smart bikeway. Use the arrow buttons, keyboard arrows, or W/A/S/D to move along the path.
- Take me there automatically rides to the next landmark. Use Map to return to the aerial view.
- Zoom with +/−, scroll wheel or pinch.
- Sound is off by default; the optional interface ping has no background music.

## Visual sign-off

This release implements a compact original city with solar homes, neighborhood school, curved glass academy, shopping center, landscaped park, fabrication bay, robotics building, elevated animated transit, and a visible cyclist. The architecture is modeled procedurally from original geometry. This is a stylized, lightweight visual interpretation, not a photoreal recreation of the concept images.

The first build is deliberately **not** a full game. Mission interiors, wafer inspection, Career Passport, the remaining standalone districts, curriculum, free-roaming, and production deployment are planned after visual approval. The academy and work destinations feature honest preview descriptions. The rider is constrained to the bikeway.

## Code

- `src/world.js` — original scene geometry, route, avatar, materials, landmarks and animations.
- `src/landmarks.js` — data-driven navigation and landmark records.
- `src/main.js` — camera, riding, selection, input and HUD interactions.
- `src/style.css` — responsive, touch-first floating HUD.
- `tests/` — browser smoke tests.

Future districts should be separate modules that register a unique ID, learning goal, career IDs, start/reset/completion functions and a score/debrief result. Keep student code independent from the shared city shell.

No personal information is collected. The city and facilities are fictional; no employer endorsement or actual workplace procedures are represented. Technical educational content and public release require reviewer approval. The user-supplied institutional logo is not included or modified in this fictional branded game prototype.
