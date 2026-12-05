import { hint, legalTiles, reduce } from "./rules";
import type { Action, GameState } from "./types";

export type SolveResult =
  | { readonly status: "solved"; readonly sequence: readonly string[] }
  | { readonly status: "unsolvable"; readonly sequence: readonly string[] }
  | { readonly status: "unknown"; readonly sequence: readonly string[] };

export function solve(initial: GameState, maxSteps = initial.remaining.length): SolveResult {
  let state = initial;
  const sequence: string[] = [];
  for (let step = 0; step < maxSteps; step += 1) {
    if (state.completed) return { status: "solved", sequence };
    const tile = hint(state);
    if (!tile) return { status: "unsolvable", sequence };
    const transition = reduce(state, { type: "remove", tileId: tile.id });
    if (transition.result.type !== "removed") return { status: "unknown", sequence };
    sequence.push(tile.id);
    state = transition.state;
  }
  return state.completed ? { status: "solved", sequence } : { status: "unknown", sequence };
}

export function isDeadlocked(state: GameState): boolean {
  return !state.completed && legalTiles(state).length === 0;
}

export type ShiftSolveResult =
  | { readonly status: "solved"; readonly sequence: readonly Action[]; readonly nodes: number }
  | { readonly status: "unsolvable"; readonly sequence: readonly Action[]; readonly nodes: number }
  | { readonly status: "unknown"; readonly sequence: readonly Action[]; readonly nodes: number };

export interface SearchLimits {
  readonly maxNodes?: number;
  readonly maxMilliseconds?: number;
}

function encode(state: GameState): string {
  return `${state.rotationTokens}|${state.remaining.map((tile) => `${tile.id}:${tile.direction}`).join(",")}`;
}

export function solveShift(initial: GameState, limits: SearchLimits = {}): ShiftSolveResult {
  const maxNodes = limits.maxNodes ?? 10_000;
  const deadline = Date.now() + (limits.maxMilliseconds ?? 100);
  const visited = new Set<string>();
  let nodes = 0;

  const visit = (state: GameState, path: readonly Action[]): ShiftSolveResult => {
    if (state.completed) return { status: "solved", sequence: path, nodes };
    nodes += 1;
    if (nodes > maxNodes || Date.now() > deadline) return { status: "unknown", sequence: path, nodes };
    const key = encode(state);
    if (visited.has(key)) return { status: "unsolvable", sequence: path, nodes };
    visited.add(key);
    const removals = [...legalTiles(state)].sort((a, b) => a.id.localeCompare(b.id));
    const actions: Action[] = removals.map((tile) => ({ type: "remove", tileId: tile.id }));
    if (state.rotationTokens > 0) {
      actions.push(...state.remaining.filter((tile) => tile.shiftable).sort((a, b) => a.id.localeCompare(b.id)).map((tile) => ({ type: "rotate" as const, tileId: tile.id })));
    }
    let sawUnknown = false;
    for (const action of actions) {
      const transition = reduce(state, action);
      if (transition.result.type === "invalid" || transition.result.type === "blocked") continue;
      const result = visit(transition.state, [...path, action]);
      if (result.status === "solved") return result;
      if (result.status === "unknown") sawUnknown = true;
    }
    return { status: sawUnknown ? "unknown" : "unsolvable", sequence: path, nodes };
  };

  return visit(initial, []);
}
