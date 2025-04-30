let isLoggedIn = false; // Toggle this to simulate login/logout

const loginButton = document.getElementById("login-button");
const profileSection = document.getElementById("profile-section");
const profileIcon = document.getElementById("profile-icon");
const overlay = document.getElementById("overlay");

function updateUI() {
  if (isLoggedIn) {
    loginButton.style.display = "none";
    profileSection.style.display = "flex";
  } else {
    loginButton.style.display = "block";
    profileSection.style.display = "none";
  }
}

loginButton.addEventListener("click", () => {
  isLoggedIn = true; // Simulate login
  updateUI();
});

profileIcon.addEventListener("click", () => {
  overlay.classList.toggle("active");
});

window.addEventListener("click", (e) => {
  if (!overlay.contains(e.target) && !profileIcon.contains(e.target)) {
    overlay.classList.remove("active");
  }
});

updateUI(); // Initialize UI based on login state
