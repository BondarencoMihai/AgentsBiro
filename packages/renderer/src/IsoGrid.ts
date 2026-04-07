import { GRID_COLS, GRID_ROWS } from "@agentsbiro/shared";
import type { GridPos, ScreenPos } from "@agentsbiro/shared";

export class IsoGrid {
  private blocked: Set<string> = new Set();

  constructor(
    public readonly tileWidth: number = 64,
    public readonly tileHeight: number = 32,
    public readonly cols: number = GRID_COLS,
    public readonly rows: number = GRID_ROWS,
  ) {}

  gridToScreen(col: number, row: number): ScreenPos {
    return {
      x: (col - row) * (this.tileWidth / 2),
      y: (col + row) * (this.tileHeight / 2),
    };
  }

  screenToGrid(x: number, y: number): GridPos {
    const col = Math.round(
      (x / (this.tileWidth / 2) + y / (this.tileHeight / 2)) / 2,
    );
    const row = Math.round(
      (y / (this.tileHeight / 2) - x / (this.tileWidth / 2)) / 2,
    );
    return { col, row };
  }

  isWalkable(col: number, row: number): boolean {
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) {
      return false;
    }
    return !this.blocked.has(`${col},${row}`);
  }

  setBlocked(col: number, row: number, blocked: boolean): void {
    const key = `${col},${row}`;
    if (blocked) {
      this.blocked.add(key);
    } else {
      this.blocked.delete(key);
    }
  }

  getNeighbors(col: number, row: number): GridPos[] {
    const dirs = [
      { col: col - 1, row },
      { col: col + 1, row },
      { col, row: row - 1 },
      { col, row: row + 1 },
      { col: col - 1, row: row - 1 },
      { col: col + 1, row: row - 1 },
      { col: col - 1, row: row + 1 },
      { col: col + 1, row: row + 1 },
    ];
    return dirs.filter((p) => this.isWalkable(p.col, p.row));
  }
}
