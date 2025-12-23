const loginButton = document.getElementById("login-button");
const profileSection = document.getElementById("profile-section");
const profileIcon = document.getElementById("profile-icon");
const overlay = document.getElementById("overlay");
const signOutButton = document.getElementById("signout-button");
const accountSettings = document.getElementById("account-settings-page");
const analyticsPage = document.getElementById("analytics-page");

const profileName = document.getElementById("profile-name");
const profileEmail = document.getElementById("profile-email");

const profileImage = document.getElementById("profile-icon");
const profileInfoImage = document.getElementById("profile-info-icon");
const details = document.getElementsByClassName("details")[0];

async function updateUI() {
  const token = localStorage.getItem("auth-token");
  const username = localStorage.getItem("username");
  const email = localStorage.getItem("email");
  if (token) {
    console.log(token);
    await addProfileImage();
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

const basePath = window.location.pathname.includes("/pages/") ? "" : "pages/";
loginButton.addEventListener("click", () => {
  window.location.href = `${basePath}login.html`;
});

profileIcon.addEventListener("click", () => {
  overlay.classList.toggle("active");
});

window.addEventListener("click", (e) => {
  if (!overlay.contains(e.target) && !profileIcon.contains(e.target)) {
    overlay.classList.remove("active");
  }
});

accountSettings.addEventListener("click", () => {
  window.location.href = `${basePath}account.html`;
});

analyticsPage.addEventListener("click", () => {
  window.location.href = `${basePath}analytics.html`;
});

signOutButton.addEventListener("click", () => {
  localStorage.removeItem("auth-token");
  localStorage.removeItem("email");
  localStorage.removeItem("username");
  localStorage.removeItem("user-id");

  const isInPages = window.location.pathname.includes("/pages/");
  window.location.href = isInPages ? "../index.html" : "./index.html";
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

async function addProfileImage() {
  userID = localStorage.getItem("user-id");
  fetch(`${window.btp_config.BTP_API_URL}/api/auth/user/${userID}`, {
    method: "GET",
  })
    .then((response) => response.json())
    .then((data) => {
      if (data) {
        const base64String = data.user.profile_picture;
        const mimeType = data.user.profile_picture_type;
        const imageSrc = `data:${mimeType};base64,${base64String}`;
        profileImage.src = imageSrc;
        profileInfoImage.src = imageSrc;

        profileName.textContent = data.user.username;
        profileEmail.textContent = data.user.email;

        localStorage.setItem("username", data.user.username);
        localStorage.setItem("email", data.user.email);
      } else {
        console.error("No data found:", error);
      }
    })
    .catch((error) => {
      console.error("Error during sign up:", error);
    });
}

details.addEventListener("click", () => {
  const basePath = window.location.pathname.includes("/pages/") ? "" : "pages/";
  window.location.href = `${basePath}profile.html`;
});
