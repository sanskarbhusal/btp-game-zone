document.addEventListener("DOMContentLoaded", function () {
  const usernameInput = document.getElementById("username");
  const birthdateInput = document.getElementById("birthdate");
  const genderSelect = document.getElementById("gender");

  const usernameError = document.getElementById("userdetails_username_error");
  const birthdateError = document.getElementById("userdetails_birthdate_error");

  const storedUsername = localStorage.getItem("username");
  if (storedUsername) {
    usernameInput.value = storedUsername;
  } else {
    usernameInput.value = "";
  }

  document
    .querySelector(".user__form")
    .addEventListener("submit", function (e) {
      e.preventDefault();

      // Clear previous error messages
      usernameError.textContent = "";
      birthdateError.textContent = "";
      usernameError.style.display = "none";
      birthdateError.style.display = "none";
      usernameInput.classList.remove("invalid");
      birthdateInput.classList.remove("invalid");

      const username = usernameInput.value.trim();
      const birthdate = birthdateInput.value.trim();
      const gender = genderSelect.value;
      const userId = localStorage.getItem("user-id");

      let isValid = true;

      // Username Validation
      if (!username || username.length < 5) {
        usernameError.textContent =
          "Username is required and must be at least 5 characters long.";
        usernameError.style.display = "block";
        usernameInput.classList.add("invalid");
        isValid = false;
      }

      // Birthdate Validation
      if (birthdate) {
        const dateObj = new Date(birthdate);
        const currentDate = new Date();

        if (dateObj > currentDate) {
          birthdateError.textContent = "Birth date cannot be in the future.";
          birthdateError.style.display = "block";
          birthdateInput.classList.add("invalid");
          isValid = false;
        }
      }

      if (!isValid) return; // Stop if there are any validation errors

      const updatedUserData = {
        username,
        date_of_birth: birthdate || null,
        gender: gender.toLowerCase(),
      };

      fetch(`${window.btp_config.BTP_API_URL}/api/user/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "auth-token": localStorage.getItem("auth-token"),
        },
        body: JSON.stringify(updatedUserData),
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.statusText}`);
          }
          return response.json();
        })
        .then((data) => {
          console.log("Response data:", data);

          if (data && data.username) {
            Console.log("Profile updated successfully.");
            localStorage.setItem("username", data.username);
            usernameInput.value = data.username;
            window.location.href = "/client/index.html";
          } else {
            Console.log("Failed to update profile.");
          }
        })
        .catch((error) => {
          console.error("Error updating profile:", error);
          console.log("An error occurred. Please try again.");
        });
    });
});
