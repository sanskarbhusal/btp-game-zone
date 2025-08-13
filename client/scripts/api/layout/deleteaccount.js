const deleteBtn = document.getElementById("delete-btn");
const cancelBtn = document.getElementById("cancel-btn");

// Create or find message box for showing status
let messageBox = document.getElementById("delete-message");

cancelBtn.addEventListener("click", () => {
  document.querySelector(".delete-modal").style.display = "none";
  const modal = document.getElementById("modal");
  const modalContent = modal.querySelector(".modal__content");
  modal.classList.remove("active");
  modalContent.innerHTML = "";
});

deleteBtn.addEventListener("click", async () => {
  const token = localStorage.getItem("auth-token");

  messageBox.textContent = "";
  messageBox.className = "message";

  if (!token) {
    messageBox.textContent = "You are not logged in.";
    messageBox.classList.add("error");
    return;
  }

  try {
    const res = await fetch(
      `${window.btp_config.BTP_API_URL}/api/user/delete`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "auth-token": token,
        },
      }
    );

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || "Failed to delete account");
    }

    messageBox.textContent = "Your account has been deleted successfully.";
    messageBox.classList.add("success");

    setTimeout(() => {
      localStorage.removeItem("auth-token");
      window.location.href = "login.html";
    }, 2000);
  } catch (err) {
    messageBox.textContent = err.message;
    messageBox.classList.add("error");
  }
});
