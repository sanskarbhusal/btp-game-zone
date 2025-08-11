document.addEventListener("DOMContentLoaded", async () => {
  const nameElement = document.getElementsByClassName("user-name");
  const emailElement = document.getElementsByClassName("user-email");

  const name = localStorage.getItem("username");
  const email = localStorage.getItem("email");
  if (nameElement && name) {
    nameElement[0].textContent = capitalizeWords(name);
  }

  if (emailElement && email) {
    emailElement[0].textContent = email;
  }
  loadProfileImageForProfilePage();
});
async function loadProfileImageForProfilePage() {
  const userID = localStorage.getItem("user-id");
  if (!userID) {
    console.error("No user ID found in localStorage");
    return;
  }

  try {
    const response = await fetch(
      `${window.btp_config.BTP_API_URL}/api/auth/user/${userID}`,
      {
        method: "GET",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch user data");
    }

    const data = await response.json();

    if (data && data.user) {
      const base64String = data.user.profile_picture;
      const mimeType = data.user.profile_picture_type;
      const imageSrc = `data:${mimeType};base64,${base64String}`;

      const profileImgElement = document.querySelector(".profile-pic");
      if (profileImgElement) {
        profileImgElement.src = imageSrc;
      } else {
        console.error("Profile image element not found");
      }
    } else {
      console.error("User data not found in response");
    }
  } catch (error) {
    console.error("Error loading profile image:", error);
  }
}
function capitalizeWords(str) {
  return str
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}
