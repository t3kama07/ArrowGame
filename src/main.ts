import Phaser from "phaser";
import "./style.css";
import { allLevels } from "./content/levels";
import { createState, hint, reduce, replay, restoreState } from "./engine/rules";
import type { GameState, Tile } from "./engine/types";
import { defaultSettings, loadSave, persistSave, saveFromState, type Settings } from "./platform/save";
import { impact } from "./platform/haptics";
import { registerLifecycle } from "./platform/lifecycle";

const palette = { background: 0xf7f1e7, ink: "#172a3a", teal: 0x2d9c95, tile: 0xfffdf7, coral: "#e87561" };
const arrowGlyph: Record<Tile["direction"], string> = { N: "^", E: ">", S: "v", W: "<" };
const levels = allLevels;

class GameScene extends Phaser.Scene {
  private state: GameState = createState(levels[0]);
  private levelIndex = 0;
  private unlockedLevelIds: string[] = [levels[0].id];
  private settings: Settings = defaultSettings;
  private storage?: Storage;
  private boardLeft = 0;
  private boardTop = 0;
  private boardSize = 0;
  private tileSize = 0;
  private tileNodes = new Map<string, Phaser.GameObjects.Container>();
  private message?: Phaser.GameObjects.Text;
  private inputLocked = false;
  private rotationMode = false;

  constructor() { super("game"); }

  create(): void {
    void registerLifecycle(() => { if (this.rotationMode) { this.rotationMode = false; this.render(); } else if (this.state.completed) { this.levelIndex = Math.max(0, this.levelIndex - 1); this.state = createState(levels[this.levelIndex]); this.render(); } });
    this.storage = typeof localStorage === "undefined" ? undefined : localStorage;
    if (this.storage) {
      const save = loadSave(this.storage, levels[0].id);
      const savedIndex = levels.findIndex((level) => level.id === save.currentLevelId);
      this.levelIndex = savedIndex >= 0 ? savedIndex : 0;
      this.unlockedLevelIds = [...save.unlockedLevelIds];
      this.settings = save.settings;
      this.state = save.remainingTiles ? restoreState(levels[this.levelIndex], save.remainingTiles, save.rotationTokens) : replay(levels[this.levelIndex], save.removedTileIds);
    }
    this.scale.on("resize", this.render, this);
    this.render();
  }

