// packages/renderer/src/furniture/Whiteboard.ts

import { Container, Graphics } from "pixi.js";

export class Whiteboard extends Container {
  constructor() {
    super();
    this.draw();
  }

  private draw(): void {
    // Whiteboard frame – parallelogram matching wall angle
    const frame = new Graphics()
      .poly([
        { x: -36, y: -48 },
        { x: 36, y: -48 },
        { x: 36, y: -6 },
        { x: -36, y: -6 },
      ])
      .fill(0xdddddd)
      .stroke({ color: 0x888888, width: 2 });
    this.addChild(frame);

    // White board surface (inner)
    const boardSurface = new Graphics()
      .poly([
        { x: -33, y: -45 },
        { x: 33, y: -45 },
        { x: 33, y: -9 },
        { x: -33, y: -9 },
      ])
      .fill(0xf8f8f8);
    this.addChild(boardSurface);

    // Colored scribble lines / writing
    const scribbles = [
      { x1: -28, y1: -40, x2: 10, y2: -40, color: 0x2255cc },
      { x1: -28, y1: -34, x2: 20, y2: -34, color: 0x2255cc },
      { x1: -28, y1: -28, x2: -5, y2: -28, color: 0x2255cc },
      { x1: 5, y1: -28, x2: 22, y2: -28, color: 0xe94560 },
      { x1: -20, y1: -20, x2: 8, y2: -20, color: 0x2255cc },
      { x1: -28, y1: -14, x2: 15, y2: -14, color: 0x33aa55 },
    ];

    for (const s of scribbles) {
      const line = new Graphics()
        .moveTo(s.x1, s.y1)
        .lineTo(s.x2, s.y2)
        .stroke({ color: s.color, width: 1.5 });
      this.addChild(line);
    }

    // A circle/diagram element on board
    const diagram = new Graphics()
      .circle(20, -30, 8)
      .stroke({ color: 0xe94560, width: 1.5 });
    this.addChild(diagram);

    // Arrow line
    const arrow = new Graphics()
      .moveTo(8, -30)
      .lineTo(11, -30)
      .stroke({ color: 0xe94560, width: 1.5 });
    this.addChild(arrow);

    // Marker tray (thin rectangle below the board)
    const tray = new Graphics()
      .rect(-34, -6, 68, 5)
      .fill(0x999999)
      .stroke({ color: 0x777777, width: 0.5 });
    this.addChild(tray);

    // Markers in tray
    const markerColors = [0xe94560, 0x2255cc, 0x33aa55, 0xf9e2af];
    for (let i = 0; i < 4; i++) {
      const marker = new Graphics()
        .rect(-28 + i * 14, -5, 8, 3)
        .fill(markerColors[i]);
      this.addChild(marker);
    }

    // Wall mount bracket (thin at bottom of board area)
    const mount = new Graphics()
      .rect(-4, -3, 8, 6)
      .fill(0x777788)
      .stroke({ color: 0x555566, width: 0.5 });
    this.addChild(mount);
  }
}
