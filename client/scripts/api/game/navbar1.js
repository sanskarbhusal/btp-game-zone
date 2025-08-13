const loginButton = document.getElementById("login-button");
const profileSection = document.getElementById("profile-section");
const profileIcon = document.getElementById("profile-icon");
const overlay = document.getElementById("overlay");
const signOutButton = document.getElementById("signout-button");

const profileName = document.getElementById("profile-name");
const profileEmail = document.getElementById("profile-email");

async function updateUI() {
  const token = localStorage.getItem("auth-token");
  if (!token) {
    loginButton.style.display = "block";
    profileSection.style.display = "none";
    return;
  }

  loginButton.style.display = "none";
  profileSection.style.display = "flex";

  try {
    const userId = localStorage.getItem("user-id");
    const response = await fetch(
      `${window.btp_config.BTP_API_URL}/api/auth/user/${userId}`,
      {
        headers: {
          "auth-token": token,
        },
      }
    );
    if (!response.ok) throw new Error("Failed to fetch user info");

    const data = await response.json();

    profileName.textContent =
      data.user.username || localStorage.getItem("username") || "";
    profileEmail.textContent =
      data.user.email || localStorage.getItem("email") || "";

    // Optionally update localStorage to keep in sync
    localStorage.setItem("username", data.user.username);
    localStorage.setItem("email", data.user.email);
  } catch (err) {
    console.error(err);
    // fallback to localStorage if fetch fails
    profileName.textContent = localStorage.getItem("username") || "";
    profileEmail.textContent = localStorage.getItem("email") || "";
  }
}

loginButton.addEventListener("click", () => {
  window.location.href = "../pages/login.html";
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
  window.location.href = "../index.html";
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
