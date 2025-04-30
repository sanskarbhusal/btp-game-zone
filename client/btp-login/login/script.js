document.querySelector(".login__form").addEventListener("submit", function (e) {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    alert("Please fill in both email and password.");
    return;
  }

  const mockResponse = {
    status: 200,
    token: "token rakhne thau",
    message: "Sign up successful!",
  };

  alert(`${mockResponse.message}\n\n
        Token: ${mockResponse.token}`);
});
