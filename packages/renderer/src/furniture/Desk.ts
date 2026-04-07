// packages/renderer/src/furniture/Desk.ts

import { Container, Graphics } from "pixi.js";

export class Desk extends Container {
  constructor() {
    super();
    this.draw();
  }

  private draw(): void {
    // Desk surface – isometric diamond
    const surface = new Graphics()
      .poly([
        { x: 0, y: -18 },
        { x: 40, y: 2 },
        { x: 0, y: 22 },
        { x: -40, y: 2 },
      ])
      .fill(0xc49a4a)
      .stroke({ color: 0xa07828, width: 1 });
    this.addChild(surface);

    // Desk front-left face
    const faceLeft = new Graphics()
      .poly([
        { x: -40, y: 2 },
        { x: 0, y: 22 },
        { x: 0, y: 34 },
        { x: -40, y: 14 },
      ])
      .fill(0x8a6820)
      .stroke({ color: 0x6a4c10, width: 0.5 });
    this.addChild(faceLeft);

    // Desk front-right face
    const faceRight = new Graphics()
      .poly([
        { x: 0, y: 22 },
        { x: 40, y: 2 },
        { x: 40, y: 14 },
        { x: 0, y: 34 },
      ])
      .fill(0x9e7828)
      .stroke({ color: 0x6a4c10, width: 0.5 });
    this.addChild(faceRight);

    // Monitor stand (thin pillar on desk surface)
    const stand = new Graphics()
      .rect(-2, -38, 4, 20)
      .fill(0x444455);
    this.addChild(stand);

    // Monitor base
    const monBase = new Graphics()
      .rect(-8, -20, 16, 4)
      .fill(0x333344);
    this.addChild(monBase);

    // Monitor body
    const monitor = new Graphics()
      .poly([
        { x: -16, y: -54 },
        { x: 16, y: -54 },
        { x: 16, y: -22 },
        { x: -16, y: -22 },
      ])
      .fill(0x1a1a2a)
      .stroke({ color: 0x333355, width: 1 });
    this.addChild(monitor);

    // Monitor screen
    const screen = new Graphics()
      .poly([
        { x: -13, y: -51 },
        { x: 13, y: -51 },
        { x: 13, y: -25 },
        { x: -13, y: -25 },
      ])
      .fill(0x0a0a18);
    this.addChild(screen);

    // Code lines on screen (colored horizontal stripes)
    const codeColors = [0x58a6ff, 0xa6e3a1, 0xf9e2af, 0xcba6f7, 0x58a6ff, 0xe94560];
    for (let i = 0; i < 6; i++) {
      const lineWidth = 6 + Math.floor(((i * 7) % 5) * 3);
      const codeLine = new Graphics()
        .rect(-12 + (i % 2) * 3, -49 + i * 4, lineWidth, 1.5)
        .fill(codeColors[i]);
      this.addChild(codeLine);
    }

    // Keyboard – small isometric diamond
    const keyboard = new Graphics()
      .poly([
        { x: -4, y: 6 },
        { x: 16, y: -2 },
        { x: 4, y: 8 },
        { x: -16, y: 16 },
      ])
      .fill(0x2a2a3a)
      .stroke({ color: 0x404055, width: 0.5 });
    this.addChild(keyboard);

    // Mouse – small circle/ellipse approximated with a small polygon
    const mouse = new Graphics()
      .circle(22, 10, 4)
      .fill(0x2a2a3a)
      .stroke({ color: 0x404055, width: 0.5 });
    this.addChild(mouse);

    // Chair seat – ellipse behind/below the desk
    const chairSeat = new Graphics()
      .circle(0, 40, 14)
      .fill(0x2255aa)
      .stroke({ color: 0x1133880, width: 0.5 });
    this.addChild(chairSeat);

    // Chair back
    const chairBack = new Graphics()
      .poly([
        { x: -8, y: 28 },
        { x: 8, y: 28 },
        { x: 8, y: 18 },
        { x: -8, y: 18 },
      ])
      .fill(0x1a44880)
      .stroke({ color: 0x113366, width: 0.5 });
    this.addChild(chairBack);
  }
}
