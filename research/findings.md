# Benchmark study — Building a city that students want to explore

**Smart Manufacturing City / Volume 1: Chip City**  
**26 December 2026 · Draft for sponsor review**

## Executive recommendation

Keep the modular existing Three.js prototype as a navigation sandbox. Do not scale its current procedural geometry until the visual direction is approved. Rework one compact neighborhood-to-fab route first using original, optimized 3D assets. Design the city as a place people live and learn, with a manufacturing campus connected by meaningful movement, not as six links to separate mini-games.

For the learning layer, deliver a small hands-on action early, give immediate visible consequences, offer an optional hint, and connect the activity to a career in a short debrief. A youth-oriented tone and independent exploration are differentiators from a literal workplace simulator.

This is a focused **public-source, depth-1 comparative design study**, not a hands-on evaluation, performance ranking, or claim of validated learning outcomes. Eight references were chosen to answer different design questions; evidence was reviewed using public official pages or research (see [sources](evidence/sources.md)).

## Eight benchmarks

| Benchmark | OBSERVED: what the source supports | INFERRED: use in our original design | UNKNOWN / validate |
|---|---|---|---|
| Cities: Skylines II | S01–S02: urban functions have different buildings and transport networks. | Create a recognizable visual hierarchy: solar homes, school, academy, park, retail and distinct industrial halls around one connected path. | Can first-time students locate destinations from the aerial view without labels? |
| Mini Motorways | S03: network changes affect movement; a lower-pressure mode exists. | Make the bike route continuous and readable with icons plus teal direction markers. Robot Route should show a safe-delivery consequence and retry. | Does a route preview plus optional auto-navigation reduce getting lost? |
| Factorio | S04: material movement, production and energy interact. | Display one meaningful station-to-station handoff; allow input changes to yield visible downstream results rather than teach equations upfront. | Can students explain why a decision affected a later stage? |
| Two Point Hospital | S05: spatial arrangement and room functions influence operational flow. | Use recognizable functional rooms and transparent demonstration windows, with a limited set of machines and colors. | Are rooms readable and believable on a phone? |
| Roblox creator guidance | S06: controls adapt to input method and screen dimensions. | Separate navigation actions from their input bindings; offer touch, keyboard and destination shortcuts without duplicating gameplay logic. | Can small-screen users control the rider without covering important information? |
| Touch Surgery | S07: specialized tasks are introduced through interactive practice. | Short, named micro-actions; optional demonstration or practice before a check; feedback on the action. We are not copying its content or claiming vocational competence. | Does a novice correctly interpret a simplified task with minimal text? |
| PhET | S08–S09: interactive simulations are refined through research and think-aloud interviews; guidance context matters. | Use meaningful feedback and embedded hints, then test 4–6 individual learners and revise based on observed difficulties. | Whether guidance, engagement and career understanding improve in this new setting. |
| fab24hr | S10: browser-based role exploration and vocabulary support are publicly described. | Make the product approachable without requiring industrial knowledge, and teach vocabulary in context. Different audience, fictional geography, original story, assets, mechanics and learning arc. | Which terminology learners actually need; whether they learn the connection between different careers. |

## Cross-benchmark patterns and priorities

The following are **design hypotheses**, not measurements or copied specs.

| Priority | Hypothesis | Why | Proposed Chip City evidence |
|---|---|---|---|
| Must | Legible world before cosmetic detail | City and room references emphasize distinct functions. | First-time players distinguish home, academy and fabrication from silhouettes; on mobile at least two landmarks remain obvious without scrolling. |
| Must | Purposeful navigation | Urban networks and cross-platform guidance favor coherent movement. | From launch, choose any reachable landmark, arrive by manual or assisted travel; no camera clipping, lost controls or unintended route crossings. |
| Must | One action with an observable result | Industrial simulation and STEM practice emphasize interactive cause-effect. | D1 sample wafer inspection changes visible quality results; player can explain one decision and retry. |
| Must | Short, low-pressure practice | PhET research cautions that excessive directions can hinder exploration in studied settings; relaxed network play is an analogous design option. | First meaningful action within 60 seconds for the target path; hints optional, no punitive clock. |
| Should | Visible handoff between jobs | Industrial production systems are connected. | Narration and an original object trail show which team receives the output; consistent job names and career context. |
| Should | Device-adaptive controls | Cross-platform design guidance makes input and viewport adaptation explicit. | Keyboard, pointer and touch are all operable; touch controls >=44 CSS px; pinch and accessible buttons both available. |
| Later | Rich customization, complex factory management, full interiors | Potential engagement value but heavy scope and not required for first learning goal. | Add only after visual gate and feedback. |

## Assessment of current Smartgame

OBSERVED (initial prototype): its city overview, route, animated transit and basic controls work in local browser smoke tests. The style is bright and coherent. The actual environment is mostly geometric procedural forms, with similar solar-roof buildings and sparse ground detail. The rider is path-constrained; interiors, all six standalone work districts, missions and Career Passport do not exist yet.

INFERRED: visual quality will improve most from **architectural variety, street-level composition, landscaping and material detail**, not by adding dozens of more identical buildings. Labels should supplement recognizable forms, not compensate for them. Improve the cyclist silhouette and camera framing before expanding. Use original glTF assets, scalable level of detail and coherent lighting. Three.js's documented asset options (S11) enable this approach but are not proof of mobile performance.

UNKNOWN: actual frame rate, startup transfer, touch usability, accessibility and visual sign-off on physical phones and Chromebooks. The original tests are functional smoke checks, not hardware benchmarks or learning evaluation.

## Below-the-visible-product advantage

An open-source game can establish durable value through trusted technical review, original curricula, educator relationships, student contributor community, regional workforce partnerships and permissioned learning evidence. These are objectives, not existing commitments or endorsements. No personally identifiable data should be collected for the anonymous prototype. Any formal learner study, particularly with minors, needs appropriate institutional approval and consent.

## Recommended next decision

Approve or revise the [visual direction](../design/visual-direction.md), [behavior specification](../design/gameplay-specification.md) and [approval checklist](../design/approval-checklist.md). Implementation remains frozen until sponsor approval. Do not build or reproduce any reference title; use original requirements and our own assets only.
