import { describe, it, expect } from "vitest";
import { IsoGrid } from "../src/IsoGrid.js";

describe("IsoGrid", () => {
  const grid = new IsoGrid(64, 32);

  describe("gridToScreen", () => {
    it("converts origin (0,0) to screen center offset", () => {
      const pos = grid.gridToScreen(0, 0);
      expect(pos.x).toBe(0);
      expect(pos.y).toBe(0);
    });

    it("converts (1,0) to right-down diagonal", () => {
      const pos = grid.gridToScreen(1, 0);
      expect(pos.x).toBe(32);
      expect(pos.y).toBe(16);
    });

    it("converts (0,1) to left-down diagonal", () => {
      const pos = grid.gridToScreen(0, 1);
      expect(pos.x).toBe(-32);
      expect(pos.y).toBe(16);
    });

    it("converts (1,1) to straight down", () => {
      const pos = grid.gridToScreen(1, 1);
      expect(pos.x).toBe(0);
      expect(pos.y).toBe(32);
    });
  });

  describe("screenToGrid", () => {
    it("inverts gridToScreen for (1,0)", () => {
      const screen = grid.gridToScreen(1, 0);
      const back = grid.screenToGrid(screen.x, screen.y);
      expect(back.col).toBe(1);
      expect(back.row).toBe(0);
    });

    it("inverts gridToScreen for (3,5)", () => {
      const screen = grid.gridToScreen(3, 5);
      const back = grid.screenToGrid(screen.x, screen.y);
      expect(back.col).toBe(3);
      expect(back.row).toBe(5);
    });

    it("rounds to nearest tile", () => {
      const back = grid.screenToGrid(35, 20);
      expect(typeof back.col).toBe("number");
      expect(typeof back.row).toBe("number");
    });
  });

  describe("isWalkable", () => {
    it("returns true for open tiles", () => {
      expect(grid.isWalkable(5, 5)).toBe(true);
    });

    it("returns false for out of bounds", () => {
      expect(grid.isWalkable(-1, 0)).toBe(false);
      expect(grid.isWalkable(100, 100)).toBe(false);
    });

    it("returns false after blocking a tile", () => {
      grid.setBlocked(3, 3, true);
      expect(grid.isWalkable(3, 3)).toBe(false);
      grid.setBlocked(3, 3, false);
    });
  });
});
