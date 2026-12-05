# Arrow Shift — phased implementation roadmap

Read `AGENTS.md` and `GAME_SPEC.md`. Execute one phase per agent task. Each gate requires evidence in `BUILD_LOG.md`; a blocked gate remains incomplete. Phase 0–2 are the core prototype, phase 3 is an enhancement, phase 4–5 are beta/release. Do not create live accounts or publish automatically.

## Phase 0 — Repository and build foundation
Suggested model: GPT-6.2 Astra High or Sol High.
- Inspect repository and preserve existing files; if empty, initialize a Vite TypeScript project, compatible Phaser, Vitest and lint setup. Pin dependencies via lockfile. Establish modules and minimal shell, scripts and README with setup/run commands; no placeholder features marketed as complete.
- Record architecture decisions and actual environment versions. Create `BUILD_LOG.md` and `ASSET_LICENSES.md`; use local generated geometry and no external assets initially.
- Gate: install succeeds, typecheck/lint/tests/build pass, web shell runs if browser available. Verify actual commands and report any unavailable tools. Do not add Capacitor yet.

## Phase 1 — Pure puzzle engine and playable slice
Suggested model: GPT-6.2 Sol High.
- Implement validated level types, directional ray checking, immutable transition, win, undo, restart, basic hint and removal-only greedy solver.
- Add 5 handcrafted levels and a simple responsive Phaser board; connect touch/mouse to engine and test one complete end-to-end loop. Basic restart, undo and next level controls. Keep styling functional; no ads or rotation yet.
- Tests: all 4 directions, edge removal, nearest blocker, empty gaps, blocked taps, invalid IDs, no state mutation, duplicate input, win detection, undo restoration, restart, deadlock and solver replay. Include 1x1 engine fixture even if not a shipped level. Browser check rapid taps and narrow viewport.
- Gate: playable loop with correct feedback; all 5 levels have valid solutions; all automated checks pass. Owner can inspect before Phase 2.

## Phase 2 — Content, persistence and core beta polish
Suggested model: Astra High for generator design/review; Sol High or Luna High for scoped implementation.
- Implement seeded constructive generation and reverse-order certificates. Add a content-validation script and at least 30 total verified levels, including Phase 1 tutorials. Deduplicate layouts, use difficulty bands, reject low-quality candidates and enforce bounded retries.
- Test same-seed reproducibility, 1,000 deterministic generated boards across configured bands (record seed range and successful certificate replays; count rejected attempts separately), malformed levels, deliberately unsolvable boards, exhaustion/fallback and no duplicate accepted campaign levels.
- Implement main menu, level select, progression, settings, versioned saves, animation, optional local sound/haptics abstraction, safe-area layout and reduced motion. Verify restart/resume/corrupt save, unlock idempotence, interruption and double taps. Ensure web offline behavior after initial asset availability; packaged native offline startup is Phase 4.
- Gate: 30 solvable bundled levels; automated checks pass; browser testing at 320/360/390/430 CSS px widths and touch-like input where available. Owner playtests core loop. Do not implement rotation without passing baseline gate.

## Phase 3 — Signature Shift mechanic (optional enhancement)
Suggested model: Astra High for solver and correctness; Luna High for focused UI changes.
- Add one clockwise rotation token and shiftable tiles using explicit state/action types. Implement solver search with memoization and node/time budgets. Use winning sequences for hints. Preserve base levels and save migration. Add rotation tutorial and 10 verified levels; at least 3 provably require rotation.
- Test token spending, cancel, illegal targets, token exhaustion, undo restoration, rotation and removal animation race, solver success/replay, unsolvable vs unknown, deterministic search ordering and timeout/fallback. Verify no-rotation regression. Do not assume a timed-out solver is a proof.
- Gate: both rule sets pass; each new level has a certificate; rotation-required claim verified without tokens; player testing indicates the mechanic improves play. If not, retain baseline and defer this feature.

## Phase 4 — Android integration and beta QA
Suggested model: Sol High; Astra for difficult native failures; Luna for scoped fixes.
- Verify current official Capacitor and Android compatibility; integrate native project, stable placeholder application ID (owner must confirm final ID), app icon/splash original assets, safe areas, Android Back, pause/resume, offline launch and vibration adapter. Build debug APK with local Android SDK/Gradle. No production signing secrets.
- Test emulator and ideally at least one physical lower/mid-range device. Verify installation, cold start offline, interrupted animation, lifecycle, app restart, audio, touch accuracy and settings. Profile gameplay responsiveness; document device model and actual results rather than guessed performance.
- Gate: debug APK builds and is installed/tested if hardware available; exact artifacts and commands recorded; unavailable device checks remain pending. Owner approves beta quality before Phase 5.

## Phase 5 — Release readiness (separate approval)
Suggested model: Astra High for audit; Sol High or Luna High for scoped fixes.
- Review player feedback, resolve bugs, audit dependency/asset licenses, accessibility, privacy, permissions, current Google Play rules and title/package-name conflicts. Prepare store copy, screenshots and icon for owner review.
- Only if explicitly requested, design optional rewarded ads with current consent, age and regional requirements, development test IDs and no forced engagement. Test offline/ad failure behavior. Keep the core playable without ads. Treat monetization as its own gated feature, not a prerequisite.
- Prepare release configuration, AAB and signing instructions under owner control. Never commit keystore, passwords, production ad credentials or automatically publish. Verify current target API and account-specific testing requirements before attempting submission.
- Gate: release artifact and audit evidence, policy checks, known issues and real-device test results. Owner explicitly authorizes any release or live service activation.

## Standard handoff template
- Phase and status (complete / incomplete / blocked)
- Changes and decisions (short)
- Verification: exact commands, test counts, output status, device/browser evidence
- Known limitations and risks
- Next single phase/task

Do not invent output or hide failed checks. Keep implementation, not reporting, as the primary work.
