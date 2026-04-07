// packages/renderer/src/furniture/FilingCabinet.ts

import { Container, Graphics } from "pixi.js";

export class FilingCabinet extends Container {
  constructor() {
    super();
    this.draw();
  }

  private draw(): void {
    // Cabinet top surface
    const top = new Graphics()
      .poly([
        { x: 0, y: -22 },
        { x: 14, y: -15 },
        { x: 0, y: -8 },
        { x: -14, y: -15 },
      ])
      .fill(0x667788)
      .stroke({ color: 0x445566, width: 1 });
    this.addChild(top);

    // Cabinet left face (tall)
    const faceLeft = new Graphics()
      .poly([
        { x: -14, y: -15 },
        { x: 0, y: -8 },
        { x: 0, y: 36 },
        { x: -14, y: 29 },
      ])
      .fill(0x4a5a6a)
      .stroke({ color: 0x2a3a4a, width: 0.5 });
    this.addChild(faceLeft);

    // Cabinet right face (tall)
    const faceRight = new Graphics()
      .poly([
        { x: 0, y: -8 },
        { x: 14, y: -15 },
        { x: 14, y: 29 },
        { x: 0, y: 36 },
      ])
      .fill(0x556677)
      .stroke({ color: 0x2a3a4a, width: 0.5 });
    this.addChild(faceRight);

    // Three drawer fronts on the right face with divider lines
    const drawerYs = [-8, 5, 18];
    for (let i = 0; i < 3; i++) {
      const dy = drawerYs[i];
      // Drawer panel on right face
      const drawer = new Graphics()
        .poly([
          { x: 1, y: dy + 1 },
          { x: 13, y: dy - 6 },
          { x: 13, y: dy + 6 },
          { x: 1, y: dy + 13 },
        ])
        .fill(0x3a4a5a)
        .stroke({ color: 0x2a3a4a, width: 0.5 });
      this.addChild(drawer);

      // Handle – small circle on each drawer
      const handle = new Graphics()
        .circle(8, dy + 2, 2)
        .fill(0x99aabb)
        .stroke({ color: 0x445566, width: 0.5 });
      this.addChild(handle);
    }

    // Drawer fronts on left face too
    const drawerYsL = [-8, 5, 18];
    for (let i = 0; i < 3; i++) {
      const dy = drawerYsL[i];
      const drawerL = new Graphics()
        .poly([
          { x: -13, y: dy - 6 },
          { x: -1, y: dy + 1 },
          { x: -1, y: dy + 13 },
          { x: -13, y: dy + 6 },
        ])
        .fill(0x3d4d5d)
        .stroke({ color: 0x2a3a4a, width: 0.5 });
      this.addChild(drawerL);
    }

    // Label strip at top of cabinet
    const label = new Graphics()
      .rect(-4, -20, 8, 3)
      .fill(0xffffff)
      .stroke({ color: 0xcccccc, width: 0.3 });
    this.addChild(label);
  }
}
