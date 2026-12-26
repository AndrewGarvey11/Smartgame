# Wafer Detective — M1 private playable review

**Delivered for sponsor review: 26 December 2026.** Development was explicitly authorized by Andrew Morrison. Technical mentor/educator approval, physical device performance, authorized learner pilot and public deployment are not approved or completed.

## Guided-learning redesign — current review

Sponsor feedback: make the simulation's purpose explicit and explain every choice immediately after each question. The revised mission opens with a guided briefing (what a wafer is, why inspection matters, the learner's role, objectives and fictional limits). Each of the six regions presents the evidence before the learner chooses; **Check answer** reveals first-attempt correctness, the best-supported answer, the case-specific reason for all three decisions, and a takeaway. The learner advances when ready, may review earlier explanations, and can return to the briefing without losing progress. The final score summarizes first attempts, while the career handoff also explains every choice immediately and allows retry.

- [New mission briefing](../review/screenshots/guided-briefing.jpg) · [New mobile feedback, all three choices](../review/screenshots/guided-mobile-feedback.jpg). These are browser screenshots, not design mockups.
- Both desktop and mobile guided-learning tests passed: case explanations across all nine synthetic scenarios, brief, immediate feedback after selection and checking, navigation, score, handoff, persistence and retry. Latest build and standalone review generation passed (55,108 bytes); a phone-sized standalone local-file smoke test verified automatic focus/scroll to all three explanations, with no page errors or HTTP requests.
- The source and assessment are fictional educational abstractions; a technical mentor and educator must still review the content. Actual physical device and learner testing remain outstanding.

## Play it

- Download [the standalone interactive HTML](../review/wafer-detective.html) and open it in a current browser (no local server, installation, WebGL or account). This file contains the actual lab, not the 3D city. It was generated from the same mission source. `npm run build:review` regenerates it.
- Or run `npm install` and `npm run dev`; ride to Wafer Fabrication, choose Enter Wafer Detective, or open the Vite URL with `/?mission=wafer-detective` for direct access.
- [Desktop lab](../review/screenshots/desktop-overview.jpg) · [Mobile wafer overview](../review/screenshots/mobile-overview.jpg) · [Mobile evidence and classification](../review/screenshots/mobile-evidence.jpg) · [Inspection report](../review/screenshots/desktop-report.jpg) · [Career handoff and badge](../review/screenshots/desktop-badge.jpg). These screenshots represent real browser output, not concept art.

## Prior baseline evidence and acceptance (before guided-learning redesign)

- `npm run build`: passed. Three.js vendor chunk warning remains (563.81 kB minified; 144.20 kB gzip). The extra mission JS is bundled with the app (34.12 kB gzip for the entire app chunk).
- `npm run build:review`: passed, 41,618 bytes for the self-contained HTML.
- Chromium offline local-file smoke test: opened, classified, exited, resumed with progress intact, no page errors or HTTP requests. File-based localStorage behavior may vary by browser.
- `CHROMIUM_PATH=/tmp/chromium npm test -- --workers=1`: **6 passed in 1.9 minutes** (three checks in each desktop 1280×800 and mobile 390×844 browser environment). Tested city navigation, arriving at fabrication, opening and closing the mission, paused city movement, randomized balanced rounds, correct and incorrect classifications, incomplete submit prevention, scoring, evidence feedback, handoff response, badge persistence, retry variation, keyboard/radio and touch, no horizontal overflow/no page errors.
- The initial integration test timed out taking an unrelated 3D screenshot under software rendering; the regression test now verifies navigation and mission state without requiring that screenshot, and idle reduced-motion views skip redundant GPU draws. Final tests all passed; actual mission screenshots were captured and reviewed separately. This is an emulated browser check, not measured physical-device FPS, a screen-reader audit or a learner-efficacy study.

## What is intentionally not implemented

No actual fab equipment control, realistic microscopic imagery, operational process guidance, official training credential, accounts, leaderboard, telemetry, new districts or public deployment. The case bank is synthetic, with nine cases and six per round; the sample diagrams visualize simplified evidence. The suggested fictional sensor story and entry design are working choices, not separately approved. The badge is a low-stakes local exploration reward, not a competency credential.

## Review decisions requested

- Is the lab understandable, visually engaging, and suitable for the intended ages?
- Should the first module remain a short six-region exercise, or should an additional challenge be proposed for a later phase?
- Nominate a technical mentor/educator to review the [case specification and sources](wafer-detective-spec.md) before student-facing use.

Only this private prototype is authorized. Other missions, pilot and external release remain paused pending approval.
