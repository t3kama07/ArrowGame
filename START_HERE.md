# Start here — Codex workflow

1. Create a new empty project folder named `arrow-shift` and copy these four Markdown files into its root. If using an existing repository, inspect it first; do not overwrite existing code.
2. Open that folder in VS Code and start Codex. Select GPT-6.2 Astra High (or GPT-6.2 Sol High for a lower-cost start). For focused coding, GPT-6 Luna High is appropriate if available on your plan/client.
3. Paste the following task into Codex chat, not into a source file:

> Read AGENTS.md, GAME_SPEC.md and ROADMAP.md. Inspect the current repository. Implement Phase 0 only, including the project setup, dependency compatibility, quality scripts, minimal runnable shell and build log. Follow the design and engineering constraints. Run the required checks and report exact results, any blockers and the next phase. Do not implement Phase 1, Android packaging, ads or other future features yet. Make routine technical decisions independently and keep the response concise.

4. After the agent finishes, inspect the files and run the README's commands. If Phase 0 passes, start a fresh task with the following prompt:

> Read AGENTS.md, GAME_SPEC.md, ROADMAP.md and BUILD_LOG.md. Verify the previous gate. Implement the next unfinished phase only. Add tests, run the required checks, record evidence, and stop at the phase gate. Do not expand scope or claim unverified results.

5. For Luna, assign narrow tasks within a phase if needed. Example:

> Implement only the responsive gameplay toolbar and its focused tests against the existing engine contract. Do not redesign the engine or change the generator. Run the relevant checks and report results.

6. Switch to Astra for solver correctness, unexplained architectural issues or final review. Example:

> Audit the rules, solver and generator against GAME_SPEC.md. Reproduce failures using deterministic seeds, fix confirmed defects, add regression tests, run all quality checks and update BUILD_LOG.md. Do not add features.

## Model guidance (verified 2026-12-03)
GPT-6.2 Sol is OpenAI's recommended starting point for most Codex coding tasks; GPT-6.2 Astra is for complex projects; GPT-6 Luna is efficient for small, focused repeatable tasks. Reasoning settings and access depend on client and plan. See https://learn.chatgpt.com/docs/models and https://developers.openai.com/api/docs/guides/model-selection . AGENTS.md is recognized as persistent repository guidance; see https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex .

## Important
These are proposed specifications and agent instructions, not generated game code. The name, mechanics, technology choices and targets are unvalidated product decisions. No claim is made that the game is commercially viable or that an Android build exists. Validate the first playable prototype before committing to the rest of the roadmap.
