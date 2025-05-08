const similarGames = [
  {
    id: 1,
    name: "Epic Quest: The Lost Kingdom",
    description:
      "A thrilling adventure through ancient ruins, filled with mysterious challenges and treasure.",
    author: "Courtney Henry",
    imgSrc: "#",
  },
  {
    id: 2,
    name: "Mystic Realms: Shadows of the",
    description:
      "A magical RPG where players dive into the shadows of mythical realms, facing powerful enemies.",
    author: "Dianne Russell",
    imgSrc: "#",
  },
  {
    id: 3,
    name: "Battle of Legends: Rise of the H",
    description:
      "An epic battle royale where heroes from different worlds fight to prove their dominance.",
    author: "Kathryn Murphy",
    imgSrc: "#",
  },
  {
    id: 4,
    name: "Galactic Conquest: Starship Ad...",
    description:
      "A space exploration game where players command starships to conquer the galaxy.",
    author: "Wade Warren",
    imgSrc: "#",
  },
  {
    id: 5,
    name: "Chronicles of Valor: The Hero's...",
    description:
      "A heroic journey where players must defend the kingdom against dark forces in a fantasy world.",
    author: "Brooklyn Simmons",
    imgSrc: "#",
  },
  {
    id: 6,
    name: "Dungeon Raiders: Treasure Hunt",
    description:
      "A dungeon crawling game where adventurers search for ancient treasures and fight against mythical creatures.",
    author: "Kristin Watson",
    imgSrc: "#",
  },
  {
    id: 7,
    name: "Warriors of the Wild",
    description:
      "A game where players join a tribe of warriors to battle for survival in the untamed wilderness.",
    author: "Cameron Williamson",
    imgSrc: "#",
  },
];

document.addEventListener("DOMContentLoaded", () => {
  const gameContainer = document.querySelector(".sidebar-similar");

  const gameBox = document.querySelector(".similar-games");

  similarGames.forEach((game) => {
    const gameCard = document.createElement("div");
    gameCard.setAttribute("class", "similar-game");

    gameCard.innerHTML = `
        <img src="${game.imgSrc}" alt="${game.name}" class="game-img" />
        <div class="game-info">
          <h3>${game.name}</h3>
          <p>${game.author}</p>
        </div>
      `;

    gameBox.appendChild(gameCard);
  });

  // const gameDescriptionContainer = document.querySelector(".game-description");
  // gameDescriptionContainer.innerHTML = `${similarGames[1].description}`;

  gameContainer.appendChild(gameBox);
});
