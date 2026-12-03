# Final UI conversion: ai-guard-sidecar-LAB

Date: 2026-12-03
Standard: `docs/specs/2026-11-29-final-ui-standard.md` in AI-DEMO-Standalone; canonical source `main` `da1b968c1eb3b4824cc2a685fb261a6a5669a052`. Shared #865/#868/#874/#887 are deliberately excluded.

Classification: agent run **none** · business story **no** · Story overlay **no** (the existing four-step story strip remains) · take **no**.

State at the end: **IN PROGRESS — production browser evidence and static gates collected; complete final gate, independent exact-head review, draft publication, fresh CI and owner visual acceptance pending.** This file is not merge authorization.

- [x] **2 — Palette and shared packages.** TopMenu, ModeModal, JsonPane, floating-dialog and `standalone-ui.css` are canonical bytes from `da1b968c`; no shared source was edited. Package hashes were regenerated. `web/src/test/shared-vendoring.pin.test.js` compares all five HashLedger packages and the standalone sheet against that immutable commit: **5/5 passed**. Canonical meta `check-pins.sh` passes return-link, top-menu, mode-modal and floating-dialog. No unused Json.jsx or other shared module was added.
- [x] **3 — Header.** The pinned TopMenu supplies neutral Mock/Real, Present, Talk track, Help, Reset, View/theme/text-size and version. A small app-owned CompactTopMenu integrates both destination tabs and preserves Escape/outside/selection dismissal and focus restoration. Return, Shelf and Verify remain in header extras. One View menu persists theme and text size across reload. Desktop, compact/tablet and phone layouts retain every destination and tool; measured no-overflow checks pass at 1360, 1100, 900, 768, 600, 390 and 375px.
- [x] **4 — Honest mode modal.** The existing first-use ModeModal remains, with local Mock, hosted Mock and unavailable-Real disclosure. No tenant, credential or Real operation was used. DEMO, STAND-IN and UNVERIFIED evidence badges remain.
- [x] **5 — Sidecar workflow and evidence.** Scenario/custom/caller runs, thresholds, faults, fail-open/fail-closed comparison, exchanges, findings, movable/stepped diagram, stand-in limits and decision log remain. Data kinds, secret detectors, rule add/refusal/removal and in-memory prompt-log key/seal/open workflows remain. Product claims and Ping counts stay cited and UNVERIFIED; user text stays inert and masked. The browser exposed a client omission: custom runs did not send the displayed Fail Closed setting. The request now carries that boolean, with a failing-first App regression and matching recorded-decision API assertions.
- [x] **6 — Story.** N/A: no shared Story overlay or take. The existing four-step explanatory strip was not replaced and no recording was made.
- [x] **7 — Product names.** Visitor-facing **AIGuard data protection** replaces release-only naming. Internal `h2` ids/routes and the dated deck citation are retained. README, architecture/safety, help, presenter source, API descriptions and generated talk track/content pack agree.
- [x] **8 — Airline default.** N/A: no vertical pack or business-story default.
- [x] **9 — Production e2e.** `npm run e2e` passes all checks against the built UI on an isolated Mock server. Coverage includes every scenario and exact exchange, fail-open/fail-closed behavior, masking/inert text, diagram interactions, persisted View state, compact/phone navigation and focus, both themes/destinations, custom-rule success/refusal and real WebCrypto seal/open. Zero unexpected dialog, console error or outbound request. Eleven final screenshots were inspected under `/private/var/folders/mr/z8wwjmr13c30csw2p9btb1q00000gp/T/opencode/final-ui-next-four/ai-guard-sidecar/after-final`; the original nine baselines are in `before/`. Owner visual acceptance remains separate and pending.
- [x] **10 — Documentation and generated content.** Scope and acceptance criteria are in `docs/specs/2026-12-03-final-ui-conversion.md`; this is the conversion record. `npm run content-pack` validates the generated pack; `npm run talk-track` regenerates the presenter document. No shelf, compose, k8s, container or submodule change was made.
- [x] **11 — Gates.** Local fallback uses Node `v26.8.2` because Air was unavailable. Server: **165/165 passed**. Web: **105/105 across 11 files passed**, including 5 canonical-byte tests. Production build: **232 modules**. Doctor: all checks passed. Meta CSS/pins and scoped UI-pattern checks pass or report only canonical/non-blocking notes: **1 page clean, 0 drift, 0 enforced**. `git diff --check` and no-AI-attribution pass. Local forbidden-string/host/UUID scan passes 162 files; with `CI=true` it correctly refuses to run without the configured secret list, which fresh public CI must supply. No assertion was deleted to accommodate a visual defect.
- [x] **Browser evidence.** Inspected desktop and 390px phone screenshots, light and dark, the opened phone sheet and AIGuard data protection, including long claim tables, custom-rule refusal and sealed-record states. Real tenants, a real screen reader, additional browser engines and hosted presentation were not exercised.

## Independent exact-head review

**PENDING.** The reviewer will receive the exact committed head and full diff, not a prose summary. Draft publication and fresh CI follow; this section will be updated only with actual review evidence.

## Parked / pending

- Complete final combined gate after this record, exact-head independent review, unmerged draft PR and fresh public CI: **pending**.
- Owner visual acceptance: **pending**. It is not merge authorization.
- No merge, deployment, tenant/Real operation, recording, container/submodule change or shared-source edit is authorized or performed.

## Blocked

No current implementation blocker. The pre-existing documentation-test section locator was updated for the visitor-facing heading while retaining every limit and evidence assertion. The secret-list scan under CI awaits the repository's configured secret; it is not bypassed locally.
