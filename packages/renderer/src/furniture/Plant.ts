// packages/renderer/src/furniture/Plant.ts

import { Container, Graphics } from "pixi.js";

export class Plant extends Container {
  constructor() {
    super();
    this.draw();
  }

  private draw(): void {
    // Pot base – small isometric trapezoid / diamond
    const potBase = new Graphics()
      .poly([
        { x: 0, y: -6 },
        { x: 10, y: -1 },
        { x: 0, y: 4 },
        { x: -10, y: -1 },
      ])
      .fill(0x8b4513)
      .stroke({ color: 0x5c2c0a, width: 0.5 });
    this.addChild(potBase);

    // Pot body (front faces)
    const potFaceL = new Graphics()
      .poly([
        { x: -10, y: -1 },
        { x: 0, y: 4 },
        { x: -2, y: 12 },
        { x: -10, y: 7 },
      ])
      .fill(0x7a3c10)
      .stroke({ color: 0x4a1c00, width: 0.3 });
    this.addChild(potFaceL);

    const potFaceR = new Graphics()
      .poly([
        { x: 0, y: 4 },
        { x: 10, y: -1 },
        { x: 10, y: 7 },
        { x: 2, y: 12 },
      ])
      .fill(0x8e4820)
      .stroke({ color: 0x4a1c00, width: 0.3 });
    this.addChild(potFaceR);

    // Soil top in pot
    const soil = new Graphics()
      .circle(0, 2, 7)
      .fill(0x3a2208);
    this.addChild(soil);

    // Leaves – three ellipses fanning out in different green shades
    const leafDefs = [
      { x: -8, y: -18, rx: 7, ry: 4, angle: -30, color: 0x2d8a2d },
      { x: 0, y: -24, rx: 6, ry: 4, angle: 0, color: 0x3aaa3a },
      { x: 9, y: -16, rx: 7, ry: 4, angle: 30, color: 0x22662e },
    ];

    for (const leaf of leafDefs) {
      // Draw leaf as a small polygon (ellipse-like)
      const leafShape = new Graphics()
        .poly([
          { x: leaf.x, y: leaf.y - leaf.ry },
          { x: leaf.x + leaf.rx, y: leaf.y },
          { x: leaf.x, y: leaf.y + leaf.ry },
          { x: leaf.x - leaf.rx, y: leaf.y },
        ])
        .fill(leaf.color)
        .stroke({ color: 0x114411, width: 0.5 });
      this.addChild(leafShape);
    }

    // Stem / trunk lines
    const stem1 = new Graphics()
      .moveTo(-3, 2)
      .lineTo(-8, -15)
      .stroke({ color: 0x2a4a10, width: 1.5 });
    this.addChild(stem1);

    const stem2 = new Graphics()
      .moveTo(0, 2)
      .lineTo(0, -22)
      .stroke({ color: 0x2a4a10, width: 1.5 });
    this.addChild(stem2);

    const stem3 = new Graphics()
      .moveTo(3, 2)
      .lineTo(9, -14)
      .stroke({ color: 0x2a4a10, width: 1.5 });
    this.addChild(stem3);

    // Extra small leaf clusters
    const smallLeaf1 = new Graphics()
      .circle(-11, -20, 5)
      .fill(0x1a7a1a);
    this.addChild(smallLeaf1);

    const smallLeaf2 = new Graphics()
      .circle(11, -18, 5)
      .fill(0x1a5a2a);
    this.addChild(smallLeaf2);

    const topLeaf = new Graphics()
      .circle(0, -27, 6)
      .fill(0x44cc44);
    this.addChild(topLeaf);
  }
}
