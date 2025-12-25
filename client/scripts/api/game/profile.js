const gamesPlayed = document.getElementById("games-played-stat");
const playStreak = document.getElementById("play-streak-stat");
const favouriteGames = document.getElementById("favourite-games-stat");
document.addEventListener("DOMContentLoaded", async () => {
  const nameElement = document.getElementsByClassName("user-name");
  const emailElement = document.getElementsByClassName("user-email");

  const name = localStorage.getItem("username");
  const email = localStorage.getItem("email");
  if (!authToken) {
    window.location.href = "../index.html";
  }
  if (nameElement && name) {
    nameElement[0].textContent = capitalizeWords(name);
  }

  if (emailElement && email) {
    emailElement[0].textContent = email;
  }
  loadProfileImageForProfilePage();
  loadUserStats();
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

async function loadUserStats() {
  try {
    const response = await fetch(
      `${window.btp_config.BTP_API_URL}/api/user/getstats`,
      {
        method: "GET",
        headers: {
          "auth-token": authToken,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch user data");
    }

    const data = await response.json();
    console.log(data.data);
    gamesPlayed.innerText = data.data.playedGamesCount;
    
    streakSuffix = "days"
    streakValue = data.data.streak
    streakValue = null

    if ((streakValue === undefined) || (streakValue === null)){
       //this ensures that the streak remains 0 even if the vlaue is undefiend or null
       streakValue = 0
       console.log("Streak count is undefined or null")
    }
    else if (streakValue == 1){
        streakSuffix = "day"
    }    
    playStreak.innerText = `${streakValue} ${streakSuffix}`;
    
    favouriteGames.innerText = data.data.favoriteGamesCount;
  } catch (error) {
    console.error("Error loading user stats:", error);
  }
}
function capitalizeWords(str) {
  return str
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}
