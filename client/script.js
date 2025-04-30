
// Popular Games Section
const games = [
  {
    title: "Sheepish",
    author: "Sabin Thapa",
    img: "assets/images/1_online_web_games.png"
  },
  {
    title: "Fruit Catcher",
    author: "Binamra Khadka",
    img: "assets/images/2_angry_bird.png"
  },
  {
    title: "Asteroid Shooter",
    author: "Kashish Maharjan",
    img: "assets/images/3_battleground_game.png"
  },
  {
    title: "Bug on Wire",
    author: "Sadip Khadka",
    img: "assets/images/4_bug_on_wire.png"
  }
];

const gameContainer = document.getElementById("gameContainer");

document.addEventListener("DOMContentLoaded", function () {
  games.forEach(game => {
    const card = document.createElement("div");
    card.className = "card";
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
