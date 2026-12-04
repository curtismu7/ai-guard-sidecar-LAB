# AI Guard Sidecar final-UI conversion

**Status:** implementation **Owner:** curtismu7 **Tier:** 2

## Goal

Bring the existing local guardrail-sidecar teaching app and its data-protection tab to the approved final UI without changing detection, gatekeeping, failure behavior or evidence honesty. Mock and Real disclosure stays explicit; the detector remains a deterministic stand-in.

## Acceptance criteria

1. Vendor only canonical AI-DEMO-Standalone `main` `da1b968c1eb3b4824cc2a685fb261a6a5669a052`; exclude shared #865/#868/#874/#887. The retained vendored TopMenu, ModeModal, JSON and floating-dialog sources must compare byte-equivalent to that canonical commit and carry consistent pins. No shared source may be edited; no unneeded shared module is added.
2. Preserve both workflow destinations under the visitor-facing names **Sidecar demo** and **AIGuard data protection**. Keep the internal `h2` route/test ids and dated Ping citation while removing release-only names from visitor instructions. Preserve Return, Shelf, Verify, Present, Talk track, Help, version, Reset, theme and text-size controls. All destinations and every tool must be reachable from desktop through compact/phone layouts through the canonical responsive header, including keyboard dismissal and reload persistence.
3. Preserve scenario selection, custom request/upstream/caller runs, thresholds, fail-open/fail-closed settings, fault injection and comparison, the movable/stepped diagram, exact request/response exchanges, findings, stand-in limits, decision log, selected data kinds, secret detectors, custom-rule add/refusal/removal, and prompt-log key/seal/open behavior. Masked and inert text, Stand-In/DEMO/UNVERIFIED labels, Ping's numbers versus measured app counts, the release-claim banner and full explanation remain visible.
4. Correct the final-UI P9/P10/T5/S1/V1 drift with the smallest scoped DOM/CSS changes: one primary action per view, shared-token controls and full-edge notices, 13px minimum text, canonical shared stylesheet. Preserve selected and allow/block semantics with non-color shapes/text. No safety, refusal, API, keyring or detector behavior may change. Regenerate the content pack and talk track when visitor-facing names change; preserve stable ids and historical citations.
5. Add failing-first regressions for new shell/name, compact drawer, View and data-protection semantics before implementation. Extend production-browser coverage for both destinations, both themes, compact/phone tools, View choices, custom rules and prompt-log records, keyboard and reduced-motion behavior, and real no-overflow checks. Inspect the resulting screenshots rather than relying on assertions alone.
6. Full existing tests plus new regressions, production build, doctor, static pins/CSS/pattern/conformance checks, generated packs/docs, safety scans, production e2e, exact-head independent review and fresh public CI must pass. Any dependency failure, inability to inspect a viewport or review must be named. Air is unavailable, so the locked dependencies and gates run locally under Node 26.
7. Publish one unmerged draft PR to `curtismu7/ai-guard-sidecar-LAB`. Do not merge, deploy, use a tenant/Real operation, record video, alter containers or update a submodule reference without separate owner authorization. Owner visual acceptance and merge authorization remain pending.

## Unhappy paths

- The old two-row controls and new compact tools must not hide either destination, Verify/Reset or View choices; exercise opening/closing both phone drawers/popovers, resize, Escape and persistent return state.
- The single-primary rule must not weaken the actual run action or turn multiple simultaneous save/add actions into an unavailable workflow. Preserve button behavior and screen-reader results; no assertion may simply be deleted to avoid a visual defect.
- Narrow tables, long claim/evidence content, opened JSON records, fault/error messages and diagram controls must not cause page-wide horizontal scrolling or hide content. Do not collapse an evidence pane into an unbounded scroll box.
- A malformed API response, refused rule, wrong/missing private key, failed prompt-log save and fail-open/fail-closed outage must still be truthful, masked and inert. Private material is generated only in memory and never sent to the server.
- A Pin/byte check must compare against the immutable historical canonical commit, not whichever `main` happens to be present today. Missing or incomparable `Json.jsx` is not silently added when this lab uses `JsonPane.jsx`.
- No finished-UI claim without full tests and production screenshot inspection. The initial dependency-resolution failures are preparation failures, not baseline product failures.

## Out of scope

New detectors, scenarios or sample data, product counts or claims, server/API semantics, tenant or Real configuration, network calls, credentials, deployment/merging, video, container/submodule changes, shared-source repair, unrelated README or historical changelog rewrites, and the overlapping `agent-mcp-door-demo-LAB` conversion.
