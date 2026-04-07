// packages/renderer/src/tiles/Zones.ts

import { Container, Graphics } from "pixi.js";
import { IsoGrid } from "../IsoGrid.js";
import { Zone } from "@agentsbiro/shared";

interface ZoneDef {
  zone: Zone;
  startCol: number; startRow: number;
  endCol: number; endRow: number;
  color: number; alpha: number;
}

const ZONE_DEFS: ZoneDef[] = [
  { zone: Zone.WorkArea, startCol: 2, startRow: 2, endCol: 5, endRow: 5, color: 0x1a2535, alpha: 0.3 },
  { zone: Zone.Library, startCol: 0, startRow: 1, endCol: 2, endRow: 4, color: 0x2a1a1a, alpha: 0.2 },
  { zone: Zone.Whiteboard, startCol: 5, startRow: 0, endCol: 7, endRow: 2, color: 0x1a2a1a, alpha: 0.2 },
  { zone: Zone.BreakArea, startCol: 0, startRow: 6, endCol: 3, endRow: 9, color: 0x2a2218, alpha: 0.25 },
  { zone: Zone.ConferenceRoom, startCol: 7, startRow: 1, endCol: 10, endRow: 4, color: 0x251a1a, alpha: 0.2 },
  { zone: Zone.BrowserStation, startCol: 7, startRow: 5, endCol: 10, endRow: 7, color: 0x1a1a2a, alpha: 0.2 },
  { zone: Zone.FilingCabinet, startCol: 10, startRow: 3, endCol: 12, endRow: 5, color: 0x1a1a1a, alpha: 0.2 },
  { zone: Zone.Entrance, startCol: 4, startRow: 8, endCol: 7, endRow: 10, color: 0x1a1a1a, alpha: 0.15 },
];

export class Zones {
  public container: Container;

  constructor(private grid: IsoGrid) {
    this.container = new Container();
    this.draw();
  }

  private draw(): void {
    for (const def of ZONE_DEFS) {
      const tl = this.grid.gridToScreen(def.startCol, def.startRow);
      const tr = this.grid.gridToScreen(def.endCol, def.startRow);
      const br = this.grid.gridToScreen(def.endCol, def.endRow);
      const bl = this.grid.gridToScreen(def.startCol, def.endRow);

      const g = new Graphics()
        .poly([
          { x: tl.x, y: tl.y },
          { x: tr.x, y: tr.y },
          { x: br.x, y: br.y },
          { x: bl.x, y: bl.y },
        ])
        .fill({ color: def.color, alpha: def.alpha });

      this.container.addChild(g);
    }
  }
}
