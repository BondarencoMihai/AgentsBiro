// packages/renderer/src/furniture/VendingMachine.ts

import { Container, Graphics } from "pixi.js";

export class VendingMachine extends Container {
  constructor() {
    super();
    this.draw();
  }

  private draw(): void {
    // Machine top surface
    const top = new Graphics()
      .poly([
        { x: 0, y: -26 },
        { x: 13, y: -19 },
        { x: 0, y: -12 },
        { x: -13, y: -19 },
      ])
      .fill(0x3a3a5a)
      .stroke({ color: 0x222233, width: 1 });
    this.addChild(top);

    // Machine left face (tall)
    const faceLeft = new Graphics()
      .poly([
        { x: -13, y: -19 },
        { x: 0, y: -12 },
        { x: 0, y: 32 },
        { x: -13, y: 25 },
      ])
      .fill(0x2a2a44)
      .stroke({ color: 0x151524, width: 0.5 });
    this.addChild(faceLeft);

    // Machine right face / front panel (tall)
    const faceRight = new Graphics()
      .poly([
        { x: 0, y: -12 },
        { x: 13, y: -19 },
        { x: 13, y: 25 },
        { x: 0, y: 32 },
      ])
      .fill(0x33334e)
      .stroke({ color: 0x151524, width: 0.5 });
    this.addChild(faceRight);

    // Front panel (darker, product area on right face)
    const frontPanel = new Graphics()
      .poly([
        { x: 1, y: -10 },
        { x: 12, y: -17 },
        { x: 12, y: 14 },
        { x: 1, y: 21 },
      ])
      .fill(0x1a1a30)
      .stroke({ color: 0x2233aa, width: 0.5 });
    this.addChild(frontPanel);

    // Product circles (colored dots representing items in machine)
    const productColors = [
      0xff5555, 0x55ff55, 0x5599ff,
      0xffff55, 0xff55ff, 0x55ffff,
    ];
    const productPositions = [
      { x: 4, y: -7 }, { x: 9, y: -10 },
      { x: 4, y: 0 },  { x: 9, y: -3 },
      { x: 4, y: 7 },  { x: 9, y: 4 },
    ];
    for (let i = 0; i < 6; i++) {
      const pp = productPositions[i];
      const product = new Graphics()
        .circle(pp.x, pp.y, 2.5)
        .fill(productColors[i])
        .stroke({ color: 0x000011, width: 0.3 });
      this.addChild(product);
    }

    // Display / price screen
    const display = new Graphics()
      .rect(2, 13, 10, 5)
      .fill(0x00aa44)
      .stroke({ color: 0x007722, width: 0.5 });
    this.addChild(display);

    // Display text lines (simulated)
    const dispLine = new Graphics()
      .rect(3, 14, 6, 1.5)
      .fill(0x00ff66);
    this.addChild(dispLine);

    // Dispenser slot at bottom of front
    const dispSlot = new Graphics()
      .rect(2, 20, 10, 3)
      .fill(0x0a0a18)
      .stroke({ color: 0x333355, width: 0.5 });
    this.addChild(dispSlot);

    // Coin slot on left face
    const coinSlot = new Graphics()
      .rect(-11, -5, 5, 2)
      .fill(0x111122);
    this.addChild(coinSlot);

    // Machine brand stripe (top band of right face)
    const brandStripe = new Graphics()
      .poly([
        { x: 1, y: -10 },
        { x: 12, y: -17 },
        { x: 12, y: -12 },
        { x: 1, y: -5 },
      ])
      .fill(0x2244aa);
    this.addChild(brandStripe);
  }
}
