// packages/renderer/src/furniture/Bookshelf.ts

import { Container, Graphics } from "pixi.js";

const BOOK_COLORS = [0xe94560, 0x58a6ff, 0xa6e3a1, 0xf9e2af, 0xcba6f7, 0xfab387, 0x94e2d5, 0xf38ba8];

export class Bookshelf extends Container {
  constructor() {
    super();
    this.draw();
  }

  private draw(): void {
    // Shelf back panel (parallelogram leaning against wall)
    const backPanel = new Graphics()
      .poly([
        { x: -28, y: -52 },
        { x: 28, y: -52 },
        { x: 28, y: 10 },
        { x: -28, y: 10 },
      ])
      .fill(0x7a5c2e)
      .stroke({ color: 0x5a3c18, width: 1 });
    this.addChild(backPanel);

    // Left side panel
    const leftPanel = new Graphics()
      .poly([
        { x: -28, y: -52 },
        { x: -28, y: 10 },
        { x: -36, y: 16 },
        { x: -36, y: -46 },
      ])
      .fill(0x5a3c18)
      .stroke({ color: 0x3a2208, width: 0.5 });
    this.addChild(leftPanel);

    // Right side panel
    const rightPanel = new Graphics()
      .poly([
        { x: 28, y: -52 },
        { x: 28, y: 10 },
        { x: 36, y: 4 },
        { x: 36, y: -58 },
      ])
      .fill(0x6a4c22)
      .stroke({ color: 0x3a2208, width: 0.5 });
    this.addChild(rightPanel);

    // Three shelves
    const shelfYs = [-34, -14, 6];
    for (const sy of shelfYs) {
      const shelf = new Graphics()
        .rect(-28, sy, 56, 3)
        .fill(0x9a7c40)
        .stroke({ color: 0x5a3c18, width: 0.5 });
      this.addChild(shelf);
    }

    // Books on each shelf
    for (let shelf = 0; shelf < 3; shelf++) {
      const baseY = shelfYs[shelf] - 18;
      let x = -26;
      for (let b = 0; b < 7; b++) {
        const bw = 4 + (b % 3);
        const bh = 14 + (b % 4) * 2;
        const book = new Graphics()
          .rect(x, baseY, bw, bh)
          .fill(BOOK_COLORS[(shelf * 7 + b) % BOOK_COLORS.length])
          .stroke({ color: 0x111111, width: 0.3 });
        this.addChild(book);
        x += bw + 1;
        if (x > 22) break;
      }
    }

    // Reading lamp pole (to the right of bookshelf)
    const lampPole = new Graphics()
      .moveTo(32, 8)
      .lineTo(32, -40)
      .stroke({ color: 0x888899, width: 2 });
    this.addChild(lampPole);

    // Lamp head arm
    const lampArm = new Graphics()
      .moveTo(32, -40)
      .lineTo(20, -46)
      .stroke({ color: 0x888899, width: 2 });
    this.addChild(lampArm);

    // Lamp glow circle
    const lampGlow = new Graphics()
      .circle(18, -48, 7)
      .fill({ color: 0xffee88, alpha: 0.8 });
    this.addChild(lampGlow);

    // Lamp bulb highlight
    const lampBulb = new Graphics()
      .circle(18, -48, 4)
      .fill(0xfffff0);
    this.addChild(lampBulb);
  }
}
