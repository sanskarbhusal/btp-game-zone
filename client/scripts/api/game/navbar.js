const loginButton = document.getElementById("login-button");
const profileSection = document.getElementById("profile-section");
const profileIcon = document.getElementById("profile-icon");
const overlay = document.getElementById("overlay");
const signOutButton = document.getElementById("signout-button");

const profileName = document.getElementById("profile-name");
const profileEmail = document.getElementById("profile-email");

function updateUI() {
  const token = localStorage.getItem("auth-token");
  const username = localStorage.getItem("username");
  const email = localStorage.getItem("email");
  if (token) {
    loginButton.style.display = "none";
    profileSection.style.display = "flex";

    if (username) {
      profileName.textContent = username;
    }

    if (email) {
      profileEmail.textContent = email;
    }
  } else {
    loginButton.style.display = "block";
    profileSection.style.display = "none";
  }
}

loginButton.addEventListener("click", () => {
  window.location.href = "/client/pages/login.html";
});

profileIcon.addEventListener("click", () => {
  overlay.classList.toggle("active");
});

window.addEventListener("click", (e) => {
  if (!overlay.contains(e.target) && !profileIcon.contains(e.target)) {
    overlay.classList.remove("active");
  }
});

signOutButton.addEventListener("click", () => {
  localStorage.removeItem("auth-token");
  localStorage.removeItem("email");
  localStorage.removeItem("username");
  localStorage.removeItem("user-id");
  window.location.href = "/client/index.html";
});

updateUI(); // Initialize UI based on login state

const syncButton = document.getElementById("sync-manifest");

syncButton.addEventListener("click", async () => {
  try {
    const response = await fetch(
      `${window.btp_config.BTP_API_URL}/api/game/sync/games/`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    if (!response.ok) {
      throw new Error(`Server responded with status ${response.status}`);
    }

    const result = await response.json();
    alert(result.detail || "Sync completed successfully.");
  } catch (error) {
    console.error("Sync failed:", error);
    alert("Failed to sync games. Please try again.");
  }
});
