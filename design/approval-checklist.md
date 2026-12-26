# Sponsor visual approval gate

**Status: V1 APPROVED — Andrew Morrison; V2 formal review PENDING; M1 Wafer Detective development AUTHORIZED**  
**Effective 26 December 2026:** Andrew approved visual style (A), city layout (B), gameplay perspective (C) and the next development phase (D), with no further feedback. Authorizes only the Home → Academy → Wafer Fabrication playable visual slice. Subsequently, the sponsor explicitly authorized Wafer Detective development. Formal V2 sign-off and M1 mentor/educator validation remain pending.

## Review decisions

| Decision | Recommended choice | Review status |
|---|---|---|
| A. Visual style | Sunlit Innovation District: original stylized, high-tech architecture, not photoreal rendering | Approved 2026-12-26 |
| B. Environment scale | Grounded compact city with distinct community buildings and one continuous bikeway | Approved 2026-12-26 |
| C. Camera/control | Aerial overview, street-level trailing camera and accessible map/route controls | Approved 2026-12-26 |
| D. Next build scope | One high-quality Home → Academy → fabrication route; expand only after playable review | Approved 2026-12-26 |
| E. Learning scenario | A fictional wearable wellness-sensor project, first Wafer Detective mission | Private development authorized; working story provisional; instruction/release pending |
| F. Hackathon approach | Gold-standard D1 + D2–D6 student-owned modules; 20-minute classroom pilot, extendable | Pending |

## Gate V1: visual review (approved)

- [x] Sponsor approves the visual direction and illustrative board or requests specific changes.
- [x] Sponsor confirms architecture, material quality, palette and campus regions.
- [x] Sponsor agrees that the three-dimensional scene is a design target, not a promise of photoreal delivery.
- [x] Sponsor approves scope of next playable art slice.
- [x] Sponsor approval is recorded in writing; contributor changes this status to approved on that basis only.

## Gate V2: playable visual slice (after V1)

- [x] Three distinct landmarks have individually readable silhouettes and defined exterior arrival points. Interiors are not part of this gate.
- [x] Aerial and street views share the same physical 3D layout; three visible map labels in tested sizes; cyclist visible at fabrication arrival. Mobile arrival card overlaps lower bicycle; sponsor review pending.
- [x] Player can start, travel, cancel, select another destination and return to map using keyboard or touch (desktop/mobile browser automation passed).
- [x] Headless checks at 390×844 and 1280×800 passed: no horizontal overflow; visible buttons >=44 CSS px high; keyboard/touch navigation, focus indicators, non-color status labels, reduced-motion preference supported. Physical-device and broader accessibility validation remain pending.
- [ ] Measure on representative physical mobile and Chromebook hardware: proposed targets >=30 fps during travel/mobile, >=60 fps desktop when hardware permits, startup interactive within 5 seconds on a defined tested connection, and initial compressed route download <=8 MB. These are goals subject to measurement, not baseline facts; record device, network, renderer quality and exceptions.
- [x] Verify original/licensed assets and asset attribution; avoid trademark/real facility representation without approval. See the generator and [V2 review](v2-review.md).
- [ ] Sponsor reviews the playable slice before district or mission expansion.

## Gate M1: educational vertical slice (separate approval)

Technical reviewer validates the conceptual mission and career sources, scenario test paths, age-appropriate feedback and accessibility. Measure with anonymized, approved think-aloud pilot (4–6 participants initially, appropriate institutional consent if minors). Do not use this to make learning-efficacy claims; record observed friction and revise. Suggested metrics: time to first action, completion, hint use, independent retry, one transferable career takeaway, accessibility feedback.

## Decision record

Sponsor approval received in chat on 26 December 2026: Visual style — Approved; City layout — Approved; Gameplay perspective — Approved; Next development phase — Approved; Feedback — None.

On 26 December 2026 the sponsor explicitly instructed “Develop wafer detective.” Record M1 private prototype development as authorized without claiming separate formal V2 visual sign-off or technical approval. Other missions, additional districts, external deployment, formal learner testing and public release remain unapproved. See [Wafer Detective specification](wafer-detective-spec.md).
