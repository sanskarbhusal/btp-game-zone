if (localStorage.getItem("auth-token")) {
  window.location.href = "../index.html";
}

let image = null;

const profileImageInput = document.getElementById("profileImage");
const imagePreviewBox = document.getElementById("imagePreview");
const imagePreviewImage = imagePreviewBox.querySelector(
  ".signup-image-preview__image"
);
const imagePreviewDefaultText = imagePreviewBox.querySelector(
  ".signup-image-preview__default-text"
);

profileImageInput.style.display = "none";
imagePreviewBox.style.cursor = "pointer";

imagePreviewBox.addEventListener("click", () => {
  profileImageInput.click();
});

profileImageInput.addEventListener("change", function () {
  const file = this.files[0];

  if (
    file &&
    (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024)
  ) {
    alert("Please select a valid image under 10MB.");
    this.value = "";
    image = null;
    imagePreviewImage.setAttribute("src", "");
    imagePreviewImage.style.display = "none";
    imagePreviewDefaultText.style.display = "block";
    return;
  }

  if (file) {
    image = file;

    const reader = new FileReader();

    reader.addEventListener("load", function () {
      imagePreviewImage.setAttribute("src", this.result);
      imagePreviewImage.style.display = "block";
      imagePreviewDefaultText.style.display = "none";
    });

    reader.readAsDataURL(file);
  } else {
    image = null;
    imagePreviewImage.setAttribute("src", "");
    imagePreviewImage.style.display = "none";
    imagePreviewDefaultText.style.display = "block";
  }
});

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
    const imageError = document.getElementById("signup-image-error");

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    // Clear previous errors
    emailError.textContent = "";
    passwordError.textContent = "";
    termsError.textContent = "";
    imageError.textContent = "";

    emailError.style.display = "none";
    passwordError.style.display = "none";
    termsError.style.display = "none";
    imageError.style.display = "none";
    emailInput.classList.remove("invalid");
    passwordInput.classList.remove("invalid");

    let valid = true;

    const emailRegex = /^[a-zA-Z0-9._%+-]+@bajratechnologies\.com$/;
    const pwdRegex =
      /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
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
    } else if (!pwdRegex.test(password)) {
      passwordError.textContent =
        "Password must be at least 8 characters and include 1 uppercase letter, 1 number, and 1 special character";
      passwordError.style.display = "block";
      passwordInput.classList.add("invalid");
      valid = false;
    }

    if (!checkbox.checked) {
      termsError.textContent = "You must accept the Terms & Privacy Policy.";
      termsError.style.display = "block";
      valid = false;
    }
    if (!image) {
      imageError.textContent = "Profile image is required.";
      imageError.style.display = "block";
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
      .then((response) => response.json())
      .then((data) => {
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
      .catch((error) => {
        console.error("Error during sign up:", error);
        emailError.textContent = "An error occurred. Please try again.";
        emailError.style.display = "block";
      });
  });
