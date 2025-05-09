// Handles loading screens

export default class Screen {
  constructor(game) {
    this.game = game;
  }

  draw(ctx) {}

  update(ctx) {}
}

export class TitleScreen extends Screen {
  constructor(game) {
    super(game);

    game.ctx.canvas.addEventListener("click", () => {
      if (game.status !== "INGAME") {
        game.start();
      }
    });
  }

  draw(ctx) {
    ctx.fillStyle = "#c1c0fe";
    ctx.fillRect(
      0,
      0,
      ctx.canvas.getBoundingClientRect().width,
      ctx.canvas.getBoundingClientRect().height
    );
    ctx.beginPath();
    ctx.font = '64px "Press Start 2P"';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "white";
    ctx.strokeStyle = "purple";
    ctx.lineWidth = 5;
    ctx.strokeText(
      "BUBBLE",
      ctx.canvas.getBoundingClientRect().width / 2,
      ctx.canvas.getBoundingClientRect().height / 2 -
        ctx.canvas.getBoundingClientRect().height / 6
    );
    ctx.fillText(
      "BUBBLE",
      ctx.canvas.getBoundingClientRect().width / 2,
      ctx.canvas.getBoundingClientRect().height / 2 -
        ctx.canvas.getBoundingClientRect().height / 6
    );
    ctx.strokeText(
      "SHOOTER",
      ctx.canvas.getBoundingClientRect().width / 2,
      ctx.canvas.getBoundingClientRect().height / 2 +
        70 -
        ctx.canvas.getBoundingClientRect().height / 6
    );
    ctx.fillText(
      "SHOOTER",
      ctx.canvas.getBoundingClientRect().width / 2,
      ctx.canvas.getBoundingClientRect().height / 2 +
        70 -
        ctx.canvas.getBoundingClientRect().height / 6
    );
    ctx.font = '24px "Press Start 2P"';
    ctx.strokeStyle = "none";
    ctx.fillStyle = "purple";
    ctx.fillText(
      "Click anywhere to start",
      ctx.canvas.getBoundingClientRect().width / 2,
      ctx.canvas.getBoundingClientRect().height / 2 +
        ctx.canvas.getBoundingClientRect().height / 3
    );
    ctx.lineWidth = 2;
    ctx.closePath();
  }

  update(ctx) {
    this.draw(ctx);
  }
}
export class EndScreen extends Screen {
  constructor(game) {
    super(game);
    this.score = -1;
    this.hightScore = -1;
    game.ctx.canvas.addEventListener("click", () => {
      if (game.status !== "INGAME") {
        game.start();
      }
    });
  }

  draw(ctx) {
    ctx.fillStyle = "#c1c0fe";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.beginPath();
    ctx.font = '64px "Press Start 2P"';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "white";
    ctx.setLineDash([]);
    ctx.strokeStyle = "purple";
    ctx.fillText(`GAME OVER`, ctx.canvas.width / 2, ctx.canvas.height / 4);
    ctx.strokeText(`GAME OVER`, ctx.canvas.width / 2, ctx.canvas.height / 4);
    ctx.font = '24px "Press Start 2P"';
    ctx.fillStyle = "purple";
    ctx.strokeStyle = "none";
    ctx.fillText(
      `Score: ${this.score}`,
      ctx.canvas.width / 2 - ctx.canvas.width / 4,
      ctx.canvas.height / 2
    );
    ctx.fillText(
      `High`,
      ctx.canvas.width / 2 + ctx.canvas.width / 4,
      ctx.canvas.height / 2 - 26
    );
    ctx.fillText(
      `Score:`,
      ctx.canvas.width / 2 + ctx.canvas.width / 4,
      ctx.canvas.height / 2
    );
    ctx.fillText(
      `${this.hightScore}`,
      ctx.canvas.width / 2 + ctx.canvas.width / 4,
      ctx.canvas.height / 2 + 44
    );
    ctx.fillText(
      "Click anywhere to restart",
      ctx.canvas.width / 2,
      ctx.canvas.height - 66
    );
    ctx.closePath();
  }

  update(ctx) {
    this.draw(ctx);
  }
}

export class ScreenFactory {
  static createScreen(game, type) {
    switch (type) {
      case "title":
        return new TitleScreen(game);
      case "end":
        return new EndScreen(game);
      default:
        return null;
    }
  }
}
