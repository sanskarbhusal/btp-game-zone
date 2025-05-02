const loginButton = document.getElementById("login-button");
const profileSection = document.getElementById("profile-section");
const profileIcon = document.getElementById("profile-icon");
const overlay = document.getElementById("overlay");
const signOutButton = document.getElementById("signout-button");

function updateUI() {
  const token = localStorage.getItem("auth-token");
  if (token) {
    loginButton.style.display = "none";
    profileSection.style.display = "flex";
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
  window.location.href = "/client/index.html";
});

updateUI(); // Initialize UI based on login state
