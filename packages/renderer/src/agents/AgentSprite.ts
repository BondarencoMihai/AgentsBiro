import { Container, Graphics, Text } from "pixi.js";
import type { AnimationName } from "./AgentAnimator.js";

export interface AgentSpriteParts {
  head: Graphics;
  body: Graphics;
  leftArm: Graphics;
  rightArm: Graphics;
  leftLeg: Graphics;
  rightLeg: Graphics;
  leftEye: Graphics;
  rightEye: Graphics;
  leftPupil: Graphics;
  rightPupil: Graphics;
  antenna: Graphics;
  antennaLight: Graphics;
  shadow: Graphics;
}

export class AgentSprite extends Container {
  public parts: AgentSpriteParts;
  public agentColor: number;
  private nameLabel: Text;
  private currentAnimation: AnimationName = "idle";
  private elapsed = 0;

  constructor(name: string, color: string) {
    super();
    this.agentColor = parseInt(color.replace("#", ""), 16);
    this.parts = this.buildRobot();
    this.nameLabel = new Text({ text: name, style: { fontSize: 10, fill: color, fontFamily: "Arial" } });
    this.nameLabel.anchor.set(0.5, 1);
    this.nameLabel.y = -45;
    this.addChild(this.nameLabel);
  }

  private buildRobot(): AgentSpriteParts {
    const shadow = new Graphics().ellipse(0, 28, 12, 5).fill({ color: 0x000000, alpha: 0.25 });
    this.addChild(shadow);

    const body = new Graphics().roundRect(-8, 2, 16, 20, 5).fill(this.agentColor);
    this.addChild(body);

    const head = new Graphics().circle(0, -4, 9).fill(this.agentColor);
    this.addChild(head);

    const leftEye = new Graphics().circle(-4, -5, 3).fill(0xffffff);
    this.addChild(leftEye);
    const rightEye = new Graphics().circle(4, -5, 3).fill(0xffffff);
    this.addChild(rightEye);

    const leftPupil = new Graphics().circle(-3.5, -5.5, 1.5).fill(0x1a1a2e);
    this.addChild(leftPupil);
    const rightPupil = new Graphics().circle(4.5, -5.5, 1.5).fill(0x1a1a2e);
    this.addChild(rightPupil);

    const antenna = new Graphics().moveTo(0, -13).lineTo(0, -20).stroke({ color: 0xcdd6f4, width: 1.5 });
    this.addChild(antenna);
    const antennaLight = new Graphics().circle(0, -21, 2.5).fill(this.agentColor);
    this.addChild(antennaLight);

    const leftArm = new Graphics().moveTo(-8, 8).lineTo(-14, 18).stroke({ color: this.agentColor, width: 3 });
    this.addChild(leftArm);
    const rightArm = new Graphics().moveTo(8, 8).lineTo(14, 18).stroke({ color: this.agentColor, width: 3 });
    this.addChild(rightArm);

    const leftLeg = new Graphics().moveTo(-4, 22).lineTo(-6, 28).stroke({ color: this.agentColor, width: 3 });
    this.addChild(leftLeg);
    const rightLeg = new Graphics().moveTo(4, 22).lineTo(6, 28).stroke({ color: this.agentColor, width: 3 });
    this.addChild(rightLeg);

    return { head, body, leftArm, rightArm, leftLeg, rightLeg, leftEye, rightEye, leftPupil, rightPupil, antenna, antennaLight, shadow };
  }

  playAnimation(name: AnimationName): void {
    if (name !== this.currentAnimation) {
      this.currentAnimation = name;
      this.elapsed = 0;
    }
  }

  update(dt: number): void {
    this.elapsed += dt;
    const t = this.elapsed;

    switch (this.currentAnimation) {
      case "typing":
        // Arms bounce up/down alternating
        this.parts.leftArm.y = Math.sin(t * 8) * 2;
        this.parts.rightArm.y = Math.sin(t * 8 + Math.PI) * 2;
        this.parts.body.y = Math.sin(t * 4) * 0.5;
        break;
      case "walking":
        // Legs and arms swing, body bounces
        this.parts.leftLeg.rotation = Math.sin(t * 6) * 0.3;
        this.parts.rightLeg.rotation = Math.sin(t * 6 + Math.PI) * 0.3;
        this.parts.leftArm.rotation = Math.sin(t * 6 + Math.PI) * 0.2;
        this.parts.rightArm.rotation = Math.sin(t * 6) * 0.2;
        this.parts.body.y = Math.abs(Math.sin(t * 6)) * -2;
        this.parts.head.y = Math.abs(Math.sin(t * 6)) * -2;
        break;
      case "thinking":
        // Hand on chin, eyes look up
        this.parts.rightArm.rotation = -0.8;
        this.parts.leftPupil.y = -1 + Math.sin(t * 0.5) * 0.5;
        this.parts.rightPupil.y = -1 + Math.sin(t * 0.5) * 0.5;
        this.parts.antennaLight.alpha = 0.3 + Math.sin(t * 2) * 0.7;
        break;
      case "reading":
        // Arms forward as holding book, eyes scan left-right
        this.parts.leftArm.rotation = -0.4;
        this.parts.rightArm.rotation = 0.4;
        this.parts.leftPupil.x = Math.sin(t * 1.5) * 1.5;
        this.parts.rightPupil.x = Math.sin(t * 1.5) * 1.5;
        break;
      case "talking":
        // Arms gesture outward periodically
        this.parts.leftArm.rotation = Math.sin(t * 3) * 0.3;
        this.parts.rightArm.rotation = Math.sin(t * 3 + 1) * 0.3;
        this.parts.body.y = Math.sin(t * 4) * 0.3;
        break;
      case "idle":
      default: {
        // Subtle breathing, occasional blink
        this.parts.body.scale.y = 1 + Math.sin(t * 1.5) * 0.02;
        this.parts.antennaLight.alpha = 0.5 + Math.sin(t * 1) * 0.5;
        // Blink every ~3 seconds
        const blinkPhase = t % 3;
        if (blinkPhase < 0.1) {
          this.parts.leftEye.scale.y = 0.1;
          this.parts.rightEye.scale.y = 0.1;
        } else {
          this.parts.leftEye.scale.y = 1;
          this.parts.rightEye.scale.y = 1;
        }
        break;
      }
    }

    // Antenna always pulses
    this.parts.antennaLight.scale.set(0.8 + Math.sin(t * 3) * 0.2);
  }
}
