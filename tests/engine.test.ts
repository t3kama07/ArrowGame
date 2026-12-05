import { describe, expect, it } from "vitest";
import { levels } from "../src/content/levels";
import { createState, firstBlocker, legalTiles, reduce, replay, validateLevel } from "../src/engine/rules";
import { isDeadlocked, solve } from "../src/engine/solver";
import type { Level } from "../src/engine/types";

const level: Level = {
  id: "fixture",
  schemaVersion: 1,
  width: 3,
  height: 3,
  tiles: [
    { id: "north", x: 1, y: 1, direction: "N" },
    { id: "east", x: 1, y: 0, direction: "E" },
    { id: "west", x: 0, y: 2, direction: "E" },
  ],
};

describe("removal-only puzzle rules", () => {
  it("removes arrows at every edge-facing direction", () => {
    for (const [direction, x, y] of [["N", 1, 0], ["E", 2, 1], ["S", 1, 2], ["W", 0, 1]] as const) {
      const single: Level = { ...level, tiles: [{ id: direction, x, y, direction }] };
      const transition = reduce(createState(single), { type: "remove", tileId: direction });
      expect(transition.result.type).toBe("removed");
      expect(transition.state.completed).toBe(true);
    }
  });

  it("reports the nearest blocker and leaves state unchanged", () => {
    const state = createState(level);
    expect(firstBlocker(state, state.remaining[0])).toMatchObject({ id: "east" });
    const transition = reduce(state, { type: "remove", tileId: "north" });
    expect(transition.result).toEqual({ type: "blocked", tileId: "north", blockerId: "east" });
    expect(transition.state).toBe(state);
  });

  it("allows empty gaps and rejects invalid IDs without mutation", () => {
    const state = createState(level);
    expect(legalTiles(state).map((tile) => tile.id)).toContain("west");
    const transition = reduce(state, { type: "remove", tileId: "missing" });
    expect(transition.result.type).toBe("invalid");
    expect(transition.state).toBe(state);
  });

  it("supports undo, restart, and completion", () => {
    const initial = createState(level);
    const afterFirst = reduce(initial, { type: "remove", tileId: "west" }).state;
    expect(reduce(afterFirst, { type: "undo" }).state.remaining).toHaveLength(3);
    const completed = replay(level, ["east", "north", "west"]);
    expect(completed.completed).toBe(true);
    expect(reduce(completed, { type: "restart" }).state.remaining).toHaveLength(3);
  });

  it("solves every shipped level and replays its certificate", () => {
    for (const shipped of levels) {
      const solved = solve(createState(shipped));
      expect(solved.status, shipped.id).toBe("solved");
      expect(replay(shipped, solved.sequence).completed, shipped.id).toBe(true);
    }
  });

  it("detects a deadlock and validates malformed content", () => {
    const deadlock: Level = { id: "deadlock", schemaVersion: 1, width: 2, height: 2, tiles: [
      { id: "a", x: 0, y: 0, direction: "E" }, { id: "b", x: 1, y: 0, direction: "W" },
    ] };
    expect(isDeadlocked(createState(deadlock))).toBe(true);
    expect(() => validateLevel({ ...deadlock, tiles: [{ ...deadlock.tiles[0], x: 9 }] })).toThrow();
  });
});
