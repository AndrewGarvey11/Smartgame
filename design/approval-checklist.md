# Sponsor visual approval gate

**Status: PENDING — Andrew Morrison**  
**Effective 26 December 2026:** pause gameplay/campus implementation pending sponsor review. Repository may accept research, documentation and concept materials only. This gate supersedes any earlier general build authorization.

## Review decisions

| Decision | Recommended choice | Review status |
|---|---|---|
| A. Visual style | Sunlit Innovation District: original stylized, high-tech architecture, not photoreal rendering | Pending |
| B. Environment scale | Grounded compact city with distinct community buildings and one continuous bikeway | Pending |
| C. Camera/control | Aerial overview, street-level trailing camera and accessible map/route controls | Pending |
| D. Next build scope | One high-quality Home → Academy → fabrication route; expand only after playable review | Pending |
| E. Learning scenario | A fictional wearable wellness-sensor project, first Wafer Detective mission only after campus approval | Pending |
| F. Hackathon approach | Gold-standard D1 + D2–D6 student-owned modules; 20-minute classroom pilot, extendable | Pending |

## Gate V1: visual review (now)

- [ ] Sponsor approves the visual direction and illustrative board or requests specific changes.
- [ ] Sponsor confirms architecture, material quality, palette and campus regions.
- [ ] Sponsor agrees that the three-dimensional scene is a design target, not a promise of photoreal delivery.
- [ ] Sponsor approves scope of next playable art slice.
- [ ] Sponsor approval is recorded in writing; contributor changes this status to approved on that basis only.

## Gate V2: playable visual slice (after V1)

- [ ] Three distinct landmarks have individually readable silhouettes and functional entries.
- [ ] Aerial and street views share the same physical 3D layout; no label collisions, clipping or hidden rider.
- [ ] Player can start, travel, cancel, select another destination and return to map using keyboard or touch.
- [ ] At 390×844 and 1280×800, controls fit without horizontal overflow; >=44 CSS px touch targets, keyboard focus, non-color indicators and reduced-motion alternative.
- [ ] Measure on representative physical mobile and Chromebook hardware: proposed targets >=30 fps during travel/mobile, >=60 fps desktop when hardware permits, startup interactive within 5 seconds on a defined tested connection, and initial compressed route download <=8 MB. These are goals subject to measurement, not baseline facts; record device, network, renderer quality and exceptions.
- [ ] Verify original/licensed assets and asset attribution; avoid trademark/real facility representation without approval.
- [ ] Sponsor reviews the playable slice before district or mission expansion.

## Gate M1: educational vertical slice (separate approval)

Technical reviewer validates the conceptual mission and career sources, scenario test paths, age-appropriate feedback and accessibility. Measure with anonymized, approved think-aloud pilot (4–6 participants initially, appropriate institutional consent if minors). Do not use this to make learning-efficacy claims; record observed friction and revise. Suggested metrics: time to first action, completion, hint use, independent retry, one transferable career takeaway, accessibility feedback.

## Decision record

The current prototype remains unchanged. No further code development, deployment, new missions or art asset integration has been authorized by this document. Sponsor can approve A–D now; E–F may be confirmed later. Approval of a concept board is not approval of public release.
