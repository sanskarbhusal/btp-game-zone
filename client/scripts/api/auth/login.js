if (localStorage.getItem("auth-token")) {
  window.location.href = "/client/index.html";
}

document.querySelector(".login__form").addEventListener("submit", function (e) {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    alert("Please fill in both email and password.");
    return;
  }

  const emailRegex = /^[a-zA-Z0-9._%+-]+@bajratechnologies\.com$/;

  if (!emailRegex.test(email)) {
    alert(
      "Please enter a valid email address ending with @bajratechnologies.com."
    );
    return;
  }

  fetch(`${window.btp_config.BTP_API_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.token) {
        localStorage.setItem("auth-token", data.token);
        localStorage.setItem("username", data.user.username);
        localStorage.setItem("email", email);
        localStorage.setItem("user-id", data.user.id);
        window.location.href = "/client/index.html";
        console.log(data);
      } else {
        alert(`Error: ${data.message}`);
      }
    })
    .catch((error) => {
      console.error("Error during login:", error);
      alert("An error occurred. Please try again.");
    });
});
