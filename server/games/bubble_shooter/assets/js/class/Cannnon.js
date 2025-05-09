import { BUBBLE_RADIUS, BUBBLES, GAME_WIDTH } from "../config.js";

import Bubble from "./Bubble.js";

export default class Cannon {
  constructor(game) {
    this.game = game;
    this.toX = GAME_WIDTH / 2;
    this.toY = game.ctx.canvas.getBoundingClientRect().height / 2;
    this.currBall = null;
    this.nextBall = null;
    this.status = "IDLE"; // "IDLE" | "FIRING"
  }

  // Sets up the cannon

  setup() {
    // Sets up current cannon bubble
    this.currBall = new Bubble(
      BUBBLES[Math.floor(Math.random() * BUBBLES.length)],
      GAME_WIDTH / 2,
      this.game.ctx.canvas.height - BUBBLE_RADIUS,
      BUBBLE_RADIUS
    );

    // Sets up next cannon bubble
    this.nextBall = new Bubble(
      BUBBLES[Math.floor(Math.random() * BUBBLES.length)],
      GAME_WIDTH + (this.game.ctx.canvas.width - GAME_WIDTH) / 2,
      this.game.ctx.canvas.height - 2 * BUBBLE_RADIUS,
      BUBBLE_RADIUS
    );
  }

  //   Method handler to pass the next bubble to the cannon and create a new bubble as the next bubble

  next() {
    this.currBall = this.nextBall;
    this.currBall.x = GAME_WIDTH / 2;
    this.currBall.y = this.game.ctx.canvas.height - BUBBLE_RADIUS;
    this.nextBall = new Bubble(
      BUBBLES[Math.floor(Math.random() * BUBBLES.length)],
      GAME_WIDTH + (this.game.ctx.canvas.width - GAME_WIDTH) / 2,
      this.game.ctx.canvas.height - BUBBLE_RADIUS,
      BUBBLE_RADIUS
    );
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.moveTo(GAME_WIDTH / 2, this.game.ctx.canvas.height);
    ctx.lineTo(this.toX, this.toY);
    ctx.setLineDash([5, 3]);
    ctx.strokeStyle = "black";
    ctx.stroke();
    ctx.closePath();
  }

  update(ctx) {
    this.draw(ctx);
    this.currBall.update(ctx);
    this.nextBall.update(ctx);
  }
}
