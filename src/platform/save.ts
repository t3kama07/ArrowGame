import type { GameState, Tile } from "../engine/types";

export interface Settings {
  readonly soundEnabled: boolean;
  readonly hapticsEnabled: boolean;
  readonly reducedMotion: boolean;
}

export interface SaveData {
  readonly schemaVersion: 2;
  readonly unlockedLevelIds: readonly string[];
  readonly currentLevelId: string;
  readonly removedTileIds: readonly string[];
  readonly settings: Settings;
  readonly rotationTokens: number;
  readonly remainingTiles?: readonly Tile[];
}

export const defaultSettings: Settings = { soundEnabled: true, hapticsEnabled: true, reducedMotion: false };
export const defaultSave = (levelId: string): SaveData => ({ schemaVersion: 2, unlockedLevelIds: [levelId], currentLevelId: levelId, removedTileIds: [], settings: defaultSettings, rotationTokens: 0 });

function isSettings(value: unknown): value is Settings {
  if (!value || typeof value !== "object") return false;
  const settings = value as Record<string, unknown>;
  return typeof settings.soundEnabled === "boolean" && typeof settings.hapticsEnabled === "boolean" && typeof settings.reducedMotion === "boolean";
}

export function validateSave(value: unknown): value is SaveData {
  if (!value || typeof value !== "object") return false;
  const save = value as Record<string, unknown>;
  return save.schemaVersion === 2 && typeof save.currentLevelId === "string" && Array.isArray(save.unlockedLevelIds) && save.unlockedLevelIds.every((id) => typeof id === "string") && Array.isArray(save.removedTileIds) && save.removedTileIds.every((id) => typeof id === "string") && typeof save.rotationTokens === "number" && isSettings(save.settings);
}

export function saveFromState(state: GameState, unlockedLevelIds: readonly string[], settings: Settings): SaveData {
  return { schemaVersion: 2, unlockedLevelIds: [...new Set(unlockedLevelIds)], currentLevelId: state.level.id, removedTileIds: state.level.tiles.filter((tile) => !state.remaining.some((remaining) => remaining.id === tile.id)).map((tile) => tile.id), settings, rotationTokens: state.rotationTokens, remainingTiles: state.remaining.map((tile) => ({ ...tile })) };
}

function migrate(value: unknown): SaveData | undefined {
  if (!value || typeof value !== "object") return undefined;
  const save = value as Record<string, unknown>;
  if (save.schemaVersion !== 1 || typeof save.currentLevelId !== "string" || !Array.isArray(save.unlockedLevelIds) || !Array.isArray(save.removedTileIds) || !isSettings(save.settings)) return undefined;
  return { schemaVersion: 2, unlockedLevelIds: save.unlockedLevelIds.filter((id): id is string => typeof id === "string"), currentLevelId: save.currentLevelId, removedTileIds: save.removedTileIds.filter((id): id is string => typeof id === "string"), settings: save.settings, rotationTokens: 0 };
}

export function loadSave(storage: Pick<Storage, "getItem" | "setItem">, firstLevelId: string, key = "arrow-shift-save"): SaveData {
  const raw = storage.getItem(key);
  if (raw) {
    try { const parsed: unknown = JSON.parse(raw); if (validateSave(parsed)) return parsed; const migrated = migrate(parsed); if (migrated) return migrated; } catch { /* corrupted saves fall through to a safe default */ }
  }
  const backup = storage.getItem(`${key}.backup`);
  if (backup) {
    try { const parsed: unknown = JSON.parse(backup); if (validateSave(parsed)) return parsed; } catch { /* ignore invalid backup */ }
  }
  return defaultSave(firstLevelId);
}

export function persistSave(storage: Pick<Storage, "getItem" | "setItem">, save: SaveData, key = "arrow-shift-save"): void {
  const current = storage.getItem(key);
  if (current) storage.setItem(`${key}.backup`, current);
  storage.setItem(key, JSON.stringify(save));
}
