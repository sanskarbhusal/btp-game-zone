document.addEventListener("DOMContentLoaded", async () => {
  // Game Route
  const id = 1;
  const url = `http://localhost:9000/api/game/`;

  // Fetch game data
  const gameDetails = await getData(url + id);

  // Containers
  const breadcrumb = document.querySelector(".breadcrumb");

  if (gameDetails && breadcrumb) {
    breadcrumb.innerHTML = `
      <a href="#" id="home">
      <img src="../assets/icons/HomeOutlined.svg" alt="bread crumb home icon" >
      </a>
      <span>/</span>
      <a href="#">${gameDetails.tags[1]}</a>
      <span>/</span>
      <span style="color: red">${gameDetails.title}</span>`;
  }

  const tagList = document.querySelector(".tags");
  const tags = gameDetails.tags;
  tags.forEach((tag) => {
    const tagElement = document.createElement("li");
    tagElement.textContent = tag;
    tagElement.setAttribute("class", "tag");
    tagList.appendChild(tagElement);
  });

  const developerName = document.querySelector(".developer-name");
  const playCount = document.querySelector(".play-count");
  const releasedDate = document.querySelector(".released-date");
  const stackName = document.querySelector(".stack-name");
  const updatedDate = document.querySelector(".updated-date");
  const batchName = document.querySelector(".batch-name");

  developerName.textContent = gameDetails.developer_name;
  playCount.textContent = gameDetails.play_count;
  stackName.textContent = gameDetails.stack_name;
  batchName.textContent = gameDetails.batch_name;
  releasedDate.textContent = new Date(gameDetails.release_date)
    .toISOString()
    .slice(0, 10);
  updatedDate.textContent = new Date(gameDetails.updated_at)
    .toISOString()
    .slice(0, 10);

  const gameDescriptionContainer = document.querySelector(".game-description");
  gameDescriptionContainer.textContent = gameDetails.description;

  const gameControl = document.querySelector(".game-controls");
  gameControl.textContent = gameDetails.game_control;

  //similar games portion

  const gameContainer = document.querySelector(".sidebar-similar");

  const gameBox = document.querySelector(".similar-games");
  const allgames = await getData(url);
  allgames.forEach((game) => {
    const gameCard = document.createElement("div");
    gameCard.setAttribute("class", "similar-game");

    gameCard.innerHTML = `
        <img src="${game.image_url}" alt="${game.title}" class="game-img" />
        <div class="game-info">
          <h3>${game.title}</h3>
        
        </div>
      `;

    gameBox.appendChild(gameCard);
  });

  gameContainer.appendChild(gameBox);
});

async function getData(url) {
  try {
    const response = await fetch(url);
    const gameDetails = await response.json();
    console.log({ gameDetails });
    return gameDetails;
  } catch (error) {
    console.error("Fetch error:", error);
  }
}
