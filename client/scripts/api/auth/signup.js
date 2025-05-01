

document.querySelector(".signup__form").addEventListener("submit", function (e) {
    e.preventDefault();
  
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const checkbox = document.getElementById("terms");
  
    if (!email || !password) {
      alert("Please fill in both email and password.");
      return;
    }
  
    if (!checkbox.checked) {
      alert("Please accept the Terms & Conditions and Privacy Policy.");
      return;
    }
  
    const mockResponse = {
      status: 200,
      token: "token rakhne thau",
      message: "Sign up successful!",
    };
  
    alert(`${mockResponse.message}\n\nToken: ${mockResponse.token}`);
  });



  