# Visual design proposal — Sunlit Innovation District

**Draft for Andrew's sign-off · Not implemented**  
Smart Manufacturing City / Volume 1: Chip City

## Direction in one sentence

A welcoming, near-future manufacturing community seen through the eyes of a student cyclist: human-scale modern architecture, greenery, realistic materials simplified for a browser game, and readable motion linking learning to manufacturing careers.

**Original target:** use a stylized architectural-game aesthetic rather than photoreal cinematic rendering or identical box buildings. This is an art-direction target, not a screenshot, promise of fidelity, or approval to implement.

## City composition

| Region | Architecture and landmark | Detail that makes it recognizable |
|---|---|---|
| Live | Solar eco-homes with varied rooflines and a small porch/curved awning | Player's home, e-bike docking point, balconies, planters, window mullions, bike racks |
| Learn | School plus signature double-ring glass Innovation Academy | School courtyard and science/play area; Academy broad glass dome/curved canopy, readable entry, future Mechanics preview |
| Shop & Play | Terraced glass-and-timber market, linear park | Retail windows showing fictional electronics, greenery, fountain, shaded seating, small moving pedestrians after optimization |
| Work | Six individually recognizable original districts | D1 fabrication horizontal hall and observation bay; D2 layered packaging annex; D3 robot demonstrator atrium; D4 compact data tower; D5 engineering pavilion; D6 utility and logistics hub. All fictional; no equipment model or facility implied to be real. |

A continuous cyan-marked bike path threads through the neighborhoods and work district. Add a slender elevated transit line to create motion and depth. Keep the city compact enough that it reads as one place. Prefer a grounded landscape edge rather than a toy-like island with abrupt cliff walls, for immersion; this is a proposed decision, not a change already made.

## Material, lighting, and shapes

| Token | Value | Role |
|---|---|---|
| Silicon navy | #0F3D5E | Legible interface / architectural accent |
| Cleanroom teal | #0E8A7D | Action, route edges, positive feedback |
| Wafer amber | #D97706 | Destination/activity beacon, caution |
| Defect crimson | #C24141 | Error/defect states with icon/pattern/text |
| Warm composite | #F2F4ED | Facades and daylight neutral |
| Glass blue | #5FA6B7 | Simplified glazing with reflections |
| Landscape green | #71965E | Accessible visual separation of parks from roads |
| Pavement | #445764 | Route ground contrast |

Use soft directional sun, ambient sky lighting and contact shadows; add material texture sparingly. Teal and amber emissive accents are restrained and should remain legible in daylight. Do not turn the scene into dark cyberpunk. Maintain a consistent human and bicycle scale. No heavy glossy mirrors or thousands of individually rendered repeated meshes. Optimize art before multiplying it.

## Three storyboard states

**A: Aerial overview (16:9 and portrait adaptation).** The whole connected neighborhood is visible. Home and work anchor opposing sides, academy/park sit in the middle, bike route draws the eye across the scene. Labels are selective, nonoverlapping and accessible; selecting a destination opens a single concise action sheet.

**B: Street-level travel (portrait-first).** Third-person elevated trailing camera with the rider just below center, legible route and visible destination. The camera follows turns smoothly and avoids interior clipping. A compact map/zoom control at the top and ride/route action at the bottom. HUD does not obscure the cyclist or next waypoint. Manual movement and assisted rides share the same route. Preserve orientation and reduce motion when requested.

**C: Skill station (D1 after later approval).** Show a purpose-built wafer inspection bench with a stylized wafer, inspection tool and distinct markers. A single prompt and visible result, optional hint, submit and retry; the career card is a debrief, not an interruption.

## Interaction / display rules

- World is primary, no splash marketing page or large welcome card covering gameplay. First entry is the overview per the visual brief; selecting Start riding creates a transition to the home rider.
- Keep controls >=44px hit area; use a dark-glass surface over accessible contrast, real text for labels, recognizable zoom controls and keyboard focus. Restrict simultaneous markers; use a list alternative for touch and keyboard navigation.
- Visible route plus simple direction cue; no color-only messages. Distinguish destination icon from hazard/error and allow user to dismiss overlays.
- Same building silhouette between aerial and street views; no pre-rendered background that cannot be explored.
- Use original rider, fixtures, robots and fictional architectural assets. User-supplied RPI/CSCMS logo may be used only under agreed approval, unchanged, and is not required for this game artwork.

## Block the visual expansion

Once approved, build one route: Home → Academy frontage → D1 fabrication hall. The first slice should show original hero assets, walk/bike wayfinding, close-follow camera, route geometry and limited environmental animation. Expand to the rest of the city only after it meets the [approval checklist](approval-checklist.md). The six district concepts are conceptual only; mission work follows a separate gate.

## Illustrative concept art

![Sunlit Innovation District — original concept board, not gameplay](sunlit-innovation-concept.jpg)

This generated concept board illustrates the intended daylight, architectural variety, connected green campus and mobile camera/HUD composition. It is not a rendered frame, reusable 3D asset, final map, or production fidelity guarantee. The labels on the image are illustrative: use Smart Manufacturing Academy and Shopping Mall (market/innovation atrium) as the official approved names in implementation. The D5 research pavilion is not separately identified on the board; all six districts remain in the future campus plan. Traffic/pedestrian density and photoreal-looking materials must be simplified to satisfy real-device performance. No institutional logo is shown.
