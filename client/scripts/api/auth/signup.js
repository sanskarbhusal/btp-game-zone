// Redirect to homepage if already logged in
if (localStorage.getItem("auth-token")) {
  window.location.href = "/client/index.html"; // or your homepage
}

document
  .querySelector(".signup__form")
  .addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const checkbox = document.getElementById("terms");

    const emailRegex = /^[a-zA-Z0-9._%+-]+@bajratechnologies\.com$/;

    if (!email || !emailRegex.test(email)) {
      alert(
        "Please enter a valid email address ending with @bajratechnologies.com."
      );
      return;
    }

    if (!email || !password) {
      alert("Please fill in both email and password.");
      return;
    }

    if (!checkbox.checked) {
      alert("Please accept the Terms & Conditions and Privacy Policy.");
      return;
    }

    // Create the user data object
    const userData = {
      email,
      password,
      username: email.split("@")[0], // You can change this to capture a username field if needed
    };

    // Send POST request to backend
    fetch("http://localhost:9000/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.token) {
          localStorage.setItem("auth-token", data.token);
          localStorage.setItem("username", userData.username);
          localStorage.setItem("email", email);
          window.location.href = "/client/pages/userdetails.html";
        } else {
          alert(`Error: ${data.message}`);
        }
      })
      .catch((error) => {
        console.error("Error during sign up:", error);
        alert("An error occurred. Please try again.");
      });
  });
