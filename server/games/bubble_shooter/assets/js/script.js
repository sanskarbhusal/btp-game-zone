// Imports
import {
  BUBBLE_RADIUS,
  BUBBLES,
  MAX_BUBBLE_IN_HEIGHT,
  BUBBLES_IN_WIDTH,
  BUBBLES_IN_HEIGHT,
  GAME_WIDTH,
} from "./config.js";
import { hasCollided, patternFinder } from "./utils.js";

import Bubble from "./class/Bubble.js";

import Cannon from "./class/Cannnon.js";
import { ScreenFactory } from "./class/Screen.js";

// Background music setup
const bgm = document.createElement("audio");
bgm.src = "/assets/sound/bgm.mp3";
bgm.setAttribute("preload", "auto");
bgm.setAttribute("controls", "none");
bgm.setAttribute("loop", "true");
bgm.setAttribute("autoplay", "true");
bgm.style.display = "none";
bgm.volume = 0.5;
document.body.appendChild(bgm);

// Game class
class Game {
  constructor(ctx) {
    // Canvas context
    this.ctx = ctx;
    this.status = "IDLE"; // "IDLE" | "INGAME" | "STOPPED"
    // Current score
    this.currScore = null;
    // Cannon object
    this.cannon = null;
    // Array of bubbles grid
    this.grid = null;
    // Game current level
    this.currlevel = null;
    // Game current level grace
    this.currentLevelGrace = null;
    // Checks if grid is altered
    this.alterGrid = null;
    // Sets title screen when game is initialized
    this.setScreen("title");
  }

  // Function handler for cannon mouse tracker

  canonTrackerHandler = (event) => {
    const bcr = this.ctx.canvas.getBoundingClientRect();

    this.cannon.toX = event.clientX - bcr.left;
    this.cannon.toY = event.clientY - bcr.top;
  };

  // Function handler for cannon fire
  firingHandler = (event) => {
    const bcr = this.ctx.canvas.getBoundingClientRect();

    const p = bcr.height - (event.clientY - bcr.top);
    const b = event.clientX - bcr.left - GAME_WIDTH / 2;

    const angle = Math.atan(p / b);

    const cosVal = Math.cos(angle);
    const sinVal = Math.sin(angle);

    this.cannon.currBall.dx = angle < 0 ? -cosVal : cosVal;
    this.cannon.currBall.dy = angle < 0 ? sinVal : -sinVal;

    this.cannon.status = "FIRING";
  };

  // Method that sets the current screen in the game

  setScreen(type) {
    this.currentScreen = ScreenFactory.createScreen(this, type);
  }

  // Method for starting the game

  start() {
    this.status = "INGAME";
    this.currScore = 0;
    this.currentLevelGrace = 5;
    this.currlevel = 1;
    this.alterGrid = 0;
    let tempGrid = [];
    let tempBubble;
    // Fills in the grid of bubbles
    Array.from(new Array(BUBBLES_IN_HEIGHT)).forEach((_, yStart) => {
      let row = [];
      Array.from(new Array(BUBBLES_IN_WIDTH)).forEach((__, xStart) => {
        tempBubble = new Bubble(
          BUBBLES[Math.floor(Math.random() * BUBBLES.length)],
          yStart % 2 !== 0
            ? xStart * BUBBLE_RADIUS * 2 + 2 * BUBBLE_RADIUS
            : xStart * (BUBBLE_RADIUS * 2) + BUBBLE_RADIUS,
          yStart * (BUBBLE_RADIUS * 2) + BUBBLE_RADIUS,
          BUBBLE_RADIUS
        );
        tempBubble.draw(this.ctx);
        row.push(tempBubble);
      });
      tempGrid.push(row);
    });
    this.grid = tempGrid;

    this.currScore = 0;

    this.cannon = new Cannon(this);
    this.cannon.setup();
    this.cannon.draw(this.ctx);

    this.ctx.canvas.addEventListener("mousemove", this.canonTrackerHandler);
    this.ctx.canvas.addEventListener("click", this.firingHandler);
  }

  // Stops the game when the game is over

