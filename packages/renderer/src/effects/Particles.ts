import { Container, Graphics } from "pixi.js";

export class FootstepDust extends Container {
  private particles: { g: Graphics; life: number }[] = [];

  spawn(x: number, y: number): void {
    for (let i = 0; i < 3; i++) {
      const g = new Graphics().circle(0, 0, 1 + Math.random()).fill({ color: 0x585b70, alpha: 0.4 });
      g.x = x + (Math.random() - 0.5) * 8;
      g.y = y + Math.random() * 3;
      this.addChild(g);
      this.particles.push({ g, life: 0 });
    }
  }

  update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.g.alpha = Math.max(0, 0.4 - p.life * 0.8);
      p.g.y -= dt * 5;
      if (p.life > 0.5) {
        this.removeChild(p.g);
        p.g.destroy();
        this.particles.splice(i, 1);
      }
    }
  }
}

export class AntennaSparkle extends Container {
  private sparkle: Graphics;
  private elapsed = 0;

  constructor(color: number) {
    super();
    this.sparkle = new Graphics()
      .star(0, 0, 4, 3, 1.5)
      .fill({ color, alpha: 0.8 });
    this.sparkle.alpha = 0;
    this.addChild(this.sparkle);
  }

  update(dt: number): void {
    this.elapsed += dt;
    // Flash briefly every ~2 seconds
    const phase = this.elapsed % 2;
    this.sparkle.alpha = phase < 0.1 ? 0.8 : 0;
    this.sparkle.rotation += dt * 2;
  }
}
