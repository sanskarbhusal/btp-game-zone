import { BUBBLE_RADIUS, BUBBLES } from "./config.js";

export const hasCollided = (bubble1, bubble2) => {
  if (!bubble1 || !bubble2) {
    return false;
  }

  const distance = Math.sqrt(
    Math.pow(bubble2.x - bubble1.x, 2) + Math.pow(bubble2.y - bubble1.y, 2)
  );

  if (distance - 2 * BUBBLE_RADIUS <= 0) {
    return true;
  }
  return false;
};

export const patternFinder = (
  gameGrid,
  evalBubble,
  index_x,
  index_y,
  alterGrid,
  indexTracker = []
) => {
  if (
    index_x < 0 ||
    index_x >= gameGrid[0].length ||
    index_y < 0 ||
    index_y >= gameGrid.length ||
    !gameGrid[index_y][index_x] ||
    indexTracker.find((item) => item[0] === index_x && item[1] === index_y)
  ) {
    return indexTracker;
  }

  if (evalBubble.type === gameGrid[index_y][index_x].type) {
    indexTracker.push([index_x, index_y]);
  } else {
    return indexTracker;
  }

  indexTracker = patternFinder(
    gameGrid,
    evalBubble,
    index_x + 1,
    index_y,
    alterGrid,
    indexTracker
  );

  indexTracker = patternFinder(
    gameGrid,
    evalBubble,
    index_x - 1,
    index_y,
    alterGrid,
    indexTracker
  );

  indexTracker = patternFinder(
    gameGrid,
    evalBubble,
    index_x,
    index_y + 1,
    alterGrid,
    indexTracker
  );

  indexTracker = patternFinder(
    gameGrid,
    evalBubble,
    index_x,
    index_y - 1,
    alterGrid,
    indexTracker
  );

  indexTracker = patternFinder(
    gameGrid,
    evalBubble,
    (index_y + alterGrid) % 2 === 0 ? index_x - 1 : index_x + 1,
    index_y - 1,
    alterGrid,
    indexTracker
  );

  indexTracker = patternFinder(
    gameGrid,
    evalBubble,
    (index_y + alterGrid) % 2 !== 0 ? index_x + 1 : index_x - 1,
    index_y + 1,
    alterGrid,
    indexTracker
  );

  return indexTracker;
};
