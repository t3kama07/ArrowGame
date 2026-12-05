# AGENTS.md — Arrow Shift

## Mission
Build an original, polished, portrait-first, offline-capable Android puzzle game. Use `GAME_SPEC.md` as the product contract and `ROADMAP.md` as the implementation sequence. Arrow Shift is a working title, not a cleared trademark.

## Working method
- Inspect the repository, current phase, dependencies and git status before editing. Preserve existing user changes; never reset or overwrite unrelated work.
- Implement only the phase explicitly requested. Default to the first unfinished phase in `ROADMAP.md`. Do not skip acceptance gates or start monetization early.
- Keep changes small, coherent and testable. Choose the simplest reliable implementation. Use stable compatible dependencies; verify current official documentation before introducing native tooling or plugins. Commit the lockfile. Do not silently upgrade major versions.
- Resolve routine technical choices independently; document important assumptions. Stop at destructive changes, signing, production credentials, paid services or conflicting requirements. Never publish or make purchases without explicit approval.
- Do not write long planning essays or repeat these instructions. Provide a compact plan, implement, verify, then report changed files, commands/results, limitations and the next phase. Update `BUILD_LOG.md` at the end of each phase with actual evidence; do not mark untested work as complete.

## Architecture
- TypeScript strict mode, Vite, Phaser (2D), Vitest, Capacitor Android. Prefer plain TypeScript modules over a second UI framework. Use a DOM overlay only if it materially improves accessible controls.
- Keep the puzzle rules, immutable state transitions, seeded generator and solver framework-independent and testable in Node. Phaser renders engine state, not the other way around. One source of truth for gameplay.
- Use versioned, validated local saves. Never store secrets in source or commit signing keys. No backend, account system, remote config or analytics in MVP.
- Avoid duplicated logic, global mutable state, unnecessary dependencies, giant modules and speculative abstractions. Keep comments focused on invariants and tricky behavior.

## Design requirements
- Original visual identity: clean, flat, playful arcade design; no gradients, excessive shadows, generic dashboard cards, AI-looking UI, copied competitor layouts or copyrighted assets.
- Portrait mobile layout, clear arrows, readable contrast, generous touch targets, responsive safe areas, optional sound and haptics, reduced-motion option. No reliance on color alone.
- First launch must be playable quickly. No mandatory login, intrusive permission dialogs or forced ads. Invalid actions must be reversible or harmless.

## Verification
- Run typecheck, lint, unit tests and production web build before declaring a phase done. Add deterministic tests for rules and regression cases. When available, run browser touch and viewport checks; Android build and real-device validation are separate gates.
- Use a bounded generator/solver; never ship an unverified generated level. Include an offline fallback. Report exact seed, ruleset version and error for reproducible failures.
- If a command or device is unavailable, state what could not be verified and why. Never claim APK, AAB, store approval, performance or device testing without evidence.
- No advertising SDK or tracking until gameplay is approved and the release requirements are reviewed. Later ad integration must be optional, privacy-aware and testable, with test ad IDs in development.
