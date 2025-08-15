const authToken = localStorage.getItem("auth-token");
const userId = localStorage.getItem("user-id");
document.addEventListener("DOMContentLoaded", () => {
  const API_URL = `${window.btp_config.BTP_API_URL}/api/game/favorite/${userId}`;

  fetch(API_URL, {
    method: "GET",
    headers: {
      "auth-token": authToken,
    },
  })
    .then(response => {
      if (!response.ok) {
        throw new Error("Failed to fetch favorite games");
      }
      return response.json();
    })
    .then(games => {
      const container = document.getElementById("gamesContainer");
      container.innerHTML = "";

      games.forEach(game => {
        const gameCard = document.createElement("div");
        gameCard.className = "game1";
        gameCard.style.backgroundImage = `url('${window.btp_config.BTP_API_URL}/${game.image_url}')`;

        gameCard.innerHTML = `
            <h3>${game.title}</h3>
            <p>${game.developer_name}</p>
          `;

        container.appendChild(gameCard);
        gameCard.addEventListener("click", () => {
          window.location.href = `${window.btp_config.FRONT_END_URL}/pages/gamedetails.html?id=${game.id}`;
        });
      });
    })
    .catch(error => {
      console.error("Error loading games:", error);
    });
});
