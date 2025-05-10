// imports

import Sprite from "./Sprite.js";
import { BUBBLE_RADIUS, GAME_WIDTH, burstingBubble } from "../config.js";

import Audio from "./Audio.js";

export default class Bubble extends Sprite {
  constructor(type, x, y, radius) {
    super(
      type,
      0,
      0,
      32,
      32,
      x - BUBBLE_RADIUS,
      y - BUBBLE_RADIUS,
      BUBBLE_RADIUS * 2,
      BUBBLE_RADIUS * 2,
      2,
      3
    );

    this.x = x;
    this.y = y;

    this.type = type;
    this.radius = radius;
    this.status = "IDLE"; // "IDLE" | "BURSTING"
    this.dx = 0;
    this.dy = 0;
    this.burstingSound = new Audio("/assets/sound/bubble_explosion_sound.wav");
  }

  draw(ctx) {
    super.draw(ctx);
  }

  // Method handler to simualte bubble bursting

  burst() {
    this.status = "BURSTING";
    this.frameX = 0;
    this.frameY = 0;
    this.burstingSound.play();
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, 800);
    });
  }

  update(ctx) {
    this.draw(ctx);

    if (this.x < 0 || this.x > GAME_WIDTH) {
      this.dx = -this.dx;
    }
    this.x += this.dx * 8;
    this.y += this.dy * 8;
    this.ddx = this.x - BUBBLE_RADIUS;
    this.ddy = this.y - BUBBLE_RADIUS;

    if (this.status === "BURSTING") {
      this.image = burstingBubble;
      this.sx = 0;
      this.sy = 0;
      this.sw = 64;
      this.sh = 64;
      this.dw = BUBBLE_RADIUS + BUBBLE_RADIUS * 2;
      this.dh = BUBBLE_RADIUS + BUBBLE_RADIUS * 2;
    }
  }
}
