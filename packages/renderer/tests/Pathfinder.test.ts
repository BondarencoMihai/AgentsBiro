import { describe, it, expect } from "vitest";
import { Pathfinder } from "../src/agents/Pathfinder.js";
import { IsoGrid } from "../src/IsoGrid.js";

describe("Pathfinder", () => {
  it("finds direct path on open grid", () => {
    const grid = new IsoGrid(64, 32);
    const finder = new Pathfinder(grid);
    const path = finder.findPath({ col: 0, row: 0 }, { col: 3, row: 3 });
    expect(path).not.toBeNull();
    expect(path!.length).toBeGreaterThan(0);
    expect(path![path!.length - 1]).toEqual({ col: 3, row: 3 });
  });

  it("returns path starting from start position", () => {
    const grid = new IsoGrid(64, 32);
    const finder = new Pathfinder(grid);
    const path = finder.findPath({ col: 1, row: 1 }, { col: 4, row: 4 });
    expect(path![0]).toEqual({ col: 1, row: 1 });
  });

  it("navigates around obstacles", () => {
    const grid = new IsoGrid(64, 32);
    grid.setBlocked(2, 0, true);
    grid.setBlocked(2, 1, true);
    grid.setBlocked(2, 2, true);

    const finder = new Pathfinder(grid);
    const path = finder.findPath({ col: 0, row: 1 }, { col: 4, row: 1 });
    expect(path).not.toBeNull();
    for (const p of path!) {
      expect(grid.isWalkable(p.col, p.row)).toBe(true);
    }
    expect(path![path!.length - 1]).toEqual({ col: 4, row: 1 });
  });

  it("returns null when no path exists", () => {
    const grid = new IsoGrid(64, 32, 5, 5);
    for (let c = 0; c < 5; c++) {
      grid.setBlocked(c, 2, true);
    }
    const finder = new Pathfinder(grid);
    const path = finder.findPath({ col: 0, row: 0 }, { col: 0, row: 4 });
    expect(path).toBeNull();
  });

  it("returns single-element path when start equals goal", () => {
    const grid = new IsoGrid(64, 32);
    const finder = new Pathfinder(grid);
    const path = finder.findPath({ col: 3, row: 3 }, { col: 3, row: 3 });
    expect(path).toEqual([{ col: 3, row: 3 }]);
  });
});
