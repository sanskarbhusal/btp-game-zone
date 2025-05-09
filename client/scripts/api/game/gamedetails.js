document.addEventListener("DOMContentLoaded", async () => {
  // Game Route
  const id = 1;
  const url = `http://localhost:9000/api/game/`;

  // Fetch game data
  const gameDetails = await getData(url + id);

  // Dynamic game card details for head__container
  const gameCardImage = document.querySelector(
    ".head__container .card-image img"
  );
  const gameCardTitle = document.querySelector(
    ".head__container .card-info h2"
  );
  const gameCardDeveloper = document.querySelector(
    ".head__container .card-info p"
  );

  if (gameDetails) {
    if (gameCardImage) {
      gameCardImage.src = gameDetails.image_url;
      gameCardImage.alt = gameDetails.title;
    }
    if (gameCardTitle) gameCardTitle.textContent = gameDetails.title;
    if (gameCardDeveloper)
      gameCardDeveloper.textContent = gameDetails.developer_name;
  }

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

  if (gameDetails) {
    if (gameDetails.tags) {
      const tags = gameDetails.tags;
      tags.forEach((tag) => {
        const tagElement = document.createElement("li");
        tagElement.textContent = tag;
        tagElement.setAttribute("class", "tag");
        tagList.appendChild(tagElement);
      });
    }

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

    gameDescriptionContainer.textContent = gameDetails.description;
    gameControl.textContent = gameDetails.game_control;
  }

  const developerName = document.querySelector(".developer-name");
  const playCount = document.querySelector(".play-count");
  const releasedDate = document.querySelector(".released-date");
  const stackName = document.querySelector(".stack-name");
  const updatedDate = document.querySelector(".updated-date");
  const batchName = document.querySelector(".batch-name");

  const gameDescriptionContainer = document.querySelector(".game-description");

  const gameControl = document.querySelector(".game-controls");

  //similar games portion

  const gameContainer = document.querySelector(".sidebar-similar");

  const gameBox = document.querySelector(".similar-games");
  const allgames = await getData(url);

  if (allgames) {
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
  }

  gameContainer.appendChild(gameBox);

  // addButtonTooltips(gameDetails);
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

// Fullscreen functionality implementation
const fullscreenBtn = document.getElementById("iconfs");
const gameContainer = document.querySelector(".head__container");
const toggleFooterBtn = document.getElementById("toggleFooterBtn");
const cardFooter = document.querySelector(".card-footer");
const cardImage = document.querySelector(".card-image");
const playBtn = document.querySelector(".play-button");
const gameCtrl = document.querySelector('.icon-button[data-tooltip="Game Controls"]');

// Press esc key to exit
const escHint = document.createElement("div");
escHint.className = "esc-hint";
escHint.textContent = "Press ESC to exit full view mode";
document.body.appendChild(escHint);

// Fullscreen on and off
fullscreenBtn.addEventListener("click", function () {
  gameContainer.classList.toggle("fullscreen-mode");
  document.body.style.overflow = gameContainer.classList.contains(
    "fullscreen-mode"
  )
    ? "hidden"
    : "auto";
});

// Footer hide
if (toggleFooterBtn && cardFooter && cardImage) {
  toggleFooterBtn.addEventListener("click", function () {
    cardFooter.classList.toggle("hidden");
    cardImage.classList.toggle("expanded");
    this.textContent = cardFooter.classList.contains("hidden")
      ? "Show Footer"
      : "Hide Footer";

    if (
      gameContainer.classList.contains("fullscreen-mode") &&
      cardFooter.classList.contains("hidden")
    ) {
      showEscHint();
    }
  });
}

//Escape key handling
document.addEventListener("keydown", function (event) {
  if (
    event.key === "Escape" &&
    gameContainer.classList.contains("fullscreen-mode")
  ) {
    exitFullscreen();
  }
});

//play button fullscreen
playBtn.addEventListener('click',function(){
  gameContainer.classList.add("fullscreen-mode");
})

//game control scroll down
gameCtrl.addEventListener('click', () => {
  window.scrollTo({
    top: document.documentElement.scrollHeight,
    behavior: 'smooth'
  });
});

function showEscHint() {
  escHint.classList.add("show");
  setTimeout(() => escHint.classList.remove("show"), 2000);
}

function exitFullscreen() {
  gameContainer.classList.remove("fullscreen-mode");
  document.body.style.overflow = "auto";
  cardFooter.classList.remove("hidden");
  cardImage.classList.remove("expanded");
  if (toggleFooterBtn) toggleFooterBtn.textContent = "Hide this panel";
  escHint.classList.remove("show");
}

//hide play button
document.querySelector(".play-button")?.addEventListener("click", (e) => {
  e.preventDefault();
  const cardImage = document.querySelector(".card-image iframe");
  const cardInfo = document.querySelector(".card-info");
  cardImage.style.opacity = "1";
  cardImage.style.transition = "0.3s ease";
  if (cardInfo) {
    cardInfo.style.opacity = "0";
    setTimeout(() => {
      cardInfo.style.visibility = "hidden";
    }, 300);
  }
});
