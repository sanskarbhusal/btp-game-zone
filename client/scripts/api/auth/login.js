if (localStorage.getItem("auth-token")) {
  window.location.href = "../index.html";
}

document.querySelector(".login__form").addEventListener("submit", function (e) {
  e.preventDefault();

  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const emailError = document.getElementById("email-error");
  const passwordError = document.getElementById("password-error");

  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  let isValid = true;

  // Reset all messages and styles
  emailError.textContent = "";
  passwordError.textContent = "";
  emailError.style.display = "none";
  passwordError.style.display = "none";
  emailInput.classList.remove("invalid", "valid");
  passwordInput.classList.remove("invalid", "valid");

  const emailRegex = /^[a-zA-Z0-9._%+-]+@bajratechnologies\.com$/;

  // Validate Email
  if (!email) {
    emailError.textContent = "Email is required.";
    emailError.style.display = "block";
    emailInput.classList.add("invalid");
    isValid = false;
  } else if (!emailRegex.test(email)) {
    emailError.textContent =
      "Please enter a valid email ending with @bajratechnologies.com.";
    emailError.style.display = "block";
    emailInput.classList.add("invalid");
    isValid = false;
  } else {
    emailInput.classList.add("valid");
  }

  // Validate Password
  if (!password) {
    passwordError.textContent = "Password is required.";
    passwordError.style.display = "block";
    passwordInput.classList.add("invalid");
    isValid = false;
  } else {
    passwordInput.classList.add("valid");
  }

  if (!isValid) return;

  // If valid, proceed to login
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
        window.location.href = "../index.html";
      } else {
        // Inline error from backend
        const errorMessage = data.message?.toLowerCase() || "";

        if (errorMessage.includes("email")) {
          emailError.textContent = data.message;
          emailError.style.display = "block";
          emailInput.classList.add("invalid");
        } else if (errorMessage.includes("password")) {
          passwordError.textContent = data.message;
          passwordError.style.display = "block";
          passwordInput.classList.add("invalid");
        } else {
          // General error
          passwordError.textContent = data.message || "Login failed.";
          passwordError.style.display = "block";
        }
      }
    })
    .catch((error) => {
      console.error("Error during login:", error);
      passwordError.textContent = "An error occurred. Please try again.";
      passwordError.style.display = "block";
      passwordInput.classList.add("invalid");
    });
});
