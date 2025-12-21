const API_BASE = 'http://localhost:9000/api';
const AUTH_TOKEN = localStorage.getItem('auth-token');
const userId = localStorage.getItem("user-id");

// Fetch with auth header
async function fetchWithAuth(url) {
    const response = await fetch(url, {
        headers: {
            'auth-token': AUTH_TOKEN
        }
    });
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
}

async function fetchAllGames() {
    try {
        const games = await fetchWithAuth(`${API_BASE}/game`);
        return games;
    } catch (error) {
        console.error('Error fetching games:', error);
        return [];
    }
}

// Chart 1: Bar Chart - Game Play Count
async function createPlayCountChart() {
    try {
        const games = await fetchAllGames();

        if (games.length === 0) {
            throw new Error('No games found');
        }

        const gameNames = [];
        const playCounts = [];

        for (const game of games) {
            try {
                const data = await fetchWithAuth(`${API_BASE}/game/${game.id}`);
                gameNames.push(game.title || `Game ${game.id}`);
                playCounts.push(data.play_count || 0);
            } catch (err) {
                console.error(`Error fetching game ${game.id}:`, err);
                gameNames.push(game.title || `Game ${game.id}`);
                playCounts.push(0);
            }
        }

        const colors = gameNames.map((_, index) => {
            const hue = (index * 360 / gameNames.length) % 360;
            return `hsl(${hue}, 70%, 60%)`;
        });

        const ctx = document.getElementById('playCountChart').getContext('2d');
        new Chart(ctx, {
            type: 'pie',
            data: {
                labels: gameNames,
                datasets: [{
                    label: 'Play Count',
                    data: playCounts,
                    backgroundColor: colors,
                    borderColor: '#ffffff',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'right'
                    }
                }
            }
        });
    } catch (error) {
        document.getElementById('playCountError').innerHTML =
            `<div class="error">Error loading play count data: ${error.message}</div>`;
    }
}

// Chart 2: Donut Chart - Favourite vs Non-Favourite
async function createFavouriteChart() {
    try {
        const games = await fetchAllGames();
        const totalGames = games.length;

        const data = await fetchWithAuth(`${API_BASE}/game/favorite/${userId}`);
        const favouriteCount = data.length || 0;
        const nonFavouriteCount = totalGames - favouriteCount;

        const ctx = document.getElementById('favouriteChart').getContext('2d');
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Favourite Games', 'Non-Favourite Games'],
                datasets: [{
                    data: [favouriteCount, nonFavouriteCount],
                    backgroundColor: ['#10b981', '#e5e7eb'],
                    borderColor: ['#059669', '#d1d5db'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    } catch (error) {
        document.getElementById('favouriteError').innerHTML =
            `<div class="error">Error loading favourite data: ${error.message}</div>`;
    }
}

// Chart 3: Horizontal Bar Chart - Game Recency Breakdown
async function createRecencyChart() {
    try {
        const data = await fetchWithAuth(`${API_BASE}/game/recently-played`);

        const now = new Date();
        const oneDayAgo = new Date(now - 24 * 60 * 60 * 1000);
        const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

        let activeToday = 0;
        let recentlyActive = 0;
        let inactive = 0;

        data.forEach(game => {
            const lastPlayed = new Date(game.last_played);

            if (lastPlayed >= oneDayAgo) {
                activeToday++;
            } else if (lastPlayed >= sevenDaysAgo) {
                recentlyActive++;
            } else {
                inactive++;
            }
        });

        const ctx = document.getElementById('recencyChart').getContext('2d');
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Active Today', 'Recently Active (Last 7 Days)', 'Inactive (>7 Days)'],
                datasets: [{
                    label: 'Number of Games',
                    data: [activeToday, recentlyActive, inactive],
                    backgroundColor: ['#8b5cf6', '#06b6d4', '#f59e0b'],
                    borderColor: ['#7c3aed', '#0891b2', '#d97706'],
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    } catch (error) {
        document.getElementById('recencyError').innerHTML =
            `<div class="error">Error loading recency data: ${error.message}</div>`;
    }
}

// Initialize all charts
async function initDashboard() {
    await Promise.all([
        createPlayCountChart(),
        createFavouriteChart(),
        createRecencyChart()
    ]);
}

// Start dashboard when page loads
initDashboard();