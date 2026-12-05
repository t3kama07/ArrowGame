import { describe, expect, it } from "vitest";
import { levels, shiftLevels } from "../src/content/levels";
import { createState, reduce, validateLevel } from "../src/engine/rules";
import { solve, solveShift } from "../src/engine/solver";

describe("shift mechanic", () => {
  it("ships ten valid shift levels and three rotation-required proofs", () => {
    expect(shiftLevels).toHaveLength(10);
    for (const level of shiftLevels) validateLevel(level);
    for (const level of shiftLevels.slice(0, 4)) {
      expect(solveShift(createState(level), { maxNodes: 1_000 }).status, level.id).toBe("solved");
      const noToken = { ...level, rotationTokens: 0 as const };
      expect(solveShift(createState(noToken), { maxNodes: 1_000 }).status, level.id).toBe("unsolvable");
    }
  });

  it("rotates clockwise, spends one token, and undo restores both", () => {
    const state = createState(shiftLevels[0]);
    const rotated = reduce(state, { type: "rotate", tileId: "a" });
    expect(rotated.result).toMatchObject({ type: "rotated", direction: "S", rotationTokens: 0 });
    expect(rotated.state.remaining.find((tile) => tile.id === "a")?.direction).toBe("S");
    expect(reduce(rotated.state, { type: "undo" }).state).toEqual(state);
    expect(reduce(rotated.state, { type: "rotate", tileId: "a" }).result).toMatchObject({ type: "invalid", reason: "no-tokens" });
  });

  it("rejects non-shiftable targets and preserves removal-only behavior", () => {
    const state = createState(shiftLevels[0]);
    expect(reduce(state, { type: "rotate", tileId: "b" }).result).toMatchObject({ type: "invalid", reason: "not-shiftable" });
    expect(solve(createState(levels[0])).status).toBe("solved");
  });

  it("distinguishes solver timeout from proof", () => {
    expect(solveShift(createState(shiftLevels[9]), { maxNodes: 0 }).status).toBe("unknown");
  });
});
