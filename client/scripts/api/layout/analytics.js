const API_BASE = `${window.btp_config.BTP_API_URL}/api`;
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
        const batchCounts = {};
        const stackCounts = {};

        for (const game of games) {
            try {
                const data = await fetchWithAuth(`${API_BASE}/game/${game.id}`);
                if (data.play_count > 0) {
                    gameNames.push(game.title);
                    playCounts.push(data.play_count);
                    const batchNames = data.batch_name;
                    const stackName = data.stack_name;

                    // group play count based on batch
                    if (!batchCounts[batchNames]) {
                        batchCounts[batchNames] = 0;
                    }
                    batchCounts[batchNames] += data.play_count;

                    // group play_count based on stack_name
                    if (!stackCounts[stackName]){
                        stackCounts[stackName] = 0;
                    }
                    stackCounts[stackName] += data.play_count;
                }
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
                    legend: { display: true, position: 'right' }
                }
            }
        });

        // chart2: total game played based on batch name
        const batchName = Object.keys(batchCounts);
        const batchValues = Object.values(batchCounts);

        const colors1 = batchName.map((_, index) => {
            const hue = (index * 360 / batchName.length) % 360;
            return `hsl(${hue}, 70%, 60%)`;
        });


        const ctx1 = document.getElementById('favouriteChart').getContext('2d');
        new Chart(ctx1, {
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


        // char2: total game played based on stack
        const stackNames = Object.keys(stackCounts);
        const stackValues = Object.values(stackCounts);

        const colors2 = stackNames.map((_, index) => {
            const hue = (index * 360 / stackNames.length) % 360;
            return `hsl(${hue}, 70%, 60%)`;
        });


        const ctx2 = document.getElementById('stackChart').getContext('2d');
        new Chart(ctx2, {
            type: 'doughnut',
            data: {
                labels: stackNames,
                datasets: [{
                    data: stackValues,
                    backgroundColor: colors2,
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
            } else { inactive++; }
        });

        const ctx = document.getElementById('recencyChart').getContext('2d');
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Game played Today', 'Game Played in (Last 7 Days)', 'Game Played in (>7 Days)'],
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
                    legend: { display: false }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: { stepSize: 1 }
                    }
                }
            }
        });
    } catch (error) {
        document.getElementById('recencyError').innerHTML =
            `<div class="error">Error loading recency data: ${error.message}</div>`;
    }
}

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
                            label: function (context) { return `Games Played: ${context.parsed.y}`; } }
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
                        title: { display: true, text: 'Day of Week', font: {size: 12} }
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
        createRecencyChart(),
        createWeeklyGameplayChart()
    ]);
}

// Start dashboard when page loads
initDashboard();