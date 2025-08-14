
document.getElementById('play-now-btn').addEventListener("click", async () => {
  // Get game ID from URL
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  const gameId = urlParams.get('id');

  if (!gameId) {
    console.error('Game ID not found in URL');
    return;
  }

  // Call API to increment play count
  await setGame(gameId);
});

async function setGame(gameId) {
  const idNum = parseInt(gameId, 10);
  if (isNaN(idNum)) {
    console.error('Invalid gameId:', gameId);
    return; // prevent API call with null/undefined
  }

  try {
    const response = await fetch(
      `${window.btp_config.BTP_API_URL}/api/game/setcount/${idNum}`,
      {
        method: 'PUT',
        headers: {
          'auth-token': localStorage.getItem('auth-token') || '',
          'Content-Type': 'application/json',
        },
      }
    );

    const data = await response.json();

    if (response.ok) {
      const countElem = document.querySelector('.play-count');
      const currentCount = parseInt(countElem.textContent, 10) || 0;
      const newCount = currentCount + 1;
      countElem.textContent = newCount;
      setHeaderCount(newCount);
    } else {
      console.error('Failed to increment play count', data);
    }
  } catch (err) {
    console.error('Error calling API:', err);
  }
}

function setHeaderCount(count) {
  document.getElementById('played-count-displayer').textContent = count;
}

window.onload = () => {
  const valueElem = document.querySelector('.play-count');
  if (valueElem) {
    const value = parseInt(valueElem.textContent, 10) || 0;
    setHeaderCount(value);
  }
};
