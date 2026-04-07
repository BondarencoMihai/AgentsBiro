import { Container, Graphics } from "pixi.js";

export class ScreenGlow extends Container {
  private glow: Graphics;
  private elapsed = 0;
  private baseColor: number;

  constructor(color: number = 0x58a6ff, radiusX = 20, radiusY = 12) {
    super();
    this.baseColor = color;
    this.glow = new Graphics().ellipse(0, 0, radiusX, radiusY).fill({ color, alpha: 0.05 });
    this.addChild(this.glow);
  }

  update(dt: number): void {
    this.elapsed += dt;
    this.glow.alpha = 0.03 + Math.sin(this.elapsed * 1.5) * 0.02;
  }
}
