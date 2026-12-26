# Chip City — Original behavior specification (builder handoff)

**Status: Wafer Detective development authorized on 26 December 2026; teaching and public release pending technical and educator review. Other missions remain drafts.** This specification is written from the sponsor's brief and the research synthesis, in our own design language. Builders read this and the approved visual standards rather than competitor materials.

## 1. Player promise

Explore an optimistic fictional smart manufacturing community, try a meaningful career task, understand its consequence, and discover learning and education pathways. Intended primarily for grades 6–12 with optional educator and advanced learner extensions. Browser-native, no install or sign-in; desktop and touch input; anonymous local progress only.

## 2. Orientation and controls

- Loading shows a compact status with retry/fallback. Aerial overview appears once the route is ready. Home, Academy and fabrication landmark recognizable through form and signs; accessible destination list always available. No required tutorial overlay or account.
- Start riding enters a close-follow camera at Home. A cyclist moves along our continuous original path. Keyboard forward/back and touch controls work equivalently. Assisted travel moves along visible route toward selected stop; cancel or manually steer out at any time. Return to map in one action; support pinch, buttons and scroll if available, but provide keyboard equivalents and respect reduced motion. Preserve destination when changing view.
- User may enter a district or remain in the city. Approaching a station shows one concise invitation. Distinguish open and planned districts; no inaccessible district presented as playable.
- At any point pause, adjust sound and resume. Avoid collecting names or personal identifiers; do not require sound.

## 3. A single first vertical-slice mission after approval

**Wafer Detective** — educational inspection toy, not real manufacturing procedure or a training credential. Within a fictional wearable health-sensor project, explore what a quality-focused team does when an illustrative wafer has potential visual irregularities.

1. A guided mission briefing defines a wafer, explains why inspection matters, identifies the player's trainee role and sets three learning goals.
2. One tap highlights an outlined candidate location on a schematic wafer. The reference, sample, accessible observation and decisive additional evidence are visible. A non-color distinction and keyboard/focus list identify the location.
3. Player classifies each candidate (possible defect / likely expected or harmless / need more evidence) using a fictional scenario. Randomized cases are synthetic and require mentor validation; the exact real-world distinction is more complex.
4. Check each answer immediately; reveal first-attempt correctness, the best-supported choice, why all three alternatives do or do not fit the evidence, and a takeaway. Learners proceed when ready and can revisit checked feedback; after six checks, display an aggregate score (never actual manufacturing yield).
5. Debrief: what we observed, why it matters, related career (e.g. technician or quality engineer), one question about how the next team receives the result, with immediate explanations of each possible answer and retry.
6. Reward a local skill-exploration badge; no inference of hiring eligibility, certification, or aptitude.

**Original story umbrella:** Proposed title *Sensor for Tomorrow*: one fictional wearable wellness-sensor project demonstrating handoffs across roles. This is not a reconstruction of any existing game, real product or official process. Product selection and story title are sponsor decisions. Roles, terms and career data require independent factual sourcing and mentor review.

## 4. Future district contract

| District | Original educational abstraction | Proposed result |
|---|---|---|
| D2 Packaging & Photonics | Arrange fictional package elements around a fragile die | Explain why protection and testing matter |
| D3 Robotics & Automation | Plan and test safe carrier transport inside a synthetic grid | Successful delivery + reasoning for avoiding keep-out zones |
| D4 AI & Digital Twin Control | Identify anomalous trend in a synthetic signal and choose an appropriate check | Explain why monitoring and escalation matter |
| D5 Research & Engineering | Compare two simplified design choices in a transparent toy model | Compare reliability tradeoffs and model limitations |
| D6 Facilities, Construction & Logistics | Route nonhazardous fictional work orders to responsible teams | Explain why maintenance, logistics and facility roles support the entire campus |

Every future module defines ID, version, audience, learning goal, source IDs, career IDs, start/reset, test action, debrief, accessibility interaction, and anonymous completion result. Build independent modules; no cross-district code mutation without integration lead review.

## 5. Implementation constraints

Current stack is JS + Vite + Three.js; keep it while testing the visual slice. TypeScript migration, complete free movement, account systems, multiplayer, realistic device-fab simulation and external publication are out of current scope. Adopt optimized original glTF asset workflow with verified rights (procedural geometry remains useful for prototypes), mesh reuse, texture/material budgets, adaptive pixel ratio and scene cleanup. Do not claim performance until measured. The builder may ask clarifying questions and must stop when specification is ambiguous or a gate is pending.
