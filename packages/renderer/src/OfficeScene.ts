// packages/renderer/src/OfficeScene.ts

import { Application, Container } from "pixi.js";
import { IsoGrid } from "./IsoGrid.js";
import { Floor } from "./tiles/Floor.js";
import { Walls } from "./tiles/Walls.js";
import { Zones } from "./tiles/Zones.js";
import { TILE_WIDTH, TILE_HEIGHT, GRID_COLS, GRID_ROWS, ZONE_POSITIONS, type AgentState, Zone } from "@agentsbiro/shared";
import { Desk } from "./furniture/Desk.js";
import { Bookshelf } from "./furniture/Bookshelf.js";
import { ConferenceTable } from "./furniture/ConferenceTable.js";
import { CoffeeMachine } from "./furniture/CoffeeMachine.js";
import { BrowserStation } from "./furniture/BrowserStation.js";
import { FilingCabinet } from "./furniture/FilingCabinet.js";
import { Whiteboard } from "./furniture/Whiteboard.js";
import { Door } from "./furniture/Door.js";
import { Plant } from "./furniture/Plant.js";
import { VendingMachine } from "./furniture/VendingMachine.js";
import { AgentSprite } from "./agents/AgentSprite.js";
import { AgentAnimator } from "./agents/AgentAnimator.js";
import { Pathfinder } from "./agents/Pathfinder.js";

export class OfficeScene {
  public app: Application;
  public grid: IsoGrid;
  public world: Container;

  private floor!: Floor;
  private walls!: Walls;
  private zones!: Zones;
  private furnitureLayer!: Container;
  private agentLayer!: Container;
  private effectLayer!: Container;
  private agentSprites = new Map<string, AgentSprite>();
  private pathfinder!: Pathfinder;

  constructor() {
    this.app = new Application();
    this.grid = new IsoGrid(TILE_WIDTH, TILE_HEIGHT, GRID_COLS, GRID_ROWS);
    this.world = new Container();
  }

  async init(canvas: HTMLCanvasElement): Promise<void> {
    await this.app.init({
      canvas,
      resizeTo: canvas.parentElement ?? undefined,
      background: 0x0a0a14,
      antialias: true,
    });

    this.app.stage.addChild(this.world);

    // Center the world
    this.world.x = this.app.screen.width / 2;
    this.world.y = 80;

    // Build layers back-to-front
    this.floor = new Floor(this.grid);
    this.world.addChild(this.floor.container);

    this.zones = new Zones(this.grid);
    this.world.addChild(this.zones.container);

    this.walls = new Walls(this.grid);
    this.world.addChild(this.walls.container);

    this.furnitureLayer = new Container();
    this.world.addChild(this.furnitureLayer);

    this.placeFurniture();

    this.agentLayer = new Container();
    this.agentLayer.sortableChildren = true;
    this.world.addChild(this.agentLayer);

    this.effectLayer = new Container();
    this.world.addChild(this.effectLayer);

    this.pathfinder = new Pathfinder(this.grid);

    // Mouse wheel zoom
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const scale = this.world.scale.x + (e.deltaY > 0 ? -0.05 : 0.05);
      this.world.scale.set(Math.max(0.3, Math.min(2.0, scale)));
    });

    // Middle-click drag pan
    let dragging = false;
    let lastX = 0, lastY = 0;
    canvas.addEventListener("pointerdown", (e) => {
      if (e.button === 1 || e.button === 2) {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
      }
    });
    canvas.addEventListener("pointermove", (e) => {
      if (dragging) {
        this.world.x += e.clientX - lastX;
        this.world.y += e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
      }
    });
    canvas.addEventListener("pointerup", () => { dragging = false; });

    this.app.ticker.add(() => this.update());
  }

  private place<T extends Container>(item: T, col: number, row: number): T {
    const pos = this.grid.gridToScreen(col, row);
    item.position.set(pos.x, pos.y);
    this.furnitureLayer.addChild(item);
    return item;
  }

  private placeFurniture(): void {
    // Work Area (zone center ~col 3, row 3)
    this.place(new Desk(), 3, 3);
    this.place(new Desk(), 4, 4);
    this.place(new Plant(), 2, 2);

    // Library (zone center ~col 1, row 2)
    this.place(new Bookshelf(), 1, 2);
    this.place(new Bookshelf(), 1, 3);
    this.place(new Plant(), 0, 4);

    // Whiteboard (zone ~col 5, row 1)
    this.place(new Whiteboard(), 5, 1);
    this.place(new Whiteboard(), 6, 1);

    // Break Area (zone ~col 2, row 7)
    this.place(new CoffeeMachine(), 1, 7);
    this.place(new VendingMachine(), 2, 8);
    this.place(new Plant(), 0, 7);

    // Conference Room (zone ~col 7, row 3)
    this.place(new ConferenceTable(), 8, 3);
    this.place(new Plant(), 7, 2);

    // Browser Station (zone ~col 8, row 6)
    this.place(new BrowserStation(), 8, 6);
    this.place(new BrowserStation(), 9, 6);

    // Filing Cabinet (zone ~col 10, row 4)
    this.place(new FilingCabinet(), 10, 4);
    this.place(new FilingCabinet(), 11, 4);

    // Entrance (zone ~col 5, row 9)
    this.place(new Door(), 5, 9);
    this.place(new Plant(), 4, 9);
    this.place(new Plant(), 6, 9);
  }

  getFurnitureLayer(): Container { return this.furnitureLayer; }
  getAgentLayer(): Container { return this.agentLayer; }
  getEffectLayer(): Container { return this.effectLayer; }

  addAgent(id: string, name: string, color: string): void {
    if (this.agentSprites.has(id)) return;
    const sprite = new AgentSprite(name, color);
    // Place at entrance
    const entrancePos = ZONE_POSITIONS[Zone.Entrance as Zone];
    const screenPos = this.grid.gridToScreen(entrancePos.col, entrancePos.row);
    sprite.position.set(screenPos.x, screenPos.y);
    this.agentLayer.addChild(sprite);
    this.agentSprites.set(id, sprite);
  }

  removeAgent(id: string): void {
    const sprite = this.agentSprites.get(id);
    if (sprite) {
      this.agentLayer.removeChild(sprite);
      sprite.destroy();
      this.agentSprites.delete(id);
    }
  }

  updateAgentState(id: string, state: string, zone: string): void {
    const sprite = this.agentSprites.get(id);
    if (!sprite) return;

    const animName = AgentAnimator.getAnimationName(state as AgentState);
    sprite.playAnimation(animName);

    // Move agent to zone position
    const zonePos = ZONE_POSITIONS[zone as Zone];
    if (zonePos) {
      const screenPos = this.grid.gridToScreen(zonePos.col, zonePos.row);
      // Simple lerp to target (no pathfinding for now — just animate position)
      sprite.position.set(screenPos.x, screenPos.y);
    }
  }

  private update(): void {
    const dt = this.app.ticker.deltaMS / 1000;
    this.agentLayer.children.sort((a, b) => a.y - b.y);
    for (const sprite of this.agentSprites.values()) {
      sprite.update(dt);
    }
  }

  destroy(): void {
    this.app.destroy(true);
  }
}
