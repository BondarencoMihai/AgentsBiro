import { Container, Graphics } from "pixi.js";

interface SteamParticle {
  graphic: Graphics;
  vy: number;
  life: number;
  maxLife: number;
}

export class Steam extends Container {
  private particles: SteamParticle[] = [];
  private elapsed = 0;
  private spawnTimer = 0;

  constructor(private maxParticles = 5) {
    super();
  }

  update(dt: number): void {
    this.elapsed += dt;
    this.spawnTimer += dt;

    if (this.spawnTimer > 0.4 && this.particles.length < this.maxParticles) {
      this.spawnTimer = 0;
      this.spawnParticle();
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.graphic.y -= p.vy * dt * 20;
      p.graphic.x += Math.sin(p.life * 3) * 0.3;
      p.graphic.alpha = 1 - p.life / p.maxLife;
      p.graphic.scale.set(0.5 + (p.life / p.maxLife) * 0.5);

      if (p.life >= p.maxLife) {
        this.removeChild(p.graphic);
        p.graphic.destroy();
        this.particles.splice(i, 1);
      }
    }
  }

  private spawnParticle(): void {
    const g = new Graphics().circle(0, 0, 2 + Math.random() * 2).fill({ color: 0x888888, alpha: 0.4 });
    g.x = (Math.random() - 0.5) * 6;
    g.y = 0;
    this.addChild(g);
    this.particles.push({
      graphic: g,
      vy: 0.5 + Math.random() * 0.5,
      life: 0,
      maxLife: 1.5 + Math.random(),
    });
  }
}
