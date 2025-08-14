function cleanup() {
  // Remove existing event listeners
  const existingForm = document.getElementById("passwordForm");
  if (existingForm) {
    existingForm.removeEventListener("submit", handleFormSubmit);
  }
}

const form = document.getElementById("passwordForm");

let hasPassword = true;

async function checkPasswordStatus() {
  try {
    const res = await fetch(
      `${window.btp_config.BTP_API_URL}/api/user/pwdstatus`,
      {
        headers: {
          "auth-token": localStorage.getItem("auth-token"),
        },
      }
    );
async function checkPasswordStatus() {
  try {
    const res = await fetch(
      `${window.btp_config.BTP_API_URL}/api/user/pwdstatus`,
      {
        headers: {
          "auth-token": localStorage.getItem("auth-token"),
        },
      }
    );

    const data = await res.json();
    hasPassword = data.hasPassword;
    const data = await res.json();
    hasPassword = data.hasPassword;

    const currentPasswordGroup = document.getElementById(
      "currentPasswordGroup"
    );
    const formTitle = document.getElementById("formTitle");
    const submitButton = document.getElementById("submitButton");
    const currentPasswordGroup = document.getElementById(
      "currentPasswordGroup"
    );
    const formTitle = document.getElementById("formTitle");
    const submitButton = document.getElementById("submitButton");

    if (!hasPassword) {
      currentPasswordGroup.style.display = "none";
      formTitle.textContent = "Set Password";
      submitButton.textContent = "Set Password";
    }
  } catch (err) {
    console.error("failed to fetch password status:", err);
  }
}
    if (!hasPassword) {
      currentPasswordGroup.style.display = "none";
      formTitle.textContent = "Set Password";
      submitButton.textContent = "Set Password";
    }
  } catch (err) {
    console.error("failed to fetch password status:", err);
  }
}

window.initPasswordForm = function () {
  cleanup();
  hasPassword = true;
  checkPasswordStatus();

  const form = document.getElementById("passwordForm");
  if (form) {
    form.addEventListener("submit", handleFormSubmit);
  }
};

window.initPasswordForm = function () {
  cleanup();
  hasPassword = true;
  checkPasswordStatus();

  const form = document.getElementById("passwordForm");
  if (form) {
    form.addEventListener("submit", handleFormSubmit);
  }
  attachTogglePasswordListeners();
};

window.cleanupPasswordForm = function () {
  cleanup();
};
window.cleanupPasswordForm = function () {
  cleanup();
};

// form.addEventListener("submit", async(e)=>{
async function handleFormSubmit(e) {
  e.preventDefault();
  clearErrors();
  e.preventDefault();
  clearErrors();

  const oldpwd = document.getElementById("currentPassword").value.trim();
  const newpwd = document.getElementById("newPassword").value.trim();
  const confirmpwd = document.getElementById("confirmPassword").value.trim();
  const oldpwd = document.getElementById("currentPassword").value.trim();
  const newpwd = document.getElementById("newPassword").value.trim();
  const confirmpwd = document.getElementById("confirmPassword").value.trim();

  let hasError = false;
  let hasError = false;

  if (hasPassword && !oldpwd) {
    setError("currentPassword_error", "Current password is required");
    hasError = true;
  }
  if (hasPassword && !oldpwd) {
    setError("currentPassword_error", "Current password is required");
    hasError = true;
  }

    if(!newpwd){
        setError("newPassword_error", "New password is required");
        hasError=true;
    }else {
        const pwdRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
        if(!pwdRegex.test(newpwd)){
        setError(
            "newPassword_error", 
            "Password must be at least 8 characters and include 1 uppercase letter, 1 number, and 1 special character"
        );
        hasError = true;
    }
    }

  if (!confirmpwd) {
    setError("confirmPassword_error", "Confirm password is required");
    console.log("confirm password is required");
    hasError = true;
  } else if (newpwd !== confirmpwd) {
    setError("confirmPassword_error", "Passwords do not match");
    hasError = true;
  }

  if (hasError) return;
  if (hasError) return;

  try {
    const apiUrl = hasPassword
      ? `${window.btp_config.BTP_API_URL}/api/user/updatepwd`
      : `${window.btp_config.BTP_API_URL}/api/user/setpwd`;

    const bodyData = hasPassword ? { oldpwd, newpwd } : { newpwd };
  try {
    const apiUrl = hasPassword
      ? `${window.btp_config.BTP_API_URL}/api/user/updatepwd`
      : `${window.btp_config.BTP_API_URL}/api/user/setpwd`;

    const bodyData = hasPassword ? { oldpwd, newpwd } : { newpwd };

    const response = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "auth-token": localStorage.getItem("auth-token"),
      },
      body: JSON.stringify(bodyData),
    });
    const response = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "auth-token": localStorage.getItem("auth-token"),
      },
      body: JSON.stringify(bodyData),
    });

    const data = await response.json();
    const data = await response.json();

    if (response.ok) {
      alert(data.message || "Password updated successfully.");
      form.reset();
      hasPassword = true;
      await checkPasswordStatus();
      if (typeof closeModal === "function") {
        closeModal();
      } else {
        const closeButton = document.querySelector(".modal__close");
        if (closeButton) {
          closeButton.click();
        }
      }
    } else {
      // Show API error
      if (data.field && data.message) {
        switch (data.field) {
          case "oldpwd":
            setError("currentPassword_error", data.message);
            break;
          case "newpwd":
            setError("newPassword_error", data.message);
            break;
          case "confirmpwd":
            setError("confirmPassword_error", data.message);
            break;
          default:
            setError("currentPassword_error", data.message);
        }
      } else if (data.message) {
        setError("currentPassword_error", data.message);
      }
    }
  } catch (error) {
    console.error("Error updating password:", error);
    alert("An error occurred while updating the password. Please try again.");
  }
}

function setError(id, message) {
  const el = document.getElementById(id);
  console.log("seeting error");
  if (el) {
    el.textContent = message;
    el.style.display = message ? "block" : "none";
  }
function setError(id, message) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = message;
    el.style.display = message ? "block" : "none";
  }
}

function clearErrors() {
  setError("currentPassword_error", "");
  setError("newPassword_error", "");
  setError("confirmPassword_error", "");
function clearErrors() {
  setError("currentPassword_error", "");
  setError("newPassword_error", "");
  setError("confirmPassword_error", "");
}

function attachTogglePasswordListeners() {
  document.querySelectorAll(".toggle-password").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();

      const targetId = btn.getAttribute("data-target");
      const input = document.getElementById(targetId);
      const img = btn.querySelector("img");

      if (input.type === "password") {
        input.type = "text";
        img.src = "../assets/icons/EyeOff.png";
      } else {
        input.type = "password";
        img.src = "../assets/icons/Eye.svg";
      }
    });
  });
}
