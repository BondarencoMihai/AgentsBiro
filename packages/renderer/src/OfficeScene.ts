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

  private furnitureLayer!: Container;
  private agentLayer!: Container;
  private effectLayer!: Container;
  private agentSprites = new Map<string, AgentSprite>();
  private pathfinder!: Pathfinder;
  private needsSort = false;

  constructor() {
    this.app = new Application();
    this.grid = new IsoGrid(TILE_WIDTH, TILE_HEIGHT, GRID_COLS, GRID_ROWS);
    this.world = new Container();
  }

  /** Call after app.init() has completed */
  buildScene(): void {
    this.app.stage.addChild(this.world);

    // Center the world
    this.world.x = this.app.screen.width / 2;
    this.world.y = this.app.screen.height / 3;

    // Build layers back-to-front
    const floor = new Floor(this.grid);
    this.world.addChild(floor.container);

    const zones = new Zones(this.grid);
    this.world.addChild(zones.container);

    const walls = new Walls(this.grid);
    this.world.addChild(walls.container);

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
    const canvas = this.app.canvas;
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const scale = this.world.scale.x + (e.deltaY > 0 ? -0.05 : 0.05);
      this.world.scale.set(Math.max(0.3, Math.min(2.0, scale)));
    });

    // Middle-click or right-click drag pan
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
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    // Start update loop
    this.app.ticker.add(() => this.update());
  }

  private place<T extends Container>(item: T, col: number, row: number): T {
    const pos = this.grid.gridToScreen(col, row);
    item.position.set(pos.x, pos.y);
    this.furnitureLayer.addChild(item);
    return item;
  }

  private placeFurniture(): void {
    // Work Area
    this.place(new Desk(), 3, 3);
    this.place(new Desk(), 4, 4);
    this.place(new Plant(), 2, 2);

    // Library
    this.place(new Bookshelf(), 1, 2);
    this.place(new Bookshelf(), 1, 3);
    this.place(new Plant(), 0, 4);

    // Whiteboard
    this.place(new Whiteboard(), 5, 1);
    this.place(new Whiteboard(), 6, 1);

    // Break Area
    this.place(new CoffeeMachine(), 1, 7);
    this.place(new VendingMachine(), 2, 8);
    this.place(new Plant(), 0, 7);

    // Conference Room
    this.place(new ConferenceTable(), 8, 3);
    this.place(new Plant(), 7, 2);

    // Browser Station
    this.place(new BrowserStation(), 8, 6);
    this.place(new BrowserStation(), 9, 6);

    // Filing Cabinet
    this.place(new FilingCabinet(), 10, 4);
    this.place(new FilingCabinet(), 11, 4);

    // Entrance
    this.place(new Door(), 5, 9);
    this.place(new Plant(), 4, 9);
    this.place(new Plant(), 6, 9);
  }

  addAgent(id: string, name: string, color: string): void {
    if (this.agentSprites.has(id)) return;
    const sprite = new AgentSprite(name, color);
    const entrancePos = ZONE_POSITIONS[Zone.Entrance];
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

    const zonePos = ZONE_POSITIONS[zone as Zone];
    if (zonePos) {
      const screenPos = this.grid.gridToScreen(zonePos.col, zonePos.row);
      sprite.position.set(screenPos.x, screenPos.y);
      this.needsSort = true;
    }
  }

  private update(): void {
    const dt = this.app.ticker.deltaMS / 1000;
    if (this.needsSort) {
      this.agentLayer.children.sort((a, b) => a.y - b.y);
      this.needsSort = false;
    }
    for (const sprite of this.agentSprites.values()) {
      sprite.update(dt);
    }
  }

  destroy(): void {
    this.app.destroy(true, { children: true });
  }
}
