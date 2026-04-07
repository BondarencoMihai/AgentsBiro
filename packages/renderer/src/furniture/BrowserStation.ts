// packages/renderer/src/furniture/BrowserStation.ts

import { Container, Graphics } from "pixi.js";

export class BrowserStation extends Container {
  constructor() {
    super();
    this.draw();
  }

  private draw(): void {
    // Desk surface – slightly wider than Desk
    const surface = new Graphics()
      .poly([
        { x: 0, y: -20 },
        { x: 48, y: 4 },
        { x: 0, y: 28 },
        { x: -48, y: 4 },
      ])
      .fill(0xb89060)
      .stroke({ color: 0x907040, width: 1 });
    this.addChild(surface);

    // Desk front-left face
    const faceLeft = new Graphics()
      .poly([
        { x: -48, y: 4 },
        { x: 0, y: 28 },
        { x: 0, y: 40 },
        { x: -48, y: 16 },
      ])
      .fill(0x785020)
      .stroke({ color: 0x502c08, width: 0.5 });
    this.addChild(faceLeft);

    // Desk front-right face
    const faceRight = new Graphics()
      .poly([
        { x: 0, y: 28 },
        { x: 48, y: 4 },
        { x: 48, y: 16 },
        { x: 0, y: 40 },
      ])
      .fill(0x906030)
      .stroke({ color: 0x502c08, width: 0.5 });
    this.addChild(faceRight);

    // Monitor stand
    const stand = new Graphics()
      .rect(-3, -44, 6, 26)
      .fill(0x444455);
    this.addChild(stand);

    // Monitor base
    const monBase = new Graphics()
      .rect(-14, -20, 28, 5)
      .fill(0x333344);
    this.addChild(monBase);

    // Monitor body – larger curved-ish monitor (wide rectangle)
    const monitor = new Graphics()
      .poly([
        { x: -30, y: -72 },
        { x: 30, y: -72 },
        { x: 32, y: -20 },
        { x: -32, y: -20 },
      ])
      .fill(0x1a1a2a)
      .stroke({ color: 0x4455aa, width: 1.5 });
    this.addChild(monitor);

    // Browser screen background
    const screen = new Graphics()
      .poly([
        { x: -28, y: -70 },
        { x: 28, y: -70 },
        { x: 30, y: -23 },
        { x: -30, y: -23 },
      ])
      .fill(0x0d1117);
    this.addChild(screen);

    // Browser chrome bar (top of screen)
    const chromBar = new Graphics()
      .rect(-28, -70, 56, 10)
      .fill(0x21262d);
    this.addChild(chromBar);

    // Three browser window control dots (red, yellow, green)
    const dotColors = [0xff5f57, 0xfebc2e, 0x28c840];
    for (let i = 0; i < 3; i++) {
      const dot = new Graphics()
        .circle(-22 + i * 7, -65, 2.5)
        .fill(dotColors[i]);
      this.addChild(dot);
    }

    // URL bar
    const urlBar = new Graphics()
      .rect(-18, -66, 36, 6)
      .fill(0x0d1117)
      .stroke({ color: 0x30363d, width: 0.5 });
    this.addChild(urlBar);

    // URL text lines (grey rectangles)
    const urlText = new Graphics()
      .rect(-15, -64, 20, 2)
      .fill(0x58a6ff);
    this.addChild(urlText);

    // Page content lines
    const contentColors = [0x58a6ff, 0xa6e3a1, 0xf9e2af, 0xcba6f7, 0x94e2d5];
    for (let i = 0; i < 5; i++) {
      const lineW = 20 + (i * 6) % 18;
      const line = new Graphics()
        .rect(-26, -55 + i * 6, lineW, 2)
        .fill(contentColors[i]);
      this.addChild(line);
    }

    // Keyboard
    const keyboard = new Graphics()
      .poly([
        { x: -20, y: 12 },
        { x: 20, y: -4 },
        { x: 20, y: 4 },
        { x: -20, y: 20 },
      ])
      .fill(0x2a2a3a)
      .stroke({ color: 0x404055, width: 0.5 });
    this.addChild(keyboard);

    // Mouse
    const mouse = new Graphics()
      .circle(28, 8, 4)
      .fill(0x2a2a3a)
      .stroke({ color: 0x404055, width: 0.5 });
    this.addChild(mouse);
  }
}
