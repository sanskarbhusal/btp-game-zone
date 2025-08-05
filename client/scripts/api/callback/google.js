function getUrlParameter(name) {
  name = name.replace(/[\[]/, "\\[").replace(/[\]]/, "\\]");
  const regex = new RegExp("[\\?&]" + name + "=([^&#]*)");
  const results = regex.exec(location.search);
  return results === null
    ? ""
    : decodeURIComponent(results[1].replace(/\+/g, " "));
}
function handleOAuthCallback() {
  const authStatus = getUrlParameter("auth");

  if (authStatus === "success") {
    const token = getUrlParameter("token");
    const username = getUrlParameter("username");
    const email = getUrlParameter("email");
    const userId = getUrlParameter("userId");

    if (token && username && email && userId) {
      localStorage.setItem("auth-token", token);
      localStorage.setItem("username", username);
      localStorage.setItem("email", email);
      localStorage.setItem("user-id", userId);
      const cleanUrl =
        window.location.protocol +
        "//" +
        window.location.host +
        window.location.pathname;
      window.history.replaceState({}, document.title, cleanUrl);
      window.location.reload();
    }
  }
}

function showLoginSuccess() {
  const username = localStorage.getItem("username");
  updateUIForLoggedInUser();
}
function updateUIForLoggedInUser() {
  const token = localStorage.getItem("auth-token");
  const username = localStorage.getItem("username");

  if (token && username) {
    console.log(`User ${username} is logged in`);
  }
}

function checkAuthStatus() {
  const token = localStorage.getItem("auth-token");

  if (token) {
    updateUIForLoggedInUser();
  }
}
document.addEventListener("DOMContentLoaded", function () {
  handleOAuthCallback();
  checkAuthStatus();
});
