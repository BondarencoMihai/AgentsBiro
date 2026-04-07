// packages/renderer/src/furniture/CoffeeMachine.ts

import { Container, Graphics } from "pixi.js";

export class CoffeeMachine extends Container {
  constructor() {
    super();
    this.draw();
  }

  private draw(): void {
    // Machine top surface
    const top = new Graphics()
      .poly([
        { x: 0, y: -18 },
        { x: 16, y: -10 },
        { x: 0, y: -2 },
        { x: -16, y: -10 },
      ])
      .fill(0x333344)
      .stroke({ color: 0x222233, width: 1 });
    this.addChild(top);

    // Machine left face
    const faceLeft = new Graphics()
      .poly([
        { x: -16, y: -10 },
        { x: 0, y: -2 },
        { x: 0, y: 22 },
        { x: -16, y: 14 },
      ])
      .fill(0x252536)
      .stroke({ color: 0x151524, width: 0.5 });
    this.addChild(faceLeft);

    // Machine right face
    const faceRight = new Graphics()
      .poly([
        { x: 0, y: -2 },
        { x: 16, y: -10 },
        { x: 16, y: 14 },
        { x: 0, y: 22 },
      ])
      .fill(0x2e2e40)
      .stroke({ color: 0x151524, width: 0.5 });
    this.addChild(faceRight);

    // Dispenser slot (dark rectangle on front-right face)
    const slot = new Graphics()
      .rect(4, 4, 10, 5)
      .fill(0x111120);
    this.addChild(slot);

    // Green LED indicator
    const led = new Graphics()
      .circle(8, -5, 2.5)
      .fill(0x00ff88);
    this.addChild(led);

    // LED glow
    const ledGlow = new Graphics()
      .circle(8, -5, 4)
      .fill({ color: 0x00ff88, alpha: 0.25 });
    this.addChild(ledGlow);

    // Coffee brand label on front face
    const label = new Graphics()
      .rect(1, 0, 12, 7)
      .fill(0xcc4422)
      .stroke({ color: 0xaa2200, width: 0.3 });
    this.addChild(label);

    // Small round snack table nearby (offset right)
    const tableTop = new Graphics()
      .circle(34, 8, 10)
      .fill(0xc49a4a)
      .stroke({ color: 0xa07828, width: 0.5 });
    this.addChild(tableTop);

    // Table leg
    const tableLeg = new Graphics()
      .rect(32, 8, 4, 12)
      .fill(0x8a6820);
    this.addChild(tableLeg);

    // Snack items on table (small circles)
    const snackColors = [0xeedd88, 0xff8855, 0x88ddaa];
    for (let i = 0; i < 3; i++) {
      const snack = new Graphics()
        .circle(28 + i * 5, 5, 2.5)
        .fill(snackColors[i]);
      this.addChild(snack);
    }

    // Coffee cup on dispenser
    const cup = new Graphics()
      .poly([
        { x: 3, y: 8 },
        { x: 9, y: 8 },
        { x: 8, y: 14 },
        { x: 4, y: 14 },
      ])
      .fill(0xffffff)
      .stroke({ color: 0xcccccc, width: 0.5 });
    this.addChild(cup);
  }
}
