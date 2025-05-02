// Redirect to homepage if already logged in
if (localStorage.getItem("auth-token")) {
  window.location.href = "/client/index.html"; // or your homepage
}

document.querySelector(".login__form").addEventListener("submit", function (e) {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    alert("Please fill in both email and password.");
    return;
  }

  // Email validation: Only emails with @bajratechnologies.com are allowed
  const emailRegex = /^[a-zA-Z0-9._%+-]+@bajratechnologies\.com$/;

  if (!emailRegex.test(email)) {
    alert(
      "Please enter a valid email address ending with @bajratechnologies.com."
    );
    return;
  }

  // Send POST request to backend API for login
  fetch("http://localhost:9000/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }), // Send email and password in the request body
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.token) {
        // Save the token to localStorage
        localStorage.setItem("auth-token", data.token);

        // Redirect to the homepage (or wherever you want after successful login)
        window.location.href = "/client/index.html"; // Change '/home' to your desired URL for the home page
      } else {
        alert(`Error: ${data.message}`);
      }
    })
    .catch((error) => {
      console.error("Error during login:", error);
      alert("An error occurred. Please try again.");
    });
});