  stop() {
    this.status = "STOPPED"; // "IDLE" | "INGAME" | "STOPPED"

    this.cannon = null;
    this.grid = null;
    this.currentLevelGrace = null;
    this.alterGrid = null;
    this.currlevel = null;
    this.ctx.canvas.removeEventListener("mousemove", this.canonTrackerHandler);
    this.ctx.canvas.removeEventListener("click", this.firingHandler);
    this.setScreen("end");
    if (localStorage.getItem("highScore")) {
      const savedHighScore = localStorage.getItem("highScore");
      if (this.currScore > +savedHighScore) {
        localStorage.setItem("highScore", `${this.currScore}`);
        this.currentScreen.hightScore = this.currScore;
      } else {
        this.currentScreen.hightScore = savedHighScore;
      }
    } else {
      localStorage.setItem("highScore", `${this.currScore}`);
      this.currentScreen.hightScore = `${this.currScore}`;
    }

    this.currentScreen.score = this.currScore;
  }

  // Drops the bubbles grid

  descendGrid() {
    this.grid.forEach((row_bubble) => {
      row_bubble.forEach((bubble) => {
        if (bubble) {
          bubble.y += 2 * BUBBLE_RADIUS;
        }
      });
    });

    const newTopGrid = Array.from(new Array(15)).map((_, xStart) => {
      let tempBubble = new Bubble(
        BUBBLES[Math.floor(Math.random() * BUBBLES.length)],
        this.grid.length % 2 === 0
          ? xStart * BUBBLE_RADIUS * 2 + 2 * BUBBLE_RADIUS
          : xStart * (BUBBLE_RADIUS * 2) + BUBBLE_RADIUS,
        BUBBLE_RADIUS,
        BUBBLE_RADIUS
      );
      tempBubble.draw(this.ctx);
      return tempBubble;
    });
    this.grid.unshift(newTopGrid);
  }

  // Updates every bubbles in the grid
  updateGrid() {
    this.grid.forEach((row_bubble, y_index) => {
      row_bubble.forEach((bubble, x_index) => {
        // Check for collision with the bubbles in the grid when the cannon in fired
        if (
          this.cannon.status === "FIRING" &&
          hasCollided(bubble, this.cannon.currBall)
        ) {
          this.cannon.status = "IDLE";
          this.cannon.currBall.dx = 0;
          this.cannon.currBall.dy = 0;

          let newYGrid, newXGrid;

          // Insert a new grid in the bubble if there's collision

          // Check for BOTTOM LEFT COLLISION
          if (
            (this.cannon.currBall.x < bubble.x &&
              this.cannon.currBall.y > bubble.y) ||
            (this.cannon.currBall.x < bubble.x &&
              this.cannon.currBall.y < bubble.y)
          ) {
            if (this.grid.length === y_index + 1) {
              this.grid.push(new Array(15).fill(null));
            }

            newYGrid = y_index + 1;
            newXGrid =
              (newYGrid + this.alterGrid) % 2 === 0 ? x_index : x_index - 1;
            if (newXGrid < 15) {
              this.grid[newYGrid][newXGrid] = this.cannon.currBall;
              this.cannon.currBall.x =
                (y_index + this.alterGrid) % 2 !== 0
                  ? x_index * (BUBBLE_RADIUS * 2) + BUBBLE_RADIUS
                  : x_index * (BUBBLE_RADIUS * 2);
              this.cannon.currBall.y =
                newYGrid * (BUBBLE_RADIUS * 2) + BUBBLE_RADIUS;
            }
            // Check for BOTTOM RIGHT COLLISION
          } else if (
            (this.cannon.currBall.x >= bubble.x &&
              this.cannon.currBall.y > bubble.y) ||
            (this.cannon.currBall.x >= bubble.x &&
              this.cannon.currBall.y < bubble.y)
          ) {
            if (this.grid.length === y_index + 1) {
              this.grid.push(new Array(15).fill(null));
            }

            newYGrid = y_index + 1;
            newXGrid =
              (newYGrid + this.alterGrid) % 2 === 0 ? x_index + 1 : x_index;

            if (newXGrid < 15) {
              this.grid[newYGrid][newXGrid] = this.cannon.currBall;
              this.cannon.currBall.x =
                (y_index + this.alterGrid) % 2 === 0
                  ? x_index * (BUBBLE_RADIUS * 2) + BUBBLE_RADIUS * 2
                  : x_index * (BUBBLE_RADIUS * 2) +
                    BUBBLE_RADIUS * 2 +
                    BUBBLE_RADIUS;
              this.cannon.currBall.y =
                newYGrid * (BUBBLE_RADIUS * 2) + BUBBLE_RADIUS;
            }
          }

          // Checks if the grid height doesn't overflow the game screen

          if (this.grid.length <= MAX_BUBBLE_IN_HEIGHT) {
            const bubblesToBurst = patternFinder(
              this.grid,
              this.cannon.currBall,
              newXGrid,
              newYGrid,
              this.alterGrid
            );
            if (bubblesToBurst.length >= 3) {
              bubblesToBurst.forEach((itemBubble) => {
                this.grid[itemBubble[1]][itemBubble[0]].burst().then(() => {
                  this.grid[itemBubble[1]][itemBubble[0]] = null;
                });
              });

              if (bubblesToBurst.length >= 12) {
                this.currScore += bubblesToBurst.length * 2;
              } else {
                this.currScore += bubblesToBurst.length;
              }
            } else {
              this.currentLevelGrace--;
            }
            if (this.currentLevelGrace < 0) {
              this.descendGrid();
              this.currentLevelGrace = 5;
              this.alterGrid = this.alterGrid === 1 ? 0 : 1;
              this.currlevel++;
            }
            this.cannon.next();
          }
        }

        // Update every bubbles in this grid

        if (bubble) bubble.update(this.ctx);
      });
    });

    // If the grid height overflows the game screen, stop the game

    if (this.grid.length > MAX_BUBBLE_IN_HEIGHT) {
      this.stop();
    }
  }

