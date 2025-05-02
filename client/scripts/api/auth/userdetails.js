const usernameInput = document.getElementById("username");
const birthdateInput = document.getElementById("birthdate");
const genderSelect = document.getElementById("gender");

const storedUsername = localStorage.getItem("username");
if (storedUsername) {
  usernameInput.value = storedUsername;
}

document.querySelector(".user__form").addEventListener("submit", function (e) {
  const username = usernameInput.value.trim();
  const birthdate = birthdateInput.value.trim();
  const gender = genderSelect.value;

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

  localStorage.setItem("username", username);
});
