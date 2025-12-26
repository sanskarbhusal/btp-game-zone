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

  //error message
  const messageBox = document.getElementById("error-message");

  // Photo upload handling
  photoUploadBox.addEventListener("click", () => {
    photoInput.click();
  });

  let existingProfilePicture = "";
  let existingProfilePictureName = "";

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

    // Clear previous messages
    messageBox.style.display = "none";

    if (!token) {
      showMessage("You are not logged in.", "error");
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
        if (res.status == 401) {
          localStorage.removeItem("auth-token");
          localStorage.removeItem("email");
          localStorage.removeItem("username");
          localStorage.removeItem("user-id");
          window.location.href = ("../pages/login")
        }
        throw new Error(errorData.message || "Failed to fetch user details");
      }
      const userData = await res.json();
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

      if (userData.data.profile_picture) {
        existingProfilePicture = userData.data.profile_picture;
        existingProfilePictureName = existingProfilePicture.split("/").pop();
        photoPreview.src = existingProfilePicture;
        photoPreview.style.display = "block";
        photoUploadText.style.display = "none";
      }
    } catch (err) {
      showMessage(err.message, "error");
    }
  }

  // Save updated user data
  saveBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("auth-token");

    // Clear previous messages
    messageBox.style.display = "none";
    // Username validation
    const usernameInput = document.getElementById("username");
    const usernameError = document.getElementById("userdetails_username_error");
    usernameError.textContent = ""; // clear old error
    if (usernameInput.value.trim() === "") {
      usernameError.textContent = "Username is required";
      usernameError.style.display = "block";
      return; // stop execution if invalid
    }

    if (!token) {
      showMessage("You are not logged in.", "error");
      return;
    }

    const dateError = document.getElementById("userdetails_birthdate_error");
    dateError.textContent = "";
    dateError.style.display = "none";

    const birthYearVal = document.getElementById("birthyear").value;
    const birthMonthVal = document.getElementById("birthmonth").value;
    const birthDayVal = document.getElementById("birthday").value;

    if (birthYearVal && birthMonthVal && birthDayVal) {
      const year = parseInt(birthYearVal);
      const month = parseInt(birthMonthVal) - 1;
      const day = parseInt(birthDayVal);

      const selectedDate = new Date(year, month, day);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const isValidDate = selectedDate.getFullYear() === year &&
        selectedDate.getMonth() === month &&
        selectedDate.getDate() === day;

      if (!isValidDate) {
        dateError.textContent = "Please enter a valid calendar date.";
        dateError.style.display = "block";
        return;
      }

      if (selectedDate >= today) {
        dateError.textContent = "Date of birth must be before today.";
        dateError.style.display = "block";
        return;
      }
    } else {
      dateError.textContent = "Please complete all birthday fields.";
      dateError.style.display = "block";
      return;
    }

    try {
      const formData = new FormData();

      for (const input of inputs) {
        const fieldName = input.name || input.id;

        if (["birthday", "birthmonth", "birthyear"].includes(fieldName)) continue;

        if (input.type === "file") {
          if (input.files && input.files.length > 0) {
            formData.append("image", input.files[0]);
          } else if (existingProfilePicture && existingProfilePicture.startsWith("data:")) {
            const byteString = atob(existingProfilePicture.split(",")[1]);
            const mimeString = existingProfilePicture.split(",")[0].split(":")[1].split(";")[0];
            const ab = new ArrayBuffer(byteString.length);
            const ia = new Uint8Array(ab);
            for (let i = 0; i < byteString.length; i++) {
              ia[i] = byteString.charCodeAt(i);
            }
            const blob = new Blob([ab], { type: mimeString });
            formData.append("image", blob, existingProfilePictureName || "profile.png");
          }
        } else {
          formData.append(fieldName, input.value);
        }
      }

      const formattedDOB = `${birthYearVal}-${birthMonthVal.padStart(2, "0")}-${birthDayVal.padStart(2, "0")}`;
      formData.append("date_of_birth", formattedDOB);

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

      showMessage("Profile updated successfully!", "success");

      const modal = document.getElementById("modal");
      if (modal) {
        const modalContent = modal.querySelector(".modal__content");
        modal.classList.remove("active");
        if (modalContent) modalContent.innerHTML = "";
      }

      inputs.forEach((input) => {
        input.disabled = true;
      });
      photoUploadBox.style.pointerEvents = "none";
      photoUploadBox.style.opacity = "0.6";

      saveBtn.style.display = "none";
      if (editBtn) editBtn.style.display = "inline-block";
      location.reload();
    } catch (err) {
      showMessage(err.message, "error");
    }
  });

  fetchUserDetails();

  // Helper function to show messages
  function showMessage(text, type) {
    messageBox.textContent = text;
    messageBox.className = "message-container"; // reset classes
    if (type === "success") {
      messageBox.classList.add("success");
    } else if (type === "error") {
      messageBox.classList.add("error");
    }
    messageBox.style.display = "block";

    setTimeout(() => {
      messageBox.style.display = "none";
    }, 3000);
  }
})();
