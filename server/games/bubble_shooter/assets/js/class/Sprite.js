// imports
import { FRAME_RATE } from "../config.js";

export default class Sprite {
  constructor(image, sx, sy, sw, sh, ddx, ddy, dw, dh, row, col) {
    this.image = image;
    this.sx = sx;
    this.sy = sy;
    this.sw = sw;
    this.sh = sh;
    this.ddx = ddx;
    this.ddy = ddy;
    this.dw = dw;
    this.dh = dh;

    this.frameX = 0;
    this.frameY = 0;

    // rows and columns in the sprite image
    this.row = row;
    this.col = col;

    // frame rate of the sprite
    this.currentFrameRate = FRAME_RATE;
  }

  draw(ctx) {
    if (this.currentFrameRate === 0) {
      if (this.frameX === this.col - 1) {
        this.frameY = (this.frameY + 1) % this.row;
      }
      this.frameX = (this.frameX + 1) % this.col;
      this.currentFrameRate = FRAME_RATE;
    } else {
      this.currentFrameRate--;
    }

    ctx.drawImage(
      this.image,
      this.sx + this.frameX * this.sw,
      this.sy + this.frameY * this.sh,
      this.sw,
      this.sh,
      this.ddx,
      this.ddy,
      this.dw,
      this.dh
    );
  }
}
