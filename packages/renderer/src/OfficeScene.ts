// packages/renderer/src/OfficeScene.ts

import { Application, Container } from "pixi.js";
import { IsoGrid } from "./IsoGrid.js";
import { Floor } from "./tiles/Floor.js";
import { Walls } from "./tiles/Walls.js";
import { Zones } from "./tiles/Zones.js";
import { TILE_WIDTH, TILE_HEIGHT, GRID_COLS, GRID_ROWS } from "@agentsbiro/shared";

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

    this.agentLayer = new Container();
    this.agentLayer.sortableChildren = true;
    this.world.addChild(this.agentLayer);

    this.effectLayer = new Container();
    this.world.addChild(this.effectLayer);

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

  getFurnitureLayer(): Container { return this.furnitureLayer; }
  getAgentLayer(): Container { return this.agentLayer; }
  getEffectLayer(): Container { return this.effectLayer; }

  private update(): void {
    this.agentLayer.children.sort((a, b) => a.y - b.y);
  }

  destroy(): void {
    this.app.destroy(true);
  }
}
