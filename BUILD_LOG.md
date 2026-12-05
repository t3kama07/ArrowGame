# Build log

## Phase 0 — Repository and build foundation

**Status:** complete

### Decisions

- TypeScript strict mode with Vite and Phaser for the web shell.
- Vitest is included for framework-independent unit tests.
- ESLint flat configuration uses the TypeScript ESLint recommended rules.
- No Capacitor, Android project, external assets, analytics, ads, backend, or account system in Phase 0.
- The shell uses generated geometry and a warm, flat visual treatment aligned with `GAME_SPEC.md`.

### Environment

- Node.js: `v22.14.0`
- Java: OpenJDK `21.0.1`
- Git: unavailable for this folder; the repository is not initialized.
- npm executable was present, but direct `npm` script invocations hit an environment `EPERM` while resolving `C:\Users\kpmp0`; the direct npm CLI and local binaries were usable with F:-based cache/temp paths.

### Verification

- Initial `npm.cmd install` — failed with `ERESOLVE`; the first TypeScript version was unavailable to the configured registry metadata.
- Pinned versions were adjusted to established compatible releases.
- F:-redirected install using `npm.cmd install --legacy-peer-deps --no-audit --no-fund --fetch-retries=1 --fetch-timeout=30000` — passed; 216 packages added and `package-lock.json` generated.
- `node_modules/.bin/tsc.cmd --noEmit` — passed.
- `node_modules/.bin/eslint.cmd .` — passed.
- `node_modules/.bin/vitest.cmd run` — passed: 1 file, 1 test.
- `node_modules/.bin/vite.cmd build` — passed; Vite 6.2.2 produced `dist/`. Phaser emits a non-blocking large-chunk warning.
- Vite dev server on `http://127.0.0.1:5173/` — started successfully; HTTP checks for `/` and `/src/main.ts` returned 200.

### Known limitations

- No gameplay, puzzle engine, persistence, audio, haptics, or Android packaging yet.
- npm cache/temp folders were redirected to `.npm-cache/` and `.npm-tmp/` on F: and are ignored by Git.

## Phase 1 — Pure puzzle engine and playable slice

**Status:** complete

### Changes and decisions

- Added validated level schema, immutable removal transitions, directional ray checking, nearest-blocker feedback, completion, undo, restart, hint, and bounded greedy solver.
- Added five handcrafted levels: three tutorial boards and two practice boards.
- Connected the engine to a responsive Phaser board with tap input, blocked bump feedback, removal animation, and Undo/Restart/Hint/Next Level controls.
- Kept rotation, persistence, generation, Android packaging, audio, haptics, and monetization out of scope as required.

### Verification

- `node_modules/.bin/tsc.cmd --noEmit` — passed.
- `node_modules/.bin/eslint.cmd .` — passed.
- `node_modules/.bin/vitest.cmd run` — passed: 2 files, 7 tests.
- `node_modules/.bin/vite.cmd build` — passed; Phaser large-chunk warning remains non-blocking.
- Vite dev server — started on an available localhost port; `/` and `/src/main.ts` returned HTTP 200.
- Automated coverage includes all four directions, edge removal, nearest blocker, empty gaps, blocked taps, invalid IDs, no state mutation, completion, undo, restart, deadlock, solver replay, and malformed content.

### Known limitations

- Browser verification was limited to local server smoke requests; visual and touch-device QA remain for the next validation pass.
- The five levels are handcrafted and verified, not procedurally generated.

## Phase 2 — Content, persistence and core beta polish

**Status:** complete

### Changes and decisions

- Added a deterministic xorshift-style seeded generator with bounded attempts, difficulty bands, generator version, seed metadata, and reverse-order removal certificates.
- Bundled 30 verified levels: 5 handcrafted levels plus 25 deterministic generated levels across easy, medium, and hard bands.
- Added a content-validation script and versioned local save format with corrupt-save fallback and backup support.
- Added persisted current level, progress, unlocked level IDs, sound/haptics settings, and reduced-motion setting. The shell now restores progress and saves committed actions.
- Kept rotation, Android packaging, ads, analytics, backend, and remote generation deferred.

### Verification

- `node_modules/.bin/tsc.cmd --noEmit` — passed.
- `node_modules/.bin/eslint.cmd .` — passed.
- `node_modules/.bin/vitest.cmd run` — passed: 3 files, 12 tests.
- `node_modules/.bin/tsx.cmd scripts/validate-content.ts` — passed: 30 levels and certificates validated.
- Deterministic generation test — passed: 1,000 boards across tutorial/easy/medium/hard configurations.
- Save tests — passed: round-trip, corrupt current save, corrupt backup fallback, schema validation.
- `node_modules/.bin/vite.cmd build` — passed; Phaser large-chunk warning remains non-blocking.

### Known limitations

- Browser verification has not included visual/touch-device QA at 320/360/390/430 CSS-pixel widths.
- Audio and haptics are represented only by persisted settings; platform adapters are deferred.
- Generated levels use constructive certificates and proxy difficulty bands; human difficulty still requires playtesting.

## Phase 3 — Signature Shift mechanic

**Status:** complete

