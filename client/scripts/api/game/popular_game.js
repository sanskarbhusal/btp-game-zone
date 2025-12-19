function capitalizeWords(str) {
  return str
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

// Most Popular Games Section
document.addEventListener("DOMContentLoaded", () => {
  const gameContainer = document.getElementById("gameContainer");

  // Verify container exists
  if (!gameContainer) {
    console.error("gameContainer element not found in the DOM.");
    return;
  }

  // Fetch games from API
  fetch(`${window.btp_config.BTP_API_URL}/api/game`)
    .then((response) => response.json())
    .then((data) => {
      // Assuming the response contains a 'games' array
      const popularGames = data;

      popularGames.forEach((game) => {
        const imageUrl = game.image_url
          ? `${window.btp_config.BTP_API_URL}/${game.image_url}`
          : "../assets/images/default_image.png";
        const card = document.createElement("div");
        card.className = "card"; // Matches the CSS class for Most Popular Games
        card.innerHTML = `
          <div class="game-overlay">
            <button class="batch-tag">${
              game.batch_name || "Batch Unknown"
            }</button>
            <div class="card-img-wrapper">
              <img src="${imageUrl}" alt="${game.title}" class="card-img">
            </div>
            <div class="card-info">
              <strong>${capitalizeWords(game.title)}</strong><br>
              <small>${capitalizeWords(game.developer_name)}</small>
            </div>
          </div>
        `;
        // Add click event listener for redirection
        card.addEventListener("click", () => {
          // Redirect to the game details page, passing the game ID as a query parameter
          window.location.href = `./pages/gamedetails.html?id=${game.id}`;
        });
        gameContainer.appendChild(card);
      });
    })
    .catch((error) => {
      console.error("Error fetching games data:", error);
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

  // Fetch games from API for New games section
  fetch(`${window.btp_config.BTP_API_URL}/api/game`)
    .then((response) => response.json())
    .then((data) => {
      const newGames = data.filter((game) => game.batch_name === "Bajra Sapiens");

      newGames.forEach((game) => {
        const imageUrl = game.image_url
          ? `${window.btp_config.BTP_API_URL}/${game.image_url}`
          : "../assets/images/default_image.png";
        const gameCard = document.createElement("div");
        gameCard.className = "game-container"; // Matches the CSS class for New Games
        gameCard.innerHTML = `
       <div class="game-overlay">
         <button class="batch-tag">${
           game.batch_name || "Batch Unknown"
         }</button>
         <div class="card-img-wrapper">
           <img src="${imageUrl}" alt="${game.title}" class="card-img">
         </div>
         <div class="game-info">
           <strong>${capitalizeWords(game.title)}</strong><br>
           <small>${capitalizeWords(game.developer_name)}</small>
         </div>
       </div>
     `;

        const basePath = window.location.pathname.includes("/pages/")
          ? ""
          : "pages/";

        // Add click event listener for redirection
        gameCard.addEventListener("click", () => {
          // Redirect to the game details page, passing the game ID as a query parameter
          window.location.href = `${basePath}gamedetails.html?id=${game.id}`;
        });

        gamesGrid.appendChild(gameCard);
      });
    })
    .catch((error) => {
      console.error("Error fetching games data:", error);
    });
});

// Recommended Games Section
document.addEventListener("DOMContentLoaded", () => {
  const isLoggedIn = !!localStorage.getItem("auth-token");
  const token = localStorage.getItem("auth-token");
  if (!isLoggedIn) return;
  document.querySelector(".recommended-games-section").style.display = "block";
  const gamesGrid = document.getElementById("recommended-gamesGrid");

  // Verify container exists
  if (!gamesGrid) {
    console.error("gamesGrid element not found in the DOM.");
    return;
  }

  fetch(`${window.btp_config.BTP_AI_API_URL}/recommended`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "auth-token": token,
    },
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        const idsPayload = { ids: data.recommended_games };

        // Send to another endpoint
        return fetch(`${window.btp_config.BTP_API_URL}/api/game/batch`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "auth-token": token,
          },
          body: JSON.stringify(idsPayload),
        });
      } else {
        throw new Error("Failed to get recommended games");
      }
    })
    .then((response) => response.json())
    .then((result) => {
      result.forEach((game) => {
        const imageUrl = game.image_url
          ? `${window.btp_config.BTP_API_URL}/${game.image_url}`
          : "../assets/images/default_image.png";
        const gameCard = document.createElement("div");
        gameCard.className = "game-container";
        gameCard.innerHTML = `
       <div class="game-overlay">
         <button class="batch-tag">${
           game.batch_name || "Batch Unknown"
         }</button>
         <div class="card-img-wrapper">
           <img src="${imageUrl}" alt="${game.title}" class="card-img">
         </div>
         <div class="game-info">
           <strong>${capitalizeWords(game.title)}</strong><br>
           <small>${capitalizeWords(game.developer_name)}</small>
         </div>
       </div>
     `;

        const basePath = window.location.pathname.includes("/pages/")
          ? ""
          : "pages/";

        gameCard.addEventListener("click", () => {
          window.location.href = `${basePath}gamedetails.html?id=${game.id}`;
        });

        gamesGrid.appendChild(gameCard);
      });
    })
    .catch((error) => {
      console.error("Error fetching games data:", error);
    });
});
