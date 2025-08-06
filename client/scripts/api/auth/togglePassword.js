document.addEventListener("DOMContentLoaded", () => {
  const passwordInput = document.getElementById("password");
  const togglePassword = document.getElementById("toggle-password");

  if (passwordInput && togglePassword) {
    let isPasswordVisible = false;

    togglePassword.addEventListener("click", () => {
      isPasswordVisible = !isPasswordVisible;
      passwordInput.type = isPasswordVisible ? "text" : "password";

      togglePassword.src = isPasswordVisible
        ? "../assets/icons/EyeOff.png"
        : "../assets/icons/Eye.svg";

      togglePassword.alt = isPasswordVisible
        ? "Hide Password"
        : "Show Password";
    });
  }
});
