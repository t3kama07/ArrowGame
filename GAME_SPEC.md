# Arrow Shift — Game design and technical specification

**Version:** 0.1 | **Status:** proposed MVP | **Date:** 2026-12-03

## 1. Product intent
A one-finger, grid-based arrow escape puzzle for Android. The player clears a crowded board by tapping arrows in a valid order. Target quick sessions, satisfying motion, clear logic and voluntary replay rather than manipulative engagement. The core game works offline and requires no account. This is an original interpretation of a puzzle genre, not a copy of a particular title. Title, icon, asset licenses and market positioning need validation before public release.

### Hypotheses, not proven outcomes
- New players can understand the first level within 5 seconds.
- Most early levels can be completed in 20–60 seconds; advanced levels may take longer.
- A small procedural content system can support continued play without individually designing hundreds of levels.
- One extra mechanic (limited rotation) can create recognizable differentiation. Validate this with players before expanding.

## 2. Core gameplay contract

### Base rules (MVP)
- Board: rectangular orthogonal grid; coordinates x=0..width-1 from left to right and y=0..height-1 from top to bottom. Start with 4x4; typical later boards 5x5 and 6x6; cap MVP at 7x7 subject to touch usability.
- Each occupied cell contains one arrow tile with a stable unique ID and direction N/E/S/W. Empty cells contain nothing. No multi-cell pieces in MVP.
- Tap an arrow: inspect all cells from its adjacent cell in its direction to the board boundary. If the ray contains no occupied tile, the arrow slides out and is removed. If any occupied cell lies on the ray, it is blocked: state does not change; show a short bump and indicate the nearest blocker. Arrows cannot pass through other arrows. Tiles never stop halfway. The board does not collapse or refill.
- Every board edge is an exit. No designated exits, color matching, gravity, portals or timer in MVP.
- Complete a level when no arrows remain. The rules engine commits a valid removal atomically. Lock gameplay input briefly until its animation finishes; suppress duplicate events. Never let animation timing determine puzzle legality.
- Blocked taps do not cost anything. No lives or forced countdown. Player can restart instantly. Undo restores the previous committed state; a restart resets the undo stack. Hint identifies a legal move, not merely an arbitrary arrow.
- Main campaign progression is sequential. Unlock and persist next level once on completion; restarting or replaying does not duplicate rewards. Player may replay unlocked levels. No currency or paid boosters in MVP.

### Signature mechanic — Shift token (Phase 3, after baseline is verified)
Introduce exactly one optional clockwise rotation action per level on explicitly marked shiftable tiles. A player enters rotation mode via a labeled Rotate button, then taps a shiftable tile; direction changes by 90 degrees clockwise and one token is consumed. Cancel without consuming it. Normal taps still remove tiles. Rotation is legal even if the new ray is blocked. Undo restores both the direction and token count. Rotation mode exits on commit, cancel, restart or navigation. A shiftable tile is visually distinguished by a glyph, not just color.

Level config sets available rotation tokens to zero or one. Introduce rotation using a curated tutorial; generated advanced levels can use it, but only after solver verification. A dead-end state occurs when tiles remain and no solution exists from the current state (detected within solver bounds); show Undo, Restart and a hint where appropriate. A solver timeout is unknown, never proof of impossibility. No forced restart. Do not introduce further mechanics until testing supports them.

## 3. Generator and solver

### Base generator (constructive proof)
1. Initialize an empty board and a deterministic seeded PRNG. Choose dimensions and target occupancy according to a validated difficulty configuration.
2. Enumerate empty cells and directions whose rays are clear in the current board. Sample one candidate deterministically, place a tile facing that direction, and record its ID as a placement step.
3. Repeat until target occupancy; if no legal candidates remain or attempt budget is reached, discard or use a deterministic alternative seed. Reject levels outside occupancy bounds. The reverse placement order is a valid removal certificate because later additions are removed first, returning the board to its state at the time each tile was inserted.
4. Replay the certificate using the production rules engine, requiring an empty final board. Save verified configurations, not unvalidated guesses.
5. Measure diversity (layout hash, direction distribution, density and available-move branching) and filter repetitive or trivial boards. These are difficulty proxies, not validated human difficulty measures. Do not label a board hard merely because it has more tiles.

### Solver
For removal-only boards, greedy removal of any legal arrow is safe: removing tiles cannot block another arrow. Return a deterministic sequence (e.g. stable ID or coordinate order), `unsolvable` only when no legal removal exists and the board is nonempty, and `unknown` when an execution budget is exceeded. For shift-enabled boards, search over legal removal and rotation actions with memoization, stable state encoding (positions, directions, shift flags and remaining tokens), and explicit node/time limits. Do not use greedy reasoning to certify arbitrary rotation puzzles without considering rotation choices. Hint uses a verified first action from a winning sequence, including rotation when required. Rotation-required level means a solution exists with token(s) and no solution exists with tokens set to zero; test both claims, treating unknown as rejection. Never block the UI with unbounded search; use prevalidated content or worker/background computation when necessary.

### Content strategy
- Ship at least 30 verified removal-only levels in the first playable beta, including 5 short curated teaching boards. Build-time generation can produce static JSON and certificates; use explicit algorithm version and seeds. MVP may use pregenerated content exclusively.
- Difficulty bands: tutorial 3x3–4x4 low occupancy; easy 4x4–5x5; medium 5x5–6x6; hard 6x6–7x7. Tune empirically. 7x7 must be usable on small devices; reduce board maximum if touch accuracy suffers.
- After Phase 3, add 10 verified shift levels including a clear tutorial, at least 3 that provably require rotation. Keep the unrotated original levels intact.
- Endless mode may be added after campaign quality is proven. Persist seed + generator version so the same level is reproducible. If generation/verification fails, load a bundled verified fallback and report failure locally. No unbounded retries or remote generation dependency.

