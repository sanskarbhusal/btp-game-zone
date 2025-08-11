(function () {
  "use strict";

  const editBtn = document.getElementById("editBtn");
  const saveBtn = document.getElementById("saveBtn");
  const inputs = document.querySelectorAll("#userForm input, #userForm select");
  const photoInput = document.getElementById("photo");
  const photoPreview = document.getElementById("photoPreview");
  const photoError = document.getElementById("photo_error");
  const photoUploadBox = document.getElementById("photoUploadBox");
  const photoUploadText = document.getElementById("photoUploadText");

  // Create or find message box for showing status
  let messageBox = document.getElementById("profile-message");
  if (!messageBox) {
    messageBox = document.createElement("div");
    messageBox.id = "profile-message";
    messageBox.className = "message";
    document
      .querySelector("#userForm")
      .insertBefore(messageBox, document.querySelector("#userForm").firstChild);
  }

  // Photo upload handling
  photoUploadBox.addEventListener("click", () => {
    photoInput.click();
  });

  photoInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 24 * 1024 * 1024) {
        // 24MB
        photoError.textContent = "Image size should not exceed 24MB.";
        photoInput.value = "";
        photoPreview.style.display = "none";
        photoUploadText.style.display = "block";
      } else {
        photoError.textContent = "";
        const reader = new FileReader();
        reader.onload = function (event) {
          photoPreview.src = event.target.result;
          photoPreview.style.display = "block";
          photoUploadText.style.display = "none";
        };
        reader.readAsDataURL(file);
      }
    }
  });

  // Fetch user details and populate form
  async function fetchUserDetails() {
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
        `${window.btp_config.BTP_API_URL}/api/user/getuser`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "auth-token": token,
          },
        }
      );

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to fetch user details");
      }

      const userData = await res.json();

      console.log(userData);
      const usernameInput = document.getElementById("username");
      if (userData.data.username) {
        usernameInput.value = userData.data.username;
      }
      const genderInput = document.getElementById("gender");
      if (userData.data.gender) {
        genderInput.value = userData.data.gender;
      }

      if (userData.data.date_of_birth) {
        const dob = new Date(userData.data.date_of_birth);
        document.getElementById("birthday").value = dob.getDate();
        document.getElementById("birthmonth").value = dob.getMonth() + 1;
        document.getElementById("birthyear").value = dob.getFullYear();
      }

      // Handle profile photo if exists
      const photoPreview = document.getElementById("photoPreview");
      if (userData.data.profile_picture) {
        photoPreview.src = userData.data.profile_picture;
        photoPreview.style.display = "block";
        document.getElementById("photoUploadText").style.display = "none";
      }
    } catch (err) {
      messageBox.textContent = err.message;
      messageBox.classList.add("error");
    }
  }

  // Save updated user data
  saveBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("auth-token");

    messageBox.textContent = "";
    messageBox.className = "message";

    if (!token) {
      messageBox.textContent = "You are not logged in.";
      messageBox.classList.add("error");
      return;
    }

    try {
      // Create FormData for multipart/form-data (to handle file upload)
      const formData = new FormData();

      let birthDay = "";
      let birthMonth = "";
      let birthYear = "";

      // Add all input values to formData
      inputs.forEach((input) => {
        const fieldName = input.name || input.id;

        if (fieldName === "birthday") birthDay = input.value;
        if (fieldName === "birthmonth") birthMonth = input.value;
        if (fieldName === "birthyear") birthYear = input.value;

        if (input.type === "file") {
          if (input.files[0]) {
            formData.append("image", input.files[0]);
          }
        } else if (
          !["birth-day", "birth-month", "birth-year"].includes(fieldName)
        ) {
          formData.append(fieldName, input.value);
        }
      });

      if (birthYear && birthMonth && birthDay) {
        const formattedDOB = `${birthYear}-${birthMonth.padStart(
          2,
          "0"
        )}-${birthDay.padStart(2, "0")}`;
        formData.append("date_of_birth", formattedDOB);
      }

      const res = await fetch(
        `${window.btp_config.BTP_API_URL}/api/user/update`,
        {
          method: "PUT",
          headers: {
            "auth-token": token,
          },
          body: formData,
        }
      );

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to update profile");
      }
      

      messageBox.textContent = "Profile updated successfully!";
      messageBox.classList.add("success");
      const modal = document.getElementById("modal");
      const modalContent = modal.querySelector(".modal__content");
      modal.classList.remove("active");
      modalContent.innerHTML = '';

      


      // Disable inputs and switch buttons back
      inputs.forEach((input) => {
        input.disabled = true;
      });
      photoUploadBox.style.pointerEvents = "none";
      photoUploadBox.style.opacity = "0.6";

      saveBtn.style.display = "none";
      editBtn.style.display = "inline-block";

      // Clear the message after 3 seconds
      setTimeout(() => {
        messageBox.textContent = "";
        messageBox.className = "message";
      }, 3000);
    } catch (err) {
      messageBox.textContent = err.message;
      messageBox.classList.add("error");
    }
  });
  fetchUserDetails();
})();
