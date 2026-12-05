export type Direction = "N" | "E" | "S" | "W";

export interface Tile {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly direction: Direction;
  readonly shiftable?: boolean;
}

export interface Level {
  readonly id: string;
  readonly schemaVersion: 1;
  readonly width: number;
  readonly height: number;
  readonly tiles: readonly Tile[];
  readonly difficulty?: "tutorial" | "easy" | "medium" | "hard";
  readonly generatorVersion?: string;
  readonly seed?: number;
  readonly rotationTokens?: 0 | 1;
}

export interface GameState {
  readonly level: Level;
  readonly remaining: readonly Tile[];
  readonly undoStack: readonly { readonly tiles: readonly Tile[]; readonly rotationTokens: number }[];
  readonly rotationTokens: number;
  readonly completed: boolean;
}

export type Action =
  | { readonly type: "remove"; readonly tileId: string }
  | { readonly type: "rotate"; readonly tileId: string }
  | { readonly type: "undo" }
  | { readonly type: "restart" };

export type TransitionResult =
  | { readonly type: "removed"; readonly tileId: string; readonly completed: boolean }
  | { readonly type: "rotated"; readonly tileId: string; readonly direction: Direction; readonly rotationTokens: number }
  | { readonly type: "blocked"; readonly tileId: string; readonly blockerId: string }
  | { readonly type: "invalid"; readonly reason: "unknown-tile" | "already-complete" | "no-undo" | "not-shiftable" | "no-tokens" }
  | { readonly type: "undone" }
  | { readonly type: "restarted" };

export interface Transition {
  readonly state: GameState;
  readonly result: TransitionResult;
}
