const usernameInput = document.getElementById("username");
const birthdateInput = document.getElementById("birthdate");
const genderSelect = document.getElementById("gender");

const storedUsername = localStorage.getItem("username");
if (storedUsername) {
  usernameInput.value = storedUsername;
} else {
  usernameInput.value = "";
}

document.querySelector(".user__form").addEventListener("submit", function (e) {
  e.preventDefault();
  const username = usernameInput.value.trim();
  const birthdate = birthdateInput.value.trim();
  const gender = genderSelect.value;
  const userId = localStorage.getItem("user-id");

  if (!username || username.length < 5) {
    alert("Username is required and must be at least 5 characters long.");
    e.preventDefault();
    return;
  }

  if (birthdate) {
    const dateObj = new Date(birthdate);
    const currentDate = new Date();

    if (dateObj > currentDate) {
      alert("Birth date cannot be in the future.");
      e.preventDefault();
      return;
    }
  }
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
      console.log("Updated user data received:", data);

      if (data && data.username) {
        alert("Profile updated successfully.");
        localStorage.setItem("username", data.username);

        usernameInput.value = data.username;

        window.location.href = "/client/index.html";
      } else {
        alert("Failed to update profile.");
      }
    })
    .catch((error) => {
      console.error("Error updating profile:", error);
      alert("An error occurred. Please try again.");
    });
});