### Changes and decisions

- Added one-token clockwise rotation for explicitly shiftable tiles, with typed actions, token spending, cancelable UI mode, and undo restoration of both direction and token count.
- Added bounded memoized search with deterministic action ordering and explicit `solved`, `unsolvable`, and `unknown` outcomes.
- Added 10 curated shift levels, including three levels proven solvable with one token and unsolvable with zero tokens.
- Added schema 1 → schema 2 save migration and persisted remaining tile directions/tokens for rotated in-progress states.
- Added a Rotate control to the Phaser shell; removal-only campaign levels remain unchanged.

### Verification

- `node_modules/.bin/tsc.cmd --noEmit` — passed.
- `node_modules/.bin/eslint.cmd .` — passed.
- `node_modules/.bin/vitest.cmd run` — passed: 4 files, 17 tests.
- Shift-level proof tests — passed: 10 valid levels; 3 rotation-required claims verified.
- Rotation tests — passed: clockwise direction change, token exhaustion, illegal targets, undo restoration, and removal-only regression.
- Solver budget test — passed: timeout is reported as `unknown`, not impossibility.
- Save migration test — passed: schema 1 progress/settings preserved with schema 2 defaults.
- `node_modules/.bin/vite.cmd build` — passed; Phaser large-chunk warning remains non-blocking.

### Known limitations

- Rotation and save behavior have automated coverage but not yet received real-device or visual touch QA.
- Solver limits are intentionally bounded; a timeout remains `unknown` and is not treated as a dead-end proof.
- Player testing is still required before deciding whether Shift improves the baseline experience.

## Phase 4 — Android integration and beta QA

**Status:** incomplete — native project synced; debug APK gate is pending environment setup.

### Changes and decisions

- Verified current official Capacitor documentation and selected Capacitor 8 because this workspace has Node.js 22.14.0; Capacitor 9 requires Node.js 24 and newer Android Studio.
- Added Capacitor core, Android, App, and Haptics packages at version 8.0.0.
- Added `capacitor.config.ts` with placeholder application ID `com.arrowshift.game`; owner confirmation is still required before release use.
- Generated and synced the `android/` project. Sync detected `@capacitor/app` and `@capacitor/haptics`.
- Added lifecycle/back handling and an optional native haptics adapter with safe browser fallbacks.
- Excluded generated Android assets from ESLint without excluding the native project from source control.

### Verification

- Official Capacitor 8 environment guidance reviewed: Node 22+, Android Studio 2025.2.1 minimum, Android API 24+.
- Web typecheck, lint, 17 tests, and production build — passed after native integration.
- `cap add android` — passed.
- `cap sync android` — passed; web assets and two native plugins synced.
- `android/gradlew.bat assembleDebug` — attempted but failed while downloading Gradle 8.14.3 with `java.io.IOException: There is not enough space on the disk`.
- Retried with `GRADLE_USER_HOME` on F:; Gradle 8.14.3 downloaded successfully, but both fresh F: cache attempts failed moving Gradle’s temporary Groovy workspace into its immutable cache location. No APK was produced.
- Final retry with short F: paths (`GRADLE_USER_HOME=F:\\gradle-home`, `--project-cache-dir F:\\gradle-project-cache`) passed Gradle configuration, then failed at Java compilation because no Android SDK location was configured: `SDK location not found` and no `ANDROID_HOME`/`android/local.properties` was available.
- Android SDK, `adb`, Gradle, and Android Studio were not detected in the workspace environment.

### Known limitations

- No APK, installation, emulator, physical-device, offline cold-start, lifecycle, Back, audio, or touch-accuracy validation can be claimed yet.
- The Gradle distribution and Android SDK must be installed with sufficient writable disk space before the debug build gate can pass.
- The generated placeholder application ID must be confirmed by the owner before any release configuration.
- Environment recheck on 2026-12-05: `adb`, Gradle, Android Studio, `ANDROID_HOME`, and `ANDROID_SDK_ROOT` remain unavailable; only Java 21 is detected.

### Cloud-build continuation

- Added `.github/workflows/android.yml` using hosted Node 22, Java 21, Gradle setup, npm quality gates, Capacitor sync, debug APK assembly, and artifact upload.
- Workflow is prepared but not executed here because this workspace is not connected to a GitHub repository or hosted runner.
- Official action guidance reviewed: `actions/setup-java` configures Java and optional Gradle caching; `gradle/actions/setup-gradle` is the current successor to the deprecated Gradle build action.
- Local readiness recheck on 2026-12-05: typecheck, lint, 17 tests, and production build passed. Generated Gradle caches are ignored and excluded from lint; the hosted workflow remains the next Android build step.
- Cloud handoff on 2026-12-05: initialized Git, committed `cc683a0`, connected `origin` to `https://github.com/t3kama07/ArrowGame.git`, and pushed branch `main`. Hosted workflow execution/artifact status remains to be confirmed in GitHub Actions.
- Responsive polish on 2026-12-05: constrained the desktop presentation to a centered 480px portrait playfield while preserving 320px minimum narrow-screen behavior; local typecheck, lint, 17 tests, and production build passed.
