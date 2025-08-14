const fav_btn = document.getElementById("fav-btn-id");
const urlParams = new URLSearchParams(window.location.search);
const gameId = urlParams.get("id");
const authToken = localStorage.getItem("auth-token");
const userId = localStorage.getItem("user-id");
let is_fav = false;
const icon_btn = document.getElementById("favoriteBtn");

if (!authToken || !userId) {
  if (fav_btn) fav_btn.style.display = "none";
  if (icon_btn) icon_btn.style.display = "none";
} else {
  document.addEventListener("DOMContentLoaded", () => {
    if (gameId && userId) {
      checkIsFavorite(userId, gameId, authToken);
    } else {
      console.warn("Missing gameId or userId");
    }
  });
}

async function checkIsFavorite() {
  try {
    if (!window.btp_config?.BTP_API_URL) {
      console.error("BTP_API_URL is not defined in window.btp_config");
      return is_fav;
    }

    const response = await fetch(
      `${window.btp_config.BTP_API_URL}/api/game/favorite/status?user_id=${userId}&game_id=${gameId}`,
      {
        method: "GET",
        headers: {
          "auth-token": authToken,
        },
      }
    );

    if (!response.ok) {
      is_fav = false;
      console.log("Favorite status:", is_fav);
    } else {
      const data = await response.json().catch(() => {
        console.error("Invalid JSON response from server");
        return { is_fav: false };
      });
      is_fav = data.is_fav;
      console.log("Favorite status:", is_fav);
    }
  } catch (error) {
    console.error("Error checking favorite status:", error.message);
    is_fav = false;
    console.log("Favorite status:", is_fav);
  }
  // Update the button UI here
  const fav_btn = document.getElementById("fav-btn-id");

  if (is_fav && fav_btn) {
    const img = fav_btn.querySelector("img");

    if (img) {
      img.src = "../assets/icons/heart-filled.svg";
    }

    fav_btn.style.color = "red";
    fav_btn.textContent = "";

    // Add red heart + text again
    fav_btn.innerHTML = `
      <img src="../assets/icons/heart-filled.svg" alt="Favorite" />
      <span style="color: red;">Added to Favorites</span>
    `;
  } else {
    fav_btn.style.color = "black";
    fav_btn.innerHTML = `
      <img src="../assets/icons/Heart.svg" alt="Favorite" />
      <span>Add to Favorites</span>
    `;
  }
  // Update the icon-only button (favoriteBtn)

  const iconImg = icon_btn.querySelector("img");
  if (is_fav && icon_btn) {
    if (iconImg) {
      iconImg.src = "../assets/icons/heart-filled.svg";
    }
  } else {
    iconImg.src = "../assets/icons/Heart.svg";
  }

  return is_fav;
}
fav_btn.addEventListener("click", async () => {
  console.log("clcik");

  try {
    await fetch(
      `${window.btp_config.BTP_API_URL}/api/game/favorite/${gameId}`,
      {
        method: "POST",
        headers: {
          "auth-token": authToken,
        },
      }
    );
    is_fav = !is_fav;
    checkIsFavorite();
  } catch (error) {
    console.log(error);
  }
});
icon_btn.addEventListener("click", async () => {
  console.log("clcik");

  try {
    await fetch(
      `${window.btp_config.BTP_API_URL}/api/game/favorite/${gameId}`,
      {
        method: "POST",
        headers: {
          "auth-token": authToken,
        },
      }
    );
    is_fav = !is_fav;
    checkIsFavorite();
  } catch (error) {
    console.log(error);
  }
});
