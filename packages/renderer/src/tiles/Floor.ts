// packages/renderer/src/tiles/Floor.ts

import { Container, Graphics } from "pixi.js";
import { IsoGrid } from "../IsoGrid.js";

export class Floor {
  public container: Container;

  constructor(private grid: IsoGrid) {
    this.container = new Container();
    this.draw();
  }

  private draw(): void {
    for (let col = 0; col < this.grid.cols; col++) {
      for (let row = 0; row < this.grid.rows; row++) {
        const pos = this.grid.gridToScreen(col, row);
        const hw = this.grid.tileWidth / 2;
        const hh = this.grid.tileHeight / 2;

        const color = (col + row) % 2 === 0 ? 0x1e1e30 : 0x222238;
        const tile = new Graphics()
          .poly([
            { x: 0, y: -hh },
            { x: hw, y: 0 },
            { x: 0, y: hh },
            { x: -hw, y: 0 },
          ])
          .fill(color)
          .stroke({ color: 0x2a2a42, width: 0.5 });

        tile.x = pos.x;
        tile.y = pos.y;
        this.container.addChild(tile);
      }
    }
  }
}
