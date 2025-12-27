AUTH_TOKEN = localStorage.getItem("auth-token");
function capitalizeWords(str) {
  return str
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

// Fetch with auth header
async function fetchWithAuth(url) {
    const response = await fetch(url, {
        headers: {
            'auth-token': AUTH_TOKEN
        }
    });
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
}

document.addEventListener("DOMContentLoaded", async () => {
  // Game Route
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get("id");
  const url = `${window.btp_config.BTP_API_URL}/api/game/`;
  const gameCountUrl = `${window.btp_config.BTP_API_URL}/api/game/playcount/`;

  // Fetch game data
  const gameDetails = await getData(url + id);

  // Fetch game play count
  let gamePlayCount;
  if (AUTH_TOKEN == null){
    gamePlayCount = 0
  }
  else{
    const gameCount = await fetchWithAuth(gameCountUrl + id);
    if(gameCount.length != 0) {
      gamePlayCount = gameCount[0].play_count;
    }
    else{
      gamePlayCount = 0;
    }

  }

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

  const breadcrumb = document.querySelector(".breadcrumb");
  const gameContainer = document.querySelector(".sidebar-similar");
  const gameBox = document.querySelector(".similar-games");
  const developerName = document.querySelector(".developer-name");
  const playCount = document.querySelector(".play-count");
  const releasedDate = document.querySelector(".released-date");
  const stackName = document.querySelector(".stack-name");
  const updatedDate = document.querySelector(".updated-date");
  const batchName = document.querySelector(".batch-name");
  const gameDescriptionContainer = document.querySelector(".game-description");
  const gameControl = document.querySelector(".game-controls");


//Similar Games
const similarGamesId = await getData(`${window.btp_config.BTP_AI_API_URL}/similar/${id}`);

if (similarGamesId && similarGamesId.success) {
  const similarIds = similarGamesId.similar_games;

  const header = document.getElementById("similar-games-header");
  gameBox.innerHTML = "";
  gameBox.appendChild(header);

  const similarGames = await Promise.all(
    similarIds.map(simId => getData(`${window.btp_config.BTP_API_URL}/api/game/${simId}`))
  );

  similarGames.forEach(simGame => {
    if (!simGame) return;

    const gameCard = document.createElement("div");
    gameCard.setAttribute("class", "similar-game");

    const imageUrl = simGame.image_url
      ? `${window.btp_config.BTP_API_URL}/${simGame.image_url}`
      : "../assets/images/default_image.png";

    gameCard.innerHTML = `
      <img src="${imageUrl}" alt="${capitalizeWords(simGame.title)}" class="game-img" />
      <div class="game-info">
        <h3 style="font-weight: 500; ">${capitalizeWords(simGame.title)}</h3>
        <p style="color: grey; font-size: 0.9em;">${capitalizeWords(simGame.developer_name)}</p>
      </div>
    `;

    // redirect on click
    gameCard.addEventListener("click", () => {
      window.location.href = `../pages/gamedetails.html?id=${simGame.game_id}`;
    });

    gameBox.appendChild(gameCard);
  });
}

  if (gameDetails) {
    const gameIframe = document.querySelector(".head__container iframe");
    if (gameIframe && gameIframe.src !== gameDetails.game_url) {
      gameIframe.src = gameDetails.game_url;
    }

    document.title = capitalizeWords(gameDetails.title);

    const pageTitle = document.querySelector("h1");
    if (pageTitle) pageTitle.textContent = capitalizeWords(gameDetails.title);

    if (gameCardImage) {
      gameCardImage.src = gameDetails.image_url;
      gameCardImage.alt = gameDetails.title;
    }
    if (gameCardTitle)
      gameCardTitle.textContent = capitalizeWords(gameDetails.title);
    if (gameCardDeveloper)
      gameCardDeveloper.textContent = capitalizeWords(
        gameDetails.developer_name
      );
  }

  // Containers
  if (gameDetails && breadcrumb) {
    breadcrumb.innerHTML = `
      <a href="/" id="home">
      <img src="../assets/icons/HomeOutlined.svg" alt="breadcrumb home icon" >
      </a>
      <span>/</span>
      <span>${gameDetails.tags[0]}</span>
      <span>/</span>
      <span style="color: red">${capitalizeWords(gameDetails.title)}</span>`;
  }

  const tagList = document.querySelector(".tags");

  //similar games portion
  if (gameDetails) {
    if (gameDetails.tags) {
      const tags = gameDetails.tags;
      tags.forEach((tag) => {
        const tagElement = document.createElement("li");
        tagElement.textContent = tag;
        tagElement.style.backgroundColor = "white";
        tagElement.setAttribute("class", "tag");
        tagList.appendChild(tagElement);
      });
    }

    developerName.textContent = capitalizeWords(gameDetails.developer_name);
    playCount.textContent = gamePlayCount;
    stackName.textContent = capitalizeWords(gameDetails.stack_name);
    batchName.textContent = capitalizeWords(gameDetails.batch_name);
    releasedDate.textContent = new Date(gameDetails.release_date)
      .toISOString()
      .slice(0, 10);
    updatedDate.textContent = new Date(gameDetails.updated_at)
      .toISOString()
      .slice(0, 10);

    gameDescriptionContainer.textContent = gameDetails.description;
    gameControl.textContent = gameDetails.game_control;
  }

  // const similar_games_url = `${window.btp_config.BTP_API_URL}/api/game/suggested/${id}`;

  // const allgames = await getData(similar_games_url);

  // if (allgames) {
  //   allgames.forEach((game) => {
  //     const gameCard = document.createElement("div");
  //     gameCard.setAttribute("class", "similar-game");
  //     const imageUrl = game.image_url
  //       ? `${window.btp_config.BTP_API_URL}/${game.image_url}`
  //       : "../assets/images/default_image.png";

  //     gameCard.innerHTML = `
  //       <img src="${imageUrl}" alt="${capitalizeWords(
  //       game.title
  //     )}" class="game-img" />
  //       <div class="game-info">
  //         <h3>${capitalizeWords(game.title)}</h3>
        
  //       </div>
  //     `;

  //     Add event listener to redirect when clicked
  //     gameCard.addEventListener("click", () => {
  //       window.location.href = `../pages/gamedetails.html?id=${game.game_id}`; // Redirect to game details page with game ID
  //     });

  //     gameBox.appendChild(gameCard);
  //   });
  // }

  gameContainer.appendChild(gameBox);

  addButtonTooltips(gameDetails);
});

async function getData(url) {
  try {
    const response = await fetch(url);
    const gameDetails = response.json();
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
const gameCtrl = document.querySelector(
  '.icon-button[data-tooltip="Game Controls"]'
);

// Press esc key to exit
const escHint = document.createElement("div");
escHint.className = "";
escHint.textContent = "";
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
playBtn.addEventListener("click", function () {
  gameContainer.classList.add("fullscreen-mode");
});

//game control scroll down
gameCtrl.addEventListener("click", () => {
  window.scrollTo({
    top: document.documentElement.scrollHeight,
    behavior: "smooth",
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

//CurrentScore
window.addEventListener("message", (event) => {
  if (event.data?.type === "GAME_OVER") {
    const currentScore = event.data.currentscore;
    const accessToken = localStorage.getItem("auth-token");
    const username = localStorage.getItem("username");
    const userId = localStorage.getItem("user-id");

    const isLoggedIn = Boolean(accessToken && username && userId);

    if (isLoggedIn) {
      const accessToken = localStorage.getItem("auth-token");

      // Get game ID from URL (you already did this on DOMContentLoaded)
      const urlParams = new URLSearchParams(window.location.search);
      const gameId = urlParams.get("id");

      if (!gameId) {
        console.error("Missing game ID. Cannot save score.");
        return;
      }

      fetch(`${window.btp_config.BTP_API_URL}/api/game-score`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "auth-token": accessToken,
        },
        body: JSON.stringify({
          game_id: parseInt(gameId),
          score: parseInt(currentScore),
        }),
      })
        .then((res) => {
          if (!res.ok) throw new Error("Failed to save score");
          return res.json();
        })
        .then((data) => {
          console.log("Score saved successfully:", data);
          // Optionally update UI or show notification
        })
        .catch((error) => {
          console.error("Error saving score:", error);
        });
    }
  }
});

const isLoggedIn = Boolean(
  localStorage.getItem("auth-token") &&
    localStorage.getItem("username") &&
    localStorage.getItem("user-id")
);

// if (isLoggedIn) {
//   const scoreContainer = document.createElement("div");
//   scoreContainer.className = "score-container";
//   scoreContainer.style.marginBottom = "1rem"; // Add spacing
//   scoreContainer.innerHTML = `
//     <h2>Score</h2>
//     <p id="user-score">Highest Score : 0</p>
//   `;

//   const sidebar = document.querySelector(".sidebar-similar");
//   const similarGamesSection = document.querySelector(".similar-games");

//   sidebar.insertBefore(scoreContainer, similarGamesSection);

//   // Fetch highest score from the server if applicable
//   const accessToken = localStorage.getItem("auth-token");
//   const urlParams = new URLSearchParams(window.location.search);
//   const gameId = urlParams.get("id");

//   if (gameId) {
//     fetch(`${window.btp_config.BTP_API_URL}/api/game-score/highest/${gameId}`, {
//       headers: {
//         "auth-token": accessToken,
//       },
//     })
//       .then((res) => {
//         if (!res.ok) throw new Error("Failed to fetch highest score");
//         return res.json();
//       })
//       .then((data) => {
//         const highestScore = data?.highest_score || 0;
//         const scoreDisplay = document.getElementById("user-score");
//         if (scoreDisplay) {
//           scoreDisplay.textContent = `Highest Score : ${highestScore}`;
//         }
//       })
//       .catch((error) => {
//         console.error("Error fetching highest score:", error);
//       });
//   }
// }
