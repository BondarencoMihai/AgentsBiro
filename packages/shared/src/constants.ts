import { Zone } from "./types.js";

export const AGENT_COLORS = [
  "#e94560",
  "#58a6ff",
  "#a6e3a1",
  "#f9e2af",
  "#cba6f7",
  "#fab387",
  "#94e2d5",
  "#f38ba8",
] as const;

export const ZONE_POSITIONS: Record<Zone, { col: number; row: number }> = {
  [Zone.WorkArea]: { col: 3, row: 3 },
  [Zone.Library]: { col: 1, row: 2 },
  [Zone.Whiteboard]: { col: 5, row: 1 },
  [Zone.BreakArea]: { col: 2, row: 7 },
  [Zone.ConferenceRoom]: { col: 7, row: 3 },
  [Zone.BrowserStation]: { col: 8, row: 6 },
  [Zone.FilingCabinet]: { col: 9, row: 4 },
  [Zone.Entrance]: { col: 5, row: 9 },
  [Zone.Corridor]: { col: 5, row: 5 },
};

export const DEFAULT_PORT = 3100;
export const DEFAULT_TOKEN_LIMIT = 200_000;

export const TILE_WIDTH = 64;
export const TILE_HEIGHT = 32;

export const GRID_COLS = 12;
export const GRID_ROWS = 10;
