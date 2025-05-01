// Most Popular Games Section
document.addEventListener("DOMContentLoaded", () => {
  const gameContainer = document.getElementById("gameContainer");

  // Verify container exists
  if (!gameContainer) {
    console.error("gameContainer element not found in the DOM.");
    return;
  }

  const games = [
    {
      title: "Sheepish",
      author: "Sabin Thapa",
      img: "/client/assets/images/1_online_web_games.png"
    },
    {
      title: "Fruit Catcher",
      author: "Binamra Khadka",
      img: "/client/assets/images/2_angry_bird.png"
    },
    {
      title: "Fruit Catcher",
      author: "Binamra Khadka",
      img: "/client/assets/images/2_angry_bird.png"
    },
    {
      title: "Fruit Catcher",
      author: "Binamra Khadka",
      img: "/client/assets/images/2_angry_bird.png"
    },
    {
      title: "Fruit Catcher",
      author: "Binamra Khadka",
      img: "/client/assets/images/2_angry_bird.png"
    },
    {
      title: "Asteroid Shooter",
      author: "Kashish Maharjan",
      img: "/client/assets/images/3_battleground_game.png"
    },
    {
      title: "Bug on Wire",
      author: "Sadip Khadka",
      img: "/client/assets/images/4_bug_on_wire.png"
    }
  ];

  games.forEach(game => {
    const card = document.createElement("div");
    card.className = "card"; // Matches the CSS class for Most Popular Games
    card.innerHTML = `
      <div class="game-overlay">
        <button class="batch-tag">Batch J-25-03</button>
        <div class="card-img-wrapper">
          <img src="${game.img}" alt="${game.title}" class="card-img">
        </div>
        <div class="card-info">
          <strong>${game.title}</strong><br>
          <small>${game.author}</small>
        </div>
      </div>
    `;
    gameContainer.appendChild(card);
  });
});

// New Games Section
document.addEventListener("DOMContentLoaded", () => {
  const gamesGrid = document.getElementById("gamesGrid");

  // Verify container exists
  if (!gamesGrid) {
    console.error("gamesGrid element not found in the DOM.");
    return;
  }

  const games = [
    {
      title: "City Sprint",
      author: "Leslie Alexander",
      img:"/client/assets/images/3_battleground_game.png"
    },
    {
      title: "Dragon Slayer Saga",
      author: "Darlene Reid",
      img: "/client/assets/images/3_battleground_game.png"
    },
    {
      title: "Epic Quest Adventures",
      author: "Albert Flores",
      img: "/client/assets/images/3_battleground_game.png"
    },
    {
      title: "Galactic Battlefront",
      author: "Brooklyn Simmons",
      img: "/client/assets/images/3_battleground_game.png"
    },
    {
      title: "Urban Escape",
      author: "Esther Howard",
      img: "/client/assets/images/3_battleground_game.png"
    },
    {
      title: "Shadow Warriors",
      author: "Darlene Robertson",
      img:"/client/assets/images/3_battleground_game.png"
    },
    {
      title: "Shadow Warriors",
      author: "Darlene Robertson",
      img:"/client/assets/images/3_battleground_game.png"
    },
    {
      title: "Shadow Warriors",
      author: "Darlene Robertson",
      img:"/client/assets/images/3_battleground_game.png"
    },
    {
      title: "Shadow Warriors",
      author: "Darlene Robertson",
      img:"/client/assets/images/3_battleground_game.png"
    }
  ];

  games.forEach(game => {
    const gameCard = document.createElement("div");
    gameCard.className = "game-container"; // Matches the CSS class used in new-games.css
    gameCard.innerHTML = `
      <div class="game-overlay">
        <button class="batch-tag">Batch J-25-03</button>
        <div class="card-img-wrapper">
          <img src="${game.img}" alt="${game.title}" class="card-img">
        </div>
        <div class="game-info">
          <strong>${game.title}</strong><br>
          <small>${game.author}</small>
        </div>
      </div>
    `;
    gamesGrid.appendChild(gameCard);
  });
});