  //  Draws the game score board

  drawScoreBoard() {
    this.ctx.fillStyle = "#c1c0fe";
    this.ctx.fillRect(
      GAME_WIDTH,
      0,
      this.ctx.canvas.getBoundingClientRect().width - GAME_WIDTH,
      this.ctx.canvas.getBoundingClientRect().height
    );
    this.ctx.beginPath();
    this.ctx.moveTo(GAME_WIDTH + 1, 0);
    this.ctx.lineTo(GAME_WIDTH + 1, this.ctx.canvas.height);
    this.ctx.strokeStyle = "#e4e4fc";
    this.ctx.setLineDash([]);
    this.ctx.stroke();
    this.ctx.closePath();
    const centerX =
      GAME_WIDTH +
      (this.ctx.canvas.getBoundingClientRect().width - GAME_WIDTH) / 2;
    this.ctx.beginPath();
    this.ctx.font = '14px "Press Start 2P"';
    this.ctx.fillStyle = "purple";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.fillText(`Score: ${this.currScore}`, centerX, 24);
    this.ctx.fillText(`Level: ${this.currlevel}`, centerX, 64);

    if (localStorage.getItem("highScore")) {
      this.ctx.fillText(`High`, centerX, 128);
      this.ctx.fillText(`Score`, centerX, 148);
      this.ctx.font = '18px "Press Start 2P"';
      this.ctx.fillText(localStorage.getItem("highScore"), centerX, 172);
    }
    this.ctx.closePath();
  }

  // Update the game according to the game status

  update() {
    if (this.status === "INGAME") {
      this.ctx.fillStyle = "#c7c7ff";
      this.ctx.fillRect(0, 0, GAME_WIDTH, this.ctx.canvas.height);
      this.drawScoreBoard();
      this.cannon.update(this.ctx);
      this.updateGrid();

      this.ctx.beginPath();
      this.ctx.font = '8px "Press Start 2P"';
      this.ctx.textAlign = "center";
      this.ctx.textBaseline = "middle";
      this.ctx.fillText(`Next descend in: ${this.currentLevelGrace}`, 100, 690);
      this.ctx.closePath();
    }
    if (this.status === "IDLE" || this.status === "STOPPED") {
      this.currentScreen.update(this.ctx);

      this.currentScreen.update(this.ctx);
    }
  }

  // Animates the game
  animate = () => {
    requestAnimationFrame(this.animate);
    this.ctx.clearRect(
      0,
      0,
      this.ctx.canvas.getBoundingClientRect().width,
      this.ctx.canvas.getBoundingClientRect().height
    );
    this.update();
  };
}

window.onload = () => {
  const canvas = document.querySelector("canvas");

  const context = canvas.getContext("2d");

  const game = new Game(context);
  game.animate();

  document.body.addEventListener("click", function () {
    bgm.play().catch((error) => {
      console.error("Audio play failed:", error);
    });
  });
};
