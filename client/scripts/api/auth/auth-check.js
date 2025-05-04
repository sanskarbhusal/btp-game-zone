window.addEventListener("DOMContentLoaded", (event) => {
  const accessToken = localStorage.getItem("auth-token");
  const username = localStorage.getItem("username");
  const userId = localStorage.getItem("user-id");

  if (!accessToken || !username || !userId) {
    window.location.href = "/client/index.html";
  }
});
