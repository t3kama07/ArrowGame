import { describe, expect, it } from "vitest";
import { solve as solveLevel } from "../src/engine/solver";
import { generateLevel, generateVerifiedLevel } from "../src/engine/generator";
import { createState, replay, validateLevel } from "../src/engine/rules";
import { levels } from "../src/content/levels";
import { defaultSave, loadSave, persistSave, saveFromState, validateSave } from "../src/platform/save";

class MemoryStorage {
  private values = new Map<string, string>();
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, value); }
}

describe("phase 2 generated content", () => {
  it("ships at least 30 unique verified levels", () => {
    expect(levels.length).toBeGreaterThanOrEqual(30);
    expect(new Set(levels.map((level) => level.id)).size).toBe(levels.length);
    for (const level of levels) {
      validateLevel(level);
      const solved = solveLevel(createState(level));
      expect(solved.status, level.id).toBe("solved");
      expect(replay(level, solved.sequence).completed, level.id).toBe(true);
    }
  });

  it("reproduces 1,000 deterministic generated boards across bands", () => {
    const configs = [
      { difficulty: "tutorial" as const, width: 4, height: 4, targetOccupancy: 4 },
      { difficulty: "easy" as const, width: 4, height: 4, targetOccupancy: 6 },
      { difficulty: "medium" as const, width: 5, height: 5, targetOccupancy: 10 },
      { difficulty: "hard" as const, width: 6, height: 6, targetOccupancy: 15 },
    ];
    for (let index = 0; index < 1000; index += 1) {
      const config = configs[index % configs.length];
      const first = generateVerifiedLevel({ ...config, seed: 10_000 + index });
      const second = generateVerifiedLevel({ ...config, seed: 10_000 + index });
      expect(first.level).toEqual(second.level);
      expect(replay(first.level, first.certificate).completed).toBe(true);
    }
  });

  it("rejects malformed content and reports bounded exhaustion", () => {
    expect(() => validateLevel({ ...levels[0], tiles: [{ ...levels[0].tiles[0], x: 99 }] })).toThrow();
    expect(() => generateVerifiedLevel({ difficulty: "easy", width: 1, height: 1, targetOccupancy: 2, seed: 1, maxAttempts: 1 })).toThrow();
    const deadlock = { id: "dead", schemaVersion: 1 as const, width: 2, height: 1, tiles: [{ id: "a", x: 0, y: 0, direction: "E" as const }, { id: "b", x: 1, y: 0, direction: "W" as const }] };
    expect(solveLevel(createState(deadlock)).status).toBe("unsolvable");
    expect(generateLevel({ difficulty: "easy", width: 1, height: 1, targetOccupancy: 2, seed: 1 })).toBeUndefined();
  });
});

describe("versioned local saves", () => {
  it("round-trips committed progress and settings", () => {
    const storage = new MemoryStorage();
    const state = createState(levels[0]);
    const progress = saveFromState(state, [levels[0].id, levels[1].id], { soundEnabled: false, hapticsEnabled: true, reducedMotion: true });
    persistSave(storage, progress);
    expect(loadSave(storage, levels[0].id)).toEqual(progress);
    expect(validateSave(progress)).toBe(true);
  });

  it("falls back safely for corrupt current and backup data", () => {
    const storage = new MemoryStorage();
    storage.setItem("arrow-shift-save", "not-json");
    expect(loadSave(storage, levels[0].id)).toEqual(defaultSave(levels[0].id));
    storage.setItem("arrow-shift-save", JSON.stringify({ schemaVersion: 99 }));
    expect(loadSave(storage, levels[0].id).schemaVersion).toBe(2);
  });

  it("migrates schema 1 saves without losing progress or settings", () => {
    const storage = new MemoryStorage();
    storage.setItem("arrow-shift-save", JSON.stringify({ schemaVersion: 1, unlockedLevelIds: [levels[0].id], currentLevelId: levels[0].id, removedTileIds: ["a"], settings: { soundEnabled: false, hapticsEnabled: true, reducedMotion: false } }));
    const migrated = loadSave(storage, levels[0].id);
    expect(migrated.schemaVersion).toBe(2);
    expect(migrated.removedTileIds).toEqual(["a"]);
    expect(migrated.rotationTokens).toBe(0);
  });
});
