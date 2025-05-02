document.querySelector(".user__form").addEventListener("submit", function (e) {
  const email = document.getElementById("username").value.trim();
  const birthdate = document.getElementById("birthdate").value.trim();

  const gender = document.getElementById("gender").value;

  if (!email.includes("@") || !email.includes(".")) {
    alert("Please enter a valid email address.");
    e.preventDefault();
    return;
  }

  if (!birthdate) {
    alert("Please enter your birth date.");
    e.preventDefault();
    return;
  }

  const dateObj = new Date(birthdate);
  const currentDate = new Date();

  if (dateObj > currentDate) {
    alert("Birth date cannot be in the future.");
    e.preventDefault();
    return;
  }

  if (!gender) {
    alert("Please select your gender.");
    e.preventDefault();
    return;
  }
});
