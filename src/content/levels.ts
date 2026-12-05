import type { Level } from "../engine/types";
import { generateVerifiedLevel } from "../engine/generator";

const handcraftedLevels: readonly Level[] = [
  { id: "tutorial-1", schemaVersion: 1, width: 3, height: 3, tiles: [{ id: "a", x: 1, y: 1, direction: "N" }] },
  { id: "tutorial-2", schemaVersion: 1, width: 3, height: 3, tiles: [
    { id: "a", x: 1, y: 1, direction: "N" }, { id: "b", x: 1, y: 0, direction: "E" },
  ] },
  { id: "tutorial-3", schemaVersion: 1, width: 4, height: 4, tiles: [
    { id: "a", x: 1, y: 1, direction: "E" }, { id: "b", x: 2, y: 1, direction: "S" }, { id: "c", x: 2, y: 2, direction: "W" },
  ] },
  { id: "practice-1", schemaVersion: 1, width: 4, height: 4, tiles: [
    { id: "a", x: 1, y: 1, direction: "N" }, { id: "b", x: 1, y: 0, direction: "E" }, { id: "c", x: 2, y: 0, direction: "E" }, { id: "d", x: 2, y: 1, direction: "W" },
  ] },
  { id: "practice-2", schemaVersion: 1, width: 5, height: 5, tiles: [
    { id: "a", x: 2, y: 2, direction: "N" }, { id: "b", x: 2, y: 1, direction: "E" }, { id: "c", x: 3, y: 1, direction: "S" }, { id: "d", x: 3, y: 2, direction: "E" },
    { id: "e", x: 1, y: 2, direction: "N" }, { id: "f", x: 1, y: 1, direction: "W" },
  ] },
];

const generatedConfigs = [
  ...Array.from({ length: 8 }, (_, index) => ({ difficulty: "easy" as const, width: 4, height: 4, targetOccupancy: 6, seed: 100 + index })),
  ...Array.from({ length: 9 }, (_, index) => ({ difficulty: "medium" as const, width: 5, height: 5, targetOccupancy: 10, seed: 200 + index })),
  ...Array.from({ length: 8 }, (_, index) => ({ difficulty: "hard" as const, width: 6, height: 6, targetOccupancy: 15, seed: 300 + index })),
];

export const generatedLevels: readonly Level[] = generatedConfigs.map((config) => generateVerifiedLevel(config).level);
export const levels: readonly Level[] = [...handcraftedLevels, ...generatedLevels];

export const shiftLevels: readonly Level[] = [
  { id: "shift-tutorial", schemaVersion: 1, width: 2, height: 2, rotationTokens: 1, tiles: [
    { id: "a", x: 0, y: 0, direction: "E", shiftable: true }, { id: "b", x: 1, y: 0, direction: "W" },
  ] },
  { id: "shift-required-2", schemaVersion: 1, width: 3, height: 3, rotationTokens: 1, tiles: [
    { id: "a", x: 1, y: 1, direction: "E", shiftable: true }, { id: "b", x: 2, y: 1, direction: "W" },
  ] },
  { id: "shift-required-3", schemaVersion: 1, width: 3, height: 2, rotationTokens: 1, tiles: [
    { id: "a", x: 0, y: 0, direction: "E", shiftable: true }, { id: "b", x: 1, y: 0, direction: "W" }, { id: "c", x: 2, y: 1, direction: "N" },
  ] },
  { id: "shift-required-4", schemaVersion: 1, width: 3, height: 3, rotationTokens: 1, tiles: [
    { id: "a", x: 0, y: 1, direction: "E", shiftable: true }, { id: "b", x: 1, y: 1, direction: "W" }, { id: "c", x: 2, y: 2, direction: "N" },
  ] },
  { id: "shift-easy-1", schemaVersion: 1, width: 3, height: 3, rotationTokens: 1, tiles: [
    { id: "a", x: 1, y: 1, direction: "N", shiftable: true }, { id: "b", x: 1, y: 0, direction: "E" },
  ] },
  { id: "shift-easy-2", schemaVersion: 1, width: 4, height: 4, rotationTokens: 1, tiles: [
    { id: "a", x: 1, y: 1, direction: "E", shiftable: true }, { id: "b", x: 2, y: 1, direction: "S" }, { id: "c", x: 2, y: 2, direction: "E" },
  ] },
  { id: "shift-easy-3", schemaVersion: 1, width: 4, height: 4, rotationTokens: 1, tiles: [
    { id: "a", x: 2, y: 2, direction: "N", shiftable: true }, { id: "b", x: 2, y: 1, direction: "E" }, { id: "c", x: 3, y: 1, direction: "S" },
  ] },
  { id: "shift-medium-1", schemaVersion: 1, width: 5, height: 5, rotationTokens: 1, tiles: [
    { id: "a", x: 2, y: 2, direction: "N", shiftable: true }, { id: "b", x: 2, y: 1, direction: "E" }, { id: "c", x: 3, y: 1, direction: "S" }, { id: "d", x: 3, y: 2, direction: "E" },
  ] },
  { id: "shift-medium-2", schemaVersion: 1, width: 5, height: 5, rotationTokens: 1, tiles: [
    { id: "a", x: 1, y: 3, direction: "N", shiftable: true }, { id: "b", x: 1, y: 2, direction: "E" }, { id: "c", x: 2, y: 2, direction: "S" }, { id: "d", x: 2, y: 3, direction: "E" }, { id: "e", x: 4, y: 4, direction: "W" },
  ] },
  { id: "shift-medium-3", schemaVersion: 1, width: 6, height: 6, rotationTokens: 1, tiles: [
    { id: "a", x: 2, y: 2, direction: "N", shiftable: true }, { id: "b", x: 2, y: 1, direction: "E" }, { id: "c", x: 3, y: 1, direction: "S" }, { id: "d", x: 3, y: 2, direction: "E" }, { id: "e", x: 5, y: 5, direction: "N" },
  ] },
];

export const allLevels: readonly Level[] = [...levels, ...shiftLevels];
