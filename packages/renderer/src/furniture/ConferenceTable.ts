// packages/renderer/src/furniture/ConferenceTable.ts

import { Container, Graphics } from "pixi.js";

export class ConferenceTable extends Container {
  constructor() {
    super();
    this.draw();
  }

  private draw(): void {
    // Large table surface – isometric diamond
    const surface = new Graphics()
      .poly([
        { x: 0, y: -26 },
        { x: 60, y: -1 },
        { x: 0, y: 24 },
        { x: -60, y: -1 },
      ])
      .fill(0xb8844a)
      .stroke({ color: 0x8a5c28, width: 1 });
    this.addChild(surface);

    // Table front-left face
    const faceLeft = new Graphics()
      .poly([
        { x: -60, y: -1 },
        { x: 0, y: 24 },
        { x: 0, y: 36 },
        { x: -60, y: 11 },
      ])
      .fill(0x7a4c20)
      .stroke({ color: 0x5a3208, width: 0.5 });
    this.addChild(faceLeft);

    // Table front-right face
    const faceRight = new Graphics()
      .poly([
        { x: 0, y: 24 },
        { x: 60, y: -1 },
        { x: 60, y: 11 },
        { x: 0, y: 36 },
      ])
      .fill(0x8a5c28)
      .stroke({ color: 0x5a3208, width: 0.5 });
    this.addChild(faceRight);

    // Scattered papers on table surface
    const paperPositions = [
      { x: -20, y: -12 },
      { x: 10, y: -8 },
      { x: -5, y: 4 },
      { x: 25, y: -15 },
      { x: -30, y: 5 },
    ];
    for (const pp of paperPositions) {
      const paper = new Graphics()
        .poly([
          { x: pp.x - 8, y: pp.y - 3 },
          { x: pp.x + 8, y: pp.y - 3 },
          { x: pp.x + 8, y: pp.y + 5 },
          { x: pp.x - 8, y: pp.y + 5 },
        ])
        .fill({ color: 0xeeeedd, alpha: 0.85 })
        .stroke({ color: 0xccccbb, width: 0.5 });
      this.addChild(paper);
    }

    // Pen on the table
    const pen = new Graphics()
      .moveTo(-15, 8)
      .lineTo(5, -2)
      .stroke({ color: 0x2255cc, width: 2 });
    this.addChild(pen);

    // Six chairs around the table (ellipse seats)
    const chairPositions = [
      { x: -62, y: 2, c: 0x2255aa },   // far-left
      { x: -30, y: -24, c: 0x2255aa }, // back-left
      { x: 30, y: -28, c: 0x2255aa },  // back-right
      { x: 62, y: -4, c: 0x2255aa },   // far-right
      { x: 24, y: 40, c: 0x2255aa },   // front-right
      { x: -24, y: 40, c: 0x2255aa },  // front-left
    ];
    for (const cp of chairPositions) {
      const chair = new Graphics()
        .circle(cp.x, cp.y, 10)
        .fill(cp.c)
        .stroke({ color: 0x113366, width: 0.5 });
      this.addChild(chair);
    }
  }
}
