# Arrow Shift

Portrait-first, offline-capable puzzle prototype. The project is currently at Phase 0: build foundation only.

## Requirements

- Node.js 22.x or newer LTS-compatible release

## Commands

```bash
npm install
npm run dev
npm run check
```

`npm run check` runs typechecking, linting, unit tests, and the production web build.

## Cloud Android build

The repository includes `.github/workflows/android.yml`. Run it from GitHub Actions to execute the web checks and build a debug APK on a hosted runner, avoiding a local Android SDK. The APK is uploaded as a workflow artifact. This is a debug artifact only; signing and release publishing remain owner-controlled.

## Scope

The current shell intentionally contains no gameplay. Puzzle rules and the playable slice begin in Phase 1. See `GAME_SPEC.md`, `ROADMAP.md`, and `BUILD_LOG.md`.
