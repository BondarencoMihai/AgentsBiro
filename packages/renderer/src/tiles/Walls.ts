import { Container, Graphics } from "pixi.js";
import { IsoGrid } from "../IsoGrid.js";

const WALL_HEIGHT = 60;

export class Walls {
  public container: Container;

  constructor(private grid: IsoGrid) {
    this.container = new Container();
    this.draw();
  }

  private draw(): void {
    const startL = this.grid.gridToScreen(0, 0);
    const endL = this.grid.gridToScreen(0, this.grid.rows);

    const leftWall = new Graphics()
      .poly([
        { x: startL.x, y: startL.y - WALL_HEIGHT },
        { x: endL.x, y: endL.y - WALL_HEIGHT },
        { x: endL.x, y: endL.y },
        { x: startL.x, y: startL.y },
      ])
      .fill(0x2a2a48)
      .stroke({ color: 0x3a3a58, width: 1 });
    this.container.addChild(leftWall);

    const startR = this.grid.gridToScreen(0, 0);
    const endR = this.grid.gridToScreen(this.grid.cols, 0);

    const rightWall = new Graphics()
      .poly([
        { x: startR.x, y: startR.y - WALL_HEIGHT },
        { x: endR.x, y: endR.y - WALL_HEIGHT },
        { x: endR.x, y: endR.y },
        { x: startR.x, y: startR.y },
      ])
      .fill(0x222240)
      .stroke({ color: 0x3a3a58, width: 1 });
    this.container.addChild(rightWall);

    const topCap = new Graphics()
      .poly([
        { x: startL.x, y: startL.y - WALL_HEIGHT },
        { x: startL.x, y: startL.y - WALL_HEIGHT - 6 },
        { x: endR.x, y: endR.y - WALL_HEIGHT - 6 },
        { x: endR.x, y: endR.y - WALL_HEIGHT },
      ])
      .fill(0x35355a);
    this.container.addChild(topCap);

    this.addWindows();
  }

  private addWindows(): void {
    for (const row of [2, 5, 8]) {
      const p1 = this.grid.gridToScreen(0, row);
      const p2 = this.grid.gridToScreen(0, row + 1);

      const win = new Graphics()
        .poly([
          { x: p1.x, y: p1.y - WALL_HEIGHT + 15 },
          { x: p2.x, y: p2.y - WALL_HEIGHT + 15 },
          { x: p2.x, y: p2.y - 15 },
          { x: p1.x, y: p1.y - 15 },
        ])
        .fill(0x0d1520)
        .stroke({ color: 0x4a4a6a, width: 1.5 });
      this.container.addChild(win);

      // Glass reflection as separate Graphics
      const reflection = new Graphics()
        .poly([
          { x: p1.x + 2, y: p1.y - WALL_HEIGHT + 20 },
          { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 - WALL_HEIGHT + 20 },
          { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 - 20 },
          { x: p1.x + 2, y: p1.y - 20 },
        ])
        .fill({ color: 0x1a2a40, alpha: 0.3 });
      this.container.addChild(reflection);
    }

    for (const col of [3, 6, 9]) {
      const p1 = this.grid.gridToScreen(col, 0);
      const p2 = this.grid.gridToScreen(col + 1, 0);

      const win = new Graphics()
        .poly([
          { x: p1.x, y: p1.y - WALL_HEIGHT + 15 },
          { x: p2.x, y: p2.y - WALL_HEIGHT + 15 },
          { x: p2.x, y: p2.y - 15 },
          { x: p1.x, y: p1.y - 15 },
        ])
        .fill(0x0d1520)
        .stroke({ color: 0x4a4a6a, width: 1.5 });
      this.container.addChild(win);

      const reflection = new Graphics()
        .poly([
          { x: p1.x + 2, y: p1.y - WALL_HEIGHT + 20 },
          { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 - WALL_HEIGHT + 20 },
          { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 - 20 },
          { x: p1.x + 2, y: p1.y - 20 },
        ])
        .fill({ color: 0x1a2a40, alpha: 0.3 });
      this.container.addChild(reflection);
    }
  }
}
