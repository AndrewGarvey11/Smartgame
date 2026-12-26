# Wafer Detective — private M1 prototype specification

**Sponsor development authorization:** 26 December 2026, “Develop wafer detective.” This authorizes the first educational mission, not public deployment, a formal learner pilot, reviewer sign-off, or expansion of other districts. V2 visual review is not separately attested. Technical/educator review remains mandatory before use as instructional content.

## Goal and audience

Grades 6–12; help learners distinguish observed evidence from inference, compare sample and reference, document a classification and express uncertainty. A fictional wellness-sensor project (working story title: *Sensor for Tomorrow*) connects the experience to careers without claiming actual manufacturing behavior, product performance, or training credentials.

## Flow

1. Enter the lab after arriving at Wafer Fabrication (or use the direct review URL `/?mission=wafer-detective`). A guided briefing defines a wafer, why inspection matters, the trainee's role, three learning goals, and the fictional limits. Start or review the briefing at any point without losing progress.
2. Select one of six numbered regions on an original schematic or using the equivalent list. Both reference and sample have accessible observation descriptions; all decisive fictional evidence is visible before choosing.
3. Classify each region: *Possible defect*, *Likely expected or harmless*, or *Need more evidence*. Choose, then press **Check answer**. Immediately reveal the best-supported choice, first-attempt correctness, the case-specific reason for each of all three options, and a takeaway. A checked decision is locked for scoring; learners can revisit its feedback or freely retry the exercise. No countdown, required audio or color-only signal.
4. Continue to the next region only when ready; after six checked decisions, review the first-attempt score and observations (not actual manufacturing yield).
5. Explore the semiconductor technician career and choose an appropriate handoff report. Immediately explain each of the three handoff choices; retry is allowed. The correct handoff awards a local skill-exploration badge regardless of inspection score; it is not certification, hiring eligibility or aptitude.
6. Retry changes three of six cases and randomizes their positions. Exit and reopen the lab to resume the current session; only completion and best score persist locally, not individual choices or identity.

## Research evidence and translation

| Source | Observed | Translation / inference | Unknown |
|---|---|---|---|
| [ASML: How microchips are made](https://www.asml.com/en/technology/all-about-microchips/how-microchips-are-made), reviewed 2026-12-26 | Wafer measurement and inspection throughout production inform process control. | Introduce comparing observations and reporting irregularities. | Exact real classification, process tolerances and procedures vary; omitted. |
| [ASML: Measuring accuracy](https://www.asml.com/en/technology/lithography-principles/measuring-accuracy), reviewed 2026-12-26 | Optical measurement and electron-beam inspection can characterize patterns and defects. | Original diagram pairs make comparison and evidence quality visible; request another view when uncertain. | No direct analogy to equipment controls; not authentic microscopy. |
| [BLS: Semiconductor Processing Technicians](https://www.bls.gov/ooh/production/semiconductor-processing-technicians.htm), reviewed 2026-12-26 | Technicians may operate equipment, inspect/test products, document results and collaborate with engineers; education and training vary. | Career debrief emphasizes observations, math/science/electronics and multiple learning routes. | No guarantees about credentials, job eligibility or specific employers. |

All images are original programmatic schematics; no third-party interface, code, imagery, specific facility or equipment recreation. Case answers are instructional hypotheses defined by synthetic extra evidence, not real-world production rules. The review report must flag mentor review as pending.

## Module contract

- ID `wafer-detective`, version 1; entry at fabrication; direct review query for accessible low-resource access.
- `src/missions/wafer-data.js`: independent case bank, balanced round generation, assessment and handoff.
- `src/missions/wafer-art.js`: original canvas diagrams.
- `src/missions/wafer-detective.js`: isolated modal state, rendering and local badge; city rendering pauses while modal open.
- `src/missions/wafer-detective.css`: responsive scoped styling.
- `mountWaferDetective` exposes open, close, isOpen, completed; other scenes can use the same isolated module pattern.
- The self-contained offline review HTML is generated from this same mission with `npm run build:review` (no WebGL, no city, no hosting). Anonymous local storage contains completion and best exercise score only; no network requests except source links a learner chooses to open.

## Validation before student/published use

- Functional test on both 1280×800 and 390×844; verify briefing, classification, immediate three-choice feedback, incomplete-report prevention, correct/incorrect handoff, retry variation, local badge, keyboard/touch, city integration and visual fit.
- Technical mentor review: each synthetic case and explanation, terminology, ambiguity, career wording, fictional disclaimers.
- Educator review: accessible text alternative, language level, cognitive load, and learning goal. Physical phone/Chromebook testing, screen reader review, and consented learner pilot remain unapproved.
