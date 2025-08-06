if (localStorage.getItem("auth-token")) {
  window.location.href = "../index.html";
}

document
  .querySelector(".signup__form")
  .addEventListener("submit", function (e) {
    e.preventDefault();

    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const checkbox = document.getElementById("terms");

    const emailError = document.getElementById("signup-email-error");
    const passwordError = document.getElementById("signup-password-error");
    const termsError = document.getElementById("signup-terms-error");

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    // Clear previous errors
    emailError.textContent = "";
    passwordError.textContent = "";
    termsError.textContent = "";
    emailError.style.display = "none";
    passwordError.style.display = "none";
    termsError.style.display = "none";
    emailInput.classList.remove("invalid");
    passwordInput.classList.remove("invalid");

    let valid = true;

    const emailRegex = /^[a-zA-Z0-9._%+-]+@bajratechnologies\.com$/;
    if (!email) {
      emailError.textContent = "Email is required.";
      emailError.style.display = "block";
      emailInput.classList.add("invalid");
      valid = false;
    } else if (!emailRegex.test(email)) {
      emailError.textContent =
        "Please enter a valid email ending with @bajratechnologies.com.";
      emailError.style.display = "block";
      emailInput.classList.add("invalid");
      valid = false;
    } else {
      emailInput.classList.add("valid");
    }

    if (!password) {
      passwordError.textContent = "Password cannot be empty.";
      passwordError.style.display = "block";
      passwordInput.classList.add("invalid");
      valid = false;
    }

    if (!checkbox.checked) {
      termsError.textContent = "You must accept the Terms & Privacy Policy.";
      termsError.style.display = "block";
      valid = false;
    }

    if (!valid) return;

    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);
    formData.append("username", email.split("@")[0]);
    formData.append("image", image);

    fetch(`${window.btp_config.BTP_API_URL}/api/auth/signup`, {
      method: "POST",
      body: formData,
    })
      .then(response => response.json())
      .then(data => {
        if (data.token) {
          localStorage.setItem("auth-token", data.token);
          localStorage.setItem("username", email.split("@")[0]);
          localStorage.setItem("email", email);
          localStorage.setItem("user-id", data.user.id);
          window.location.href = "../pages/userdetails.html";
        } else {
          emailError.textContent = data.message || "Signup failed.";
          emailError.style.display = "block";
        }
      })
      .catch(error => {
        console.error("Error during sign up:", error);
        emailError.textContent = "An error occurred. Please try again.";
        emailError.style.display = "block";
      });
  });
