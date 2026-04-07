// packages/renderer/src/furniture/Door.ts

import { Container, Graphics } from "pixi.js";

export class Door extends Container {
  constructor() {
    super();
    this.draw();
  }

  private draw(): void {
    // Welcome mat on the floor (thin diamond)
    const mat = new Graphics()
      .poly([
        { x: 0, y: -8 },
        { x: 24, y: 4 },
        { x: 0, y: 16 },
        { x: -24, y: 4 },
      ])
      .fill(0x8b4513)
      .stroke({ color: 0x5c2c0a, width: 0.5 });
    this.addChild(mat);

    // Mat detail stripes
    const stripe1 = new Graphics()
      .moveTo(-16, 4)
      .lineTo(16, 4)
      .stroke({ color: 0xb06030, width: 1.5 });
    this.addChild(stripe1);

    // Door frame – dark brown parallelogram
    const frame = new Graphics()
      .poly([
        { x: -20, y: -60 },
        { x: 20, y: -60 },
        { x: 20, y: 0 },
        { x: -20, y: 0 },
      ])
      .fill(0x4a2e10)
      .stroke({ color: 0x2a1208, width: 1.5 });
    this.addChild(frame);

    // Door panel – lighter brown
    const panel = new Graphics()
      .poly([
        { x: -17, y: -57 },
        { x: 17, y: -57 },
        { x: 17, y: -3 },
        { x: -17, y: -3 },
      ])
      .fill(0x7a4a20)
      .stroke({ color: 0x4a2e10, width: 0.5 });
    this.addChild(panel);

    // Door panel upper section (raised panel effect)
    const panelUpper = new Graphics()
      .rect(-13, -54, 26, 20)
      .fill(0x8a5a2a)
      .stroke({ color: 0x5a3210, width: 0.5 });
    this.addChild(panelUpper);

    // Door panel lower section
    const panelLower = new Graphics()
      .rect(-13, -30, 26, 24)
      .fill(0x8a5a2a)
      .stroke({ color: 0x5a3210, width: 0.5 });
    this.addChild(panelLower);

    // Door handle – small circle on right side
    const handle = new Graphics()
      .circle(11, -28, 3)
      .fill(0xcc9944)
      .stroke({ color: 0x997722, width: 0.5 });
    this.addChild(handle);

    // Handle shaft
    const handleShaft = new Graphics()
      .rect(10, -26, 6, 2)
      .fill(0xcc9944);
    this.addChild(handleShaft);

    // Door top arch (slight detail)
    const topBar = new Graphics()
      .rect(-20, -64, 40, 6)
      .fill(0x3a2008)
      .stroke({ color: 0x2a1208, width: 0.5 });
    this.addChild(topBar);

    // Small window pane in upper panel
    const windowPane = new Graphics()
      .rect(-6, -52, 12, 8)
      .fill(0x0d1520)
      .stroke({ color: 0x4a4a6a, width: 0.5 });
    this.addChild(windowPane);

    // Glass reflection
    const glassReflect = new Graphics()
      .rect(-5, -51, 4, 6)
      .fill({ color: 0x4488cc, alpha: 0.3 });
    this.addChild(glassReflect);
  }
}
