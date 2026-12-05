import { createState, reduce } from "./rules";
import type { Direction, Level, Tile } from "./types";

export interface GeneratorConfig {
  readonly difficulty: NonNullable<Level["difficulty"]>;
  readonly width: number;
  readonly height: number;
  readonly targetOccupancy: number;
  readonly seed: number;
  readonly generatorVersion?: string;
  readonly maxAttempts?: number;
}

export interface GeneratedLevel {
  readonly level: Level;
  readonly certificate: readonly string[];
}

const directions: readonly Direction[] = ["N", "E", "S", "W"];

class SeededRandom {
  private value: number;

  constructor(seed: number) { this.value = (seed >>> 0) || 0x9e3779b9; }

  next(): number {
    this.value ^= this.value << 13;
    this.value ^= this.value >>> 17;
    this.value ^= this.value << 5;
    return (this.value >>> 0) / 0x100000000;
  }
}

function rayIsClear(tiles: readonly Tile[], width: number, height: number, x: number, y: number, direction: Direction): boolean {
  const delta: Record<Direction, readonly [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  const [dx, dy] = delta[direction];
  let rayX = x + dx;
  let rayY = y + dy;
  while (rayX >= 0 && rayX < width && rayY >= 0 && rayY < height) {
    if (tiles.some((tile) => tile.x === rayX && tile.y === rayY)) return false;
    rayX += dx;
    rayY += dy;
  }
  return true;
}

export function generateLevel(config: GeneratorConfig): GeneratedLevel | undefined {
  const random = new SeededRandom(config.seed);
  const tiles: Tile[] = [];
  const certificate: string[] = [];
  const maxAttempts = config.maxAttempts ?? config.width * config.height * 16;
  let attempts = 0;
  while (tiles.length < config.targetOccupancy && attempts < maxAttempts) {
    attempts += 1;
    const candidates: Array<{ x: number; y: number; direction: Direction }> = [];
    for (let y = 0; y < config.height; y += 1) {
      for (let x = 0; x < config.width; x += 1) {
        if (tiles.some((tile) => tile.x === x && tile.y === y)) continue;
        for (const direction of directions) if (rayIsClear(tiles, config.width, config.height, x, y, direction)) candidates.push({ x, y, direction });
      }
    }
    if (candidates.length === 0) return undefined;
    const candidate = candidates[Math.floor(random.next() * candidates.length)];
    const id = `t${tiles.length.toString(36)}`;
    tiles.push({ id, ...candidate, direction: candidate.direction });
    certificate.unshift(id);
  }
  if (tiles.length !== config.targetOccupancy) return undefined;
  const level: Level = {
    id: `${config.difficulty}-${config.seed.toString(36)}`,
    schemaVersion: 1,
    width: config.width,
    height: config.height,
    tiles,
    difficulty: config.difficulty,
    generatorVersion: config.generatorVersion ?? "constructive-1",
    seed: config.seed,
  };
  const solved = certificate.reduce((state, tileId) => reduce(state, { type: "remove", tileId }).state, createState(level));
  return solved.completed ? { level, certificate } : undefined;
}

export function generateVerifiedLevel(config: GeneratorConfig): GeneratedLevel {
  const maxAttempts = config.maxAttempts ?? 100;
  for (let offset = 0; offset < maxAttempts; offset += 1) {
    const result = generateLevel({ ...config, seed: config.seed + offset });
    if (result) return result;
  }
  throw new Error(`Unable to generate a verified level from seed ${config.seed}`);
}