## 4. UX and art direction

Portrait-first, responsive down to a 320 CSS-pixel viewport, landscape gracefully supported (or a clear rotate-device presentation). Use a warm off-white background, ink-navy text, teal accent, and coral only for blocked feedback. Flat rounded arrow tiles; clean geometry, tactile animation, minimal chrome. No gradient fills or generic AI app aesthetics. Design your own artwork and sound; track licenses in `ASSET_LICENSES.md`. Do not use competitor sprites or branding.

Screens: title with Continue/Play and Settings; level selection showing unlocked levels; gameplay; lightweight completion view; settings and credits. No loading screen except when necessary. Gameplay layout: level indicator, board, undo/restart/hint actions, optional Rotate control, pause/settings access. Preserve safe areas and avoid controls near system gestures. Aim for 44 CSS-pixel touch targets; validate dense board sizes rather than shrinking indefinitely. Provide accessible text labels, visible focus, contrast and keyboard navigation for web QA; ensure screen-reader accessibility for essential controls where practical. Do not use color as the only gameplay cue.

Feedback: slide out approximately 150–250 ms, blocked bump approximately 100 ms, short restrained completion animation. Reduced motion skips or shortens movement; no rapid flashing. Sound and optional vibration respect settings and supported platform APIs. Audio must resume safely following user gesture and pause/background events. No vibration when disabled. Design button feedback and animations consistently.

## 5. Technical architecture

Recommended stack: TypeScript + Vite + Phaser + Vitest + Capacitor Android. Choose stable, mutually compatible releases from official documentation at setup time. Pin lockfile; record decisions. Avoid adding React unless a demonstrated need arises. Native Android setup requires compatible Node/JDK/Android SDK/Gradle and a configured device or emulator. Keep web build independently testable.

Suggested layout (adapt to actual repository):
- `src/engine/` — types, rules, reducer, undo, state encoding, solver, generator, deterministic PRNG
- `src/content/` — level schema, curated levels, generated manifests, certificates, validation
- `src/game/` — Phaser scenes, board rendering, input mapping, animation, responsive layout
- `src/platform/` — persistence, audio/haptics, native lifecycle adapters
- `src/ui/` — menus, accessible overlays and settings if needed
- `tests/` — rule, generation, save, input and integration coverage
- `scripts/` — deterministic level generation and content validation
- `android/` — Capacitor project after web prototype approval
- `BUILD_LOG.md` — phase decisions, evidence and known issues

Data contracts: Level has ID, schema version, width, height, tiles, initial rotation tokens, difficulty band and optional generator version/seed. Tile has unique ID, x/y, direction and shiftable flag. Game state holds level identity, remaining tiles, tokens, committed action history and completion status. Transitions return a new state plus a typed result (removed/rotated/blocked/invalid/completed); blocked/invalid transitions do not modify board or undo history. Use one engine for play, generator verification, solver and tests. Validate dimensions, coordinates, unique occupancy/IDs, directions and token ranges at content boundaries.

Persistence: store a versioned save containing unlocked level IDs, current level and in-progress board/history (or validated deterministic replay), settings and best completion data if used. Save on committed actions and lifecycle events; handle corrupt/missing data safely, never crash or silently overwrite valid progress. Keep a last-known-good backup where feasible. Save migration tests are required when schema changes. No personal data in MVP.

Performance: aim for smooth 60 fps on a modest Android device (target, not guarantee), no recurring frame-time solver work, no unbounded memory or input queues. Test offline startup, background/foreground, resize, Android Back, interrupted animation, rapid taps and low-memory restart. Use a single reliable game loop; suspend nonessential work when backgrounded.

## 6. Commercialization (deferred)
Core campaign is free and playable offline without ads. After an enjoyable beta, evaluate optional rewarded hints or cosmetics and an optional one-time remove-ads purchase only if ads are actually added. Keep a free hint/undo/restart pathway. No forced ads in MVP, no loot boxes, fake urgency or deceptive prompts. No monetization integration without owner approval. For a release with ads, use Google-approved test IDs in development; verify current Play policies, target API, privacy/data safety, consent requirements (including EEA where applicable), age rating, SDK behavior and purchase restoration before enabling live services. No keys, keystores or credentials in the repository. Owner controls publishing and signing.

## 7. Validation and success metrics
Before monetization, run a small voluntary playtest (e.g. 10–20 people if available). Observe unaided first-level comprehension, completion rate, time to complete, confusing feedback, touch errors, whether users voluntarily choose another level, and perceived difficulty. Candidate targets: at least 80% complete first level without explanation; at least 60% voluntarily try a second level; refine these targets after initial observations. These are internal hypotheses, not industry benchmarks or proven results. Collect only minimal consented data; manual observation is enough for prototype. Avoid adding tracking just to measure a speculative metric. No claim of market demand, commercial success or addictive behavior based only on competitor downloads.

## 8. Acceptance and exclusions
MVP requires a polished offline web prototype and a debug Android build only after phase gates; 30 verified levels, restart/undo/hint, save/reload, responsive input, accessible settings and passing rule tests. Rotation is a gated enhancement. Excluded: multiplayer, backend, cloud saves, social logins, real-money mechanics, live ops, large art pipeline, complex physics, subscriptions and mandatory ads. Any scope expansion must be documented and approved.
