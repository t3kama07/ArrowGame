import type { Action, Direction, GameState, Level, Tile, Transition } from "./types";

const directions: Record<Direction, readonly [number, number]> = {
  N: [0, -1],
  E: [1, 0],
  S: [0, 1],
  W: [-1, 0],
};

export function validateLevel(level: Level): void {
  if (level.schemaVersion !== 1) throw new Error("Unsupported level schema");
  if (level.rotationTokens !== undefined && level.rotationTokens !== 0 && level.rotationTokens !== 1) throw new Error("Rotation tokens must be zero or one");
  if (!Number.isInteger(level.width) || !Number.isInteger(level.height) || level.width < 1 || level.width > 7 || level.height < 1 || level.height > 7) {
    throw new Error("Level dimensions must be integers from 1 to 7");
  }
  const ids = new Set<string>();
  const cells = new Set<string>();
  for (const tile of level.tiles) {
    if (ids.has(tile.id)) throw new Error(`Duplicate tile ID: ${tile.id}`);
    if (cells.has(`${tile.x},${tile.y}`)) throw new Error(`Duplicate tile cell: ${tile.x},${tile.y}`);
    if (!Number.isInteger(tile.x) || tile.x < 0 || tile.x >= level.width || !Number.isInteger(tile.y) || tile.y < 0 || tile.y >= level.height) {
      throw new Error(`Tile out of bounds: ${tile.id}`);
    }
    if (!(tile.direction in directions)) throw new Error(`Invalid direction: ${tile.id}`);
    if (tile.shiftable !== undefined && typeof tile.shiftable !== "boolean") throw new Error(`Invalid shiftable flag: ${tile.id}`);
    ids.add(tile.id);
    cells.add(`${tile.x},${tile.y}`);
  }
}

export function createState(level: Level): GameState {
  validateLevel(level);
  return { level, remaining: level.tiles.map((tile) => ({ ...tile })), undoStack: [], rotationTokens: level.rotationTokens ?? 0, completed: level.tiles.length === 0 };
}

export function restoreState(level: Level, remaining: readonly Tile[], rotationTokens: number): GameState {
  const initial = createState(level);
  const known = new Map(initial.remaining.map((tile) => [tile.id, tile]));
  if (remaining.some((tile) => !known.has(tile.id)) || new Set(remaining.map((tile) => tile.id)).size !== remaining.length) return initial;
  return { ...initial, remaining: remaining.map((tile) => ({ ...tile })), rotationTokens: Math.max(0, Math.min(level.rotationTokens ?? 0, rotationTokens)), completed: remaining.length === 0 };
}

function tileAt(state: GameState, x: number, y: number): Tile | undefined {
  return state.remaining.find((tile) => tile.x === x && tile.y === y);
}

export function firstBlocker(state: GameState, tile: Tile): Tile | undefined {
  const [dx, dy] = directions[tile.direction];
  let x = tile.x + dx;
  let y = tile.y + dy;
  while (x >= 0 && x < state.level.width && y >= 0 && y < state.level.height) {
    const blocker = tileAt(state, x, y);
    if (blocker) return blocker;
    x += dx;
    y += dy;
  }
  return undefined;
}

export function legalTiles(state: GameState): readonly Tile[] {
  return state.remaining.filter((tile) => !firstBlocker(state, tile));
}

export function hint(state: GameState): Tile | undefined {
  return [...legalTiles(state)].sort((a, b) => a.id.localeCompare(b.id))[0];
}

export function reduce(state: GameState, action: Action): Transition {
  if (action.type === "restart") return { state: createState(state.level), result: { type: "restarted" } };
  if (action.type === "undo") {
    const previous = state.undoStack.at(-1);
    if (!previous) return { state, result: { type: "invalid", reason: "no-undo" } };
    const undoStack = state.undoStack.slice(0, -1);
    return { state: { ...state, remaining: previous.tiles, rotationTokens: previous.rotationTokens, undoStack, completed: previous.tiles.length === 0 }, result: { type: "undone" } };
  }

  if (state.completed) return { state, result: { type: "invalid", reason: "already-complete" } };
  if (action.type === "rotate") {
    if (state.rotationTokens < 1) return { state, result: { type: "invalid", reason: "no-tokens" } };
    const tile = state.remaining.find((candidate) => candidate.id === action.tileId);
    if (!tile) return { state, result: { type: "invalid", reason: "unknown-tile" } };
    if (!tile.shiftable) return { state, result: { type: "invalid", reason: "not-shiftable" } };
    const clockwise: Record<Direction, Direction> = { N: "E", E: "S", S: "W", W: "N" };
    const remaining = state.remaining.map((candidate) => candidate.id === tile.id ? { ...candidate, direction: clockwise[candidate.direction] } : candidate);
    return { state: { ...state, remaining, rotationTokens: state.rotationTokens - 1, undoStack: [...state.undoStack, { tiles: state.remaining, rotationTokens: state.rotationTokens }] }, result: { type: "rotated", tileId: tile.id, direction: clockwise[tile.direction], rotationTokens: state.rotationTokens - 1 } };
  }
  const tile = state.remaining.find((candidate) => candidate.id === action.tileId);
  if (!tile) return { state, result: { type: "invalid", reason: "unknown-tile" } };
  const blocker = firstBlocker(state, tile);
  if (blocker) return { state, result: { type: "blocked", tileId: tile.id, blockerId: blocker.id } };
  const remaining = state.remaining.filter((candidate) => candidate.id !== tile.id);
  const completed = remaining.length === 0;
  return {
    state: { ...state, remaining, undoStack: [...state.undoStack, { tiles: state.remaining, rotationTokens: state.rotationTokens }], completed },
    result: { type: "removed", tileId: tile.id, completed },
  };
}

export function replay(level: Level, tileIds: readonly string[]): GameState {
  return tileIds.reduce((state, tileId) => reduce(state, { type: "remove", tileId }).state, createState(level));
}
