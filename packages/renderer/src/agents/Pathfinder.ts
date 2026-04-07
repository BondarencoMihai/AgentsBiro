import type { GridPos } from "@agentsbiro/shared";
import { IsoGrid } from "../IsoGrid.js";

interface Node {
  pos: GridPos;
  g: number;
  h: number;
  f: number;
  parent: Node | null;
}

function heuristic(a: GridPos, b: GridPos): number {
  return Math.max(Math.abs(a.col - b.col), Math.abs(a.row - b.row));
}

function posKey(pos: GridPos): string {
  return `${pos.col},${pos.row}`;
}

export class Pathfinder {
  constructor(private grid: IsoGrid) {}

  findPath(start: GridPos, goal: GridPos): GridPos[] | null {
    if (start.col === goal.col && start.row === goal.row) {
      return [{ ...start }];
    }

    const open: Node[] = [];
    const closed = new Set<string>();

    const startNode: Node = {
      pos: start,
      g: 0,
      h: heuristic(start, goal),
      f: heuristic(start, goal),
      parent: null,
    };
    open.push(startNode);

    while (open.length > 0) {
      let lowestIdx = 0;
      for (let i = 1; i < open.length; i++) {
        if (open[i].f < open[lowestIdx].f) lowestIdx = i;
      }
      const current = open.splice(lowestIdx, 1)[0];
      const currentKey = posKey(current.pos);

      if (current.pos.col === goal.col && current.pos.row === goal.row) {
        return this.reconstructPath(current);
      }

      closed.add(currentKey);

      for (const neighbor of this.grid.getNeighbors(current.pos.col, current.pos.row)) {
        const key = posKey(neighbor);
        if (closed.has(key)) continue;

        const isDiagonal =
          neighbor.col !== current.pos.col && neighbor.row !== current.pos.row;
        const moveCost = isDiagonal ? 1.414 : 1;
        const g = current.g + moveCost;
        const h = heuristic(neighbor, goal);
        const f = g + h;

        const existing = open.find((n) => posKey(n.pos) === key);
        if (existing) {
          if (g < existing.g) {
            existing.g = g;
            existing.f = f;
            existing.parent = current;
          }
        } else {
          open.push({ pos: neighbor, g, h, f, parent: current });
        }
      }
    }

    return null;
  }

  private reconstructPath(node: Node): GridPos[] {
    const path: GridPos[] = [];
    let current: Node | null = node;
    while (current) {
      path.unshift({ col: current.pos.col, row: current.pos.row });
      current = current.parent;
    }
    return path;
  }
}
