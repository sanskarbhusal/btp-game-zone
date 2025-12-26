const API_BASE = `${window.btp_config.BTP_API_URL}/api`;
const AUTH_TOKEN = localStorage.getItem('auth-token');
const userId = localStorage.getItem("user-id");
const noMessage = document.getElementsByClassName("noChartMessage")[0];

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

async function createPlayCountChart() {
    try {
        const games = await fetchAllGames();

        if (games.length === 0) {
            throw new Error('No games found');
        }

        const gameData = [];
        const batchCounts = {};

        for (const game of games) {
            try {
                const data = await fetchWithAuth(`${API_BASE}/game/${game.id}`);
                const gamePlayCount = await fetchWithAuth(`${API_BASE}/game/playcount/${game.id}`);
                if (gamePlayCount.length == 0) {
                    continue
                }
                totalPlayCount = gamePlayCount[0].play_count;

                if (totalPlayCount > 0) {
                    gameData.push({
                        name: game.title || `Game ${game.id}`,
                        count: totalPlayCount
                    });

                    const batchNames = data.batch_name;
                    // group play count based on batch
                    if (!batchCounts[batchNames]) {
                        batchCounts[batchNames] = 0;
                    }
                    batchCounts[batchNames] += totalPlayCount;
                }
            } catch (err) {
                console.error(`Error fetching game ${game.id}:`, err);
            }
        }

        // Chart 1: Pie Chart - Game Play Count
        gameData.sort((a, b) => b.count - a.count);

        const gameNames = gameData.map(g => `${g.name} - ${g.count}`);
        const playCounts = gameData.map(g => g.count);

        const colors = gameNames.map((_, index) => {
            const hue = (index * 360 / gameNames.length) % 360;
            return `hsl(${hue}, 70%, 60%)`;
        });

        const ctx = document.getElementById('playCountChart').getContext('2d');
        if (gameData.length == 0) {
            noMessage.style.display = "block";
        }
        else {
            noMessage.style.display = "none";
            const responsiveConfig = {
                responsive: true,
                maintainAspectRatio: false,
                resizeDelay: 200
            };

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
                    ...responsiveConfig,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'right',
                            labels: {
                                boxWidth: 15,
                                padding: 5,
                                font: {
                                    size: 20
                                }
                            }
                        }
                    }
                }
            });

        }

        // chart2: total game played based on batch name
        const batchName = Object.keys(batchCounts);
        const batchValues = Object.values(batchCounts);

        const colors1 = batchName.map((_, index) => {
            const hue = (index * 360 / batchName.length) % 360;
            return `hsl(${hue}, 70%, 60%)`;
        });

        const ctx2 = document.getElementById('favouriteChart').getContext('2d');
        new Chart(ctx2, {
            type: 'doughnut',
            data: {
                labels: batchName,
                datasets: [{
                    data: batchValues,
                    backgroundColor: colors1,
                    borderColor: ['#059669', '#d1d5db'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });

    } catch (error) {
        document.getElementById('playCountError').innerHTML =
            `<div class="error">Error loading play count data: ${error.message}</div>`;
    }
}

// chart 4: Current week play count
async function createWeeklyGameplayChart() {
    try {
        const data = await fetchWithAuth(`${API_BASE}/game/recently-played`);

        // Get current date
        const now = new Date();

        // Calculate start of current week (Sunday 00:00:00)
        const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - currentDay);
        startOfWeek.setHours(0, 0, 0, 0);

        // Calculate end of current week (next Sunday 00:00:00)
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 7);

        // Initialize count for each day of the week
        const dayCounts = {
            0: 0, // Sunday
            1: 0, // Monday
            2: 0, // Tuesday
            3: 0, // Wednesday
            4: 0, // Thursday
            5: 0, // Friday
            6: 0  // Saturday
        };

        // Filter and group games by day of week for current week only
        data.forEach(game => {
            const lastPlayed = new Date(game.last_played);

            // Only include if played within current week
            if (lastPlayed >= startOfWeek && lastPlayed < endOfWeek) {
                const dayOfWeek = lastPlayed.getDay();
                dayCounts[dayOfWeek]++;
            }
        });

        // Prepare data for chart
        const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const dayData = [
            dayCounts[0],
            dayCounts[1],
            dayCounts[2],
            dayCounts[3],
            dayCounts[4],
            dayCounts[5],
            dayCounts[6]
        ];

        const ctx = document.getElementById('weeklyChart').getContext('2d');
        const responsiveConfig = {
            responsive: true,
            maintainAspectRatio: false,
            resizeDelay: 200
        };

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: dayLabels,
                datasets: [{
                    label: 'Games Played',
                    data: dayData,
                    backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    borderColor: '#3b82f6',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#3b82f6',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                ...responsiveConfig,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            title: function (context) {
                                const dayIndex = context[0].dataIndex;
                                const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                                return dayNames[dayIndex];
                            },
                            label: function (context) { return `Games Played: ${context.parsed.y}`; }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { stepSize: 5, font: { size: 11 } },
                        title: { display: true, text: 'Number of Games Played', font: { size: 12 } }
                    },
                    x: {
                        ticks: { font: { size: 11 } },
                        title: { display: true, text: 'Day of Week', font: { size: 12 } }
                    }
                }
            }
        });
    } catch (error) {
        document.getElementById('weeklyError').innerHTML =
            `<div class="error">Error loading weekly gameplay data: ${error.message}</div>`;
    }
}

// Initialize all charts
async function initDashboard() {
    await Promise.all([
        createPlayCountChart(),
        createWeeklyGameplayChart()
    ]);
}

// Start dashboard when page loads
initDashboard();