  private render(): void {
    const { width, height } = this.scale;
    this.children.removeAll(true);
    this.tileNodes.clear();
    const board = this.add.graphics();
    this.add.text(width / 2, 34, "ARROW SHIFT", { color: palette.ink, fontFamily: "Arial", fontSize: "25px", fontStyle: "bold" }).setOrigin(0.5);
    this.add.text(width / 2, 68, `LEVEL ${this.levelIndex + 1}  ·  ${this.state.remaining.length} LEFT${this.state.rotationTokens > 0 ? `  ·  SHIFT ${this.state.rotationTokens}` : ""}`, { color: palette.ink, fontFamily: "Arial", fontSize: "14px" }).setOrigin(0.5);
    this.boardSize = Math.min(width - 36, height * 0.53, 390);
    this.tileSize = this.boardSize / this.state.level.width;
    this.boardLeft = (width - this.boardSize) / 2;
    this.boardTop = Math.max(108, (height - this.boardSize) * 0.43);
    board.fillStyle(palette.teal, 0.1);
    board.fillRoundedRect(this.boardLeft, this.boardTop, this.boardSize, this.boardSize, 18);
    board.lineStyle(2, palette.teal, 0.45);
    board.strokeRoundedRect(this.boardLeft, this.boardTop, this.boardSize, this.boardSize, 18);
    this.drawTiles();
    this.drawControls(width, height);
    const settings = this.add.text(width - 18, 34, this.settings.reducedMotion ? "MOTION: REDUCED" : "MOTION: NORMAL", { color: palette.ink, fontFamily: "Arial", fontSize: "10px" }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true });
    settings.on("pointerup", () => this.toggleReducedMotion());
    this.message = this.add.text(width / 2, height - 42, this.state.completed ? "CLEARED! TAP NEXT" : "Tap an arrow with a clear path", { color: palette.ink, fontFamily: "Arial", fontSize: "14px" }).setOrigin(0.5);
  }

  private drawTiles(): void {
    for (const tile of this.state.remaining) {
      const x = this.boardLeft + (tile.x + 0.5) * this.tileSize;
      const y = this.boardTop + (tile.y + 0.5) * this.tileSize;
      const container = this.add.container(x, y).setSize(this.tileSize * 0.9, this.tileSize * 0.9).setInteractive();
      const body = this.add.graphics();
      body.fillStyle(palette.tile, 1);
      body.fillRoundedRect(-this.tileSize * 0.42, -this.tileSize * 0.42, this.tileSize * 0.84, this.tileSize * 0.84, 14);
      body.lineStyle(2, palette.teal, 0.7);
      body.strokeRoundedRect(-this.tileSize * 0.42, -this.tileSize * 0.42, this.tileSize * 0.84, this.tileSize * 0.84, 14);
      const glyph = this.add.text(0, 0, arrowGlyph[tile.direction], { color: palette.ink, fontFamily: "Arial", fontSize: `${Math.max(28, this.tileSize * 0.52)}px`, fontStyle: "bold" }).setOrigin(0.5);
      container.add([body, glyph]);
      container.on("pointerup", () => this.rotationMode ? this.rotateTile(tile.id) : this.removeTile(tile.id));
      this.tileNodes.set(tile.id, container);
    }
  }

  private drawControls(width: number, height: number): void {
    const controls = [["UNDO", width * 0.2, () => this.dispatch({ type: "undo" })], ["RESTART", width * 0.5, () => this.dispatch({ type: "restart" })], ["HINT", width * 0.8, () => this.showHint()]] as const;
    for (const [label, x, callback] of controls) {
      const button = this.add.text(x, height * 0.78, label, { color: palette.ink, backgroundColor: "#d8efea", fontFamily: "Arial", fontSize: "13px", padding: { left: 12, right: 12, top: 10, bottom: 10 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      button.on("pointerup", callback);
    }
    if (this.state.level.tiles.some((tile) => tile.shiftable)) {
      const rotate = this.add.text(width / 2, height * 0.69, this.rotationMode ? "CANCEL ROTATE" : `ROTATE (${this.state.rotationTokens})`, { color: palette.ink, backgroundColor: this.rotationMode ? "#f6d4ca" : "#d8efea", fontFamily: "Arial", fontSize: "13px", padding: { left: 14, right: 14, top: 10, bottom: 10 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      rotate.on("pointerup", () => { this.rotationMode = !this.rotationMode; this.render(); });
    }
    if (this.state.completed) {
      const next = this.add.text(width / 2, height * 0.87, this.levelIndex + 1 < levels.length ? "NEXT LEVEL" : "PLAY AGAIN", { color: "#ffffff", backgroundColor: "#2d9c95", fontFamily: "Arial", fontSize: "15px", fontStyle: "bold", padding: { left: 18, right: 18, top: 12, bottom: 12 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      next.on("pointerup", () => this.nextLevel());
    }
  }

  private removeTile(tileId: string): void {
    if (this.inputLocked) return;
    const transition = reduce(this.state, { type: "remove", tileId });
    if (transition.result.type === "blocked") {
      void impact(this.settings.hapticsEnabled);
      this.message?.setText("BLOCKED — clear the nearest arrow first").setColor(palette.coral);
      const node = this.tileNodes.get(tileId);
      if (node) this.tweens.add({ targets: node, x: node.x + 7, duration: 50, yoyo: true, repeat: 1 });
      return;
    }
    if (transition.result.type !== "removed") return;
    this.inputLocked = true;
    void impact(this.settings.hapticsEnabled);
    const node = this.tileNodes.get(tileId);
    if (node) this.tweens.add({ targets: node, alpha: 0, scale: 0.7, duration: this.settings.reducedMotion ? 1 : 180 });
    this.state = transition.state;
    this.saveProgress();
    this.time.delayedCall(this.settings.reducedMotion ? 1 : 190, () => { this.inputLocked = false; this.render(); });
  }

  private dispatch(action: { type: "undo" } | { type: "restart" }): void {
    if (this.inputLocked) return;
    const transition = reduce(this.state, action);
    if (transition.result.type === "invalid") return;
    this.state = transition.state;
    this.saveProgress();
    this.render();
  }

  private rotateTile(tileId: string): void {
    if (this.inputLocked) return;
    const transition = reduce(this.state, { type: "rotate", tileId });
    if (transition.result.type === "invalid") {
      this.message?.setText(transition.result.reason === "not-shiftable" ? "THAT TILE CANNOT ROTATE" : "NO SHIFT TOKEN LEFT").setColor(palette.coral);
      return;
    }
    this.state = transition.state;
    this.rotationMode = false;
    this.saveProgress();
    this.render();
  }

  private showHint(): void {
    const target = hint(this.state);
    this.message?.setText(target ? `TRY ${target.id.toUpperCase()}` : "NO LEGAL MOVE — UNDO OR RESTART").setColor(palette.ink);
  }

  private nextLevel(): void {
    this.levelIndex = (this.levelIndex + 1) % levels.length;
    if (!this.unlockedLevelIds.includes(levels[this.levelIndex].id)) this.unlockedLevelIds.push(levels[this.levelIndex].id);
    this.state = createState(levels[this.levelIndex]);
    this.saveProgress();
    this.render();
  }

  private toggleReducedMotion(): void {
    this.settings = { ...this.settings, reducedMotion: !this.settings.reducedMotion };
    this.saveProgress();
    this.render();
  }

  private saveProgress(): void {
    if (this.storage) persistSave(this.storage, saveFromState(this.state, this.unlockedLevelIds, this.settings));
  }
}

new Phaser.Game({ type: Phaser.AUTO, parent: "game", backgroundColor: palette.background, scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH, width: 390, height: 844 }, scene: [GameScene] });
