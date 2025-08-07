const editBtn = document.getElementById("editBtn");
const saveBtn = document.getElementById("saveBtn");
const inputs = document.querySelectorAll("#userForm input, #userForm select");
const photoInput = document.getElementById("photo");
const photoPreview = document.getElementById("photoPreview");
const photoError = document.getElementById("photo_error");
const photoUploadBox = document.getElementById("photoUploadBox");
const photoUploadText = document.getElementById("photoUploadText");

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
