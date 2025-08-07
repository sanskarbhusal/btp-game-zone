// Search functionality with API fetch implementation
const searchInput = document.querySelector(".search-content");

// Global variable to store fetched games
let allGames = [];

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  initializeSearch();
});

// Main initialization function
function initializeSearch() {
  // Inject styles and create dropdown
  injectDropdownStyles();
  createSearchDropdown();

  // Fetch games from API
  fetchGames()
    .then(games => {
      allGames = games;
      console.log("Games loaded:", allGames.length);
      setupEventListeners();
    })
    .catch(error => {
      console.error("Error loading games:", error);
      setupEventListeners(); // Still setup listeners even if fetch fails
    });
}

// Fetch games from API
async function fetchGames() {
  try {
    const response = await fetch(`${window.btp_config.BTP_API_URL}/api/game`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch games:", error);
    return []; // Return empty array if fetch fails
  }
}

// Create and inject dropdown HTML
function createSearchDropdown() {
  const searchBar = document.querySelector(".search-bar");
  if (!searchBar) return null;

  // Remove existing dropdown if it exists
  const existingDropdown = document.getElementById("searchDropdown");
  if (existingDropdown) {
    existingDropdown.remove();
  }

  const dropdown = document.createElement("div");
  dropdown.className = "search-dropdown";
  dropdown.id = "searchDropdown";
  searchBar.appendChild(dropdown);

  return dropdown;
}

// Inject CSS styles for the dropdown
function injectDropdownStyles() {
  const styles = `
    .search-dropdown {
      position: absolute;
      top: 100%;
      left: 0;
      width: 100%;
      max-height: 300px;
      overflow-y: auto;
      background-color: #fff;
      border: 1px solid #ddd;
      border-top: none;
      border-radius: 0 0 8px 8px;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
      z-index: 100;
      display: none;
    }

    .search-dropdown.active {
      display: block;
    }

    .search-dropdown-item {
      display: flex;
      align-items: center;
      padding: 12px;
      border-bottom: 1px solid #f0f0f0;
      cursor: pointer;
      transition: background-color 0.2s ease;
    }

    .search-dropdown-item:last-child {
      border-bottom: none;
    }

    .search-dropdown-item:hover,
    .search-dropdown-item.highlighted {
      background-color: #f8f9fa;
    }

    .search-dropdown-item img {
      width: 40px;
      height: 40px;
      border-radius: 6px;
      margin-right: 12px;
      object-fit: cover;
      background-color: #f0f0f0;
    }

    .search-dropdown-content {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .search-dropdown-title {
      font-size: 14px;
      font-weight: 600;
      color: #333;
      margin-bottom: 4px;
      line-height: 1.2;
    }

    .search-dropdown-meta {
      font-size: 12px;
      color: #666;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .search-dropdown-category {
      background-color: #be263b;
      color: white;
      padding: 2px 6px;
      border-radius: 3px;
      font-size: 10px;
      font-weight: 500;
    }

    .search-dropdown-empty {
      padding: 20px;
      text-align: center;
      color: #666;
      font-size: 14px;
    }

    .search-dropdown-no-results {
      background-color: #f8f9fa;
    }

    /* Enhanced search input focus state */
    .search-bar input:focus {
      border-color: #be263b;
      border-bottom-left-radius: 8px;
      border-bottom-right-radius: 8px;
    }

    .search-bar input:focus + .search-button + .search-dropdown.active {
      border-top: 1px solid #be263b;
    }

    /* Responsive styles */
    @media (max-width: 768px) {
      .search-dropdown-item {
        padding: 10px;
      }

      .search-dropdown-item img {
        width: 32px;
        height: 32px;
      }

      .search-dropdown-title {
        font-size: 13px;
      }

      .search-dropdown-meta {
        font-size: 11px;
      }
    }

    @media (max-width: 500px) {
      .search-dropdown-item {
        padding: 8px;
      }

      .search-dropdown-item img {
        width: 28px;
        height: 28px;
        margin-right: 8px;
      }

      .search-dropdown-title {
        font-size: 12px;
      }

      .search-dropdown-meta {
        font-size: 10px;
        gap: 4px;
      }
    }
  `;

  const styleSheet = document.createElement("style");
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}

// Create dropdown item HTML
function createDropdownItem(game) {
  const baseUrl = window.btp_config?.BTP_API_URL || "";
  const imageUrl = game.image_url
    ? `${baseUrl}/${game.image_url}`
    : "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjZjBmMGYwIiByeD0iNiIvPgo8dGV4dCB4PSIyMCIgeT0iMjYiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+Pz88L3RleHQ+Cjwvc3ZnPg==";

  return `
    <div class="search-dropdown-item" data-game-id="${game.id}">
      <img src="${imageUrl}" alt="${game.title
    }" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjZjBmMGYwIiByeD0iNiIvPgo8dGV4dCB4PSIyMCIgeT0iMjYiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+Pz88L3RleHQ+Cjwvc3ZnPg=='">
      <div class="search-dropdown-content">
        <div class="search-dropdown-title">${game.title}</div>
        <div class="search-dropdown-meta">
          ${game.batch_name
      ? `<span class="search-dropdown-category">${game.batch_name}</span>`
      : ""
    }
          ${game.developer_name ? `<span>by ${game.developer_name}</span>` : ""}
        </div>
      </div>
    </div>
  `;
}

// Show dropdown with games
function showDropdown(games) {
  const dropdown =
    document.getElementById("searchDropdown") || createSearchDropdown();
  if (!dropdown) return;

  if (games.length === 0) {
    dropdown.innerHTML = `
      <div class="search-dropdown-empty search-dropdown-no-results">
        No games found matching your search
      </div>
    `;
  } else {
    const maxResults = 8;
    const limitedGames = games.slice(0, maxResults);

    dropdown.innerHTML = limitedGames
      .map(game => createDropdownItem(game))
      .join("");

    if (games.length > maxResults) {
      dropdown.innerHTML += `
        <div class="search-dropdown-empty" style="padding: 8px 12px; font-size: 12px; background-color: #f8f9fa;">
          +${games.length - maxResults} more results...
        </div>
      `;
    }

    // Add click handlers to each item
    dropdown.querySelectorAll(".search-dropdown-item").forEach(item => {
      const gameId = item.dataset.gameId;
      item.addEventListener("click", () => selectGame(parseInt(gameId)));
    });
  }

  dropdown.classList.add("active");
}

// Hide dropdown
function hideDropdown() {
  const dropdown = document.getElementById("searchDropdown");
  if (dropdown) {
    dropdown.classList.remove("active");
  }
}

// Handle game selection
function selectGame(gameId) {
  const game = allGames.find(g => g.id === gameId);
  if (game) {
    searchInput.value = game.title;
    hideDropdown();

    const baseUrl = window.btp_config?.FRONT_END_URL || "";
    const gameDetailsUrl = `${baseUrl}/client/pages/gamedetails.html?id=${game.id}`;

    window.location.href = gameDetailsUrl;

    // Dispatch custom event
    const event = new CustomEvent("gameSelected", { detail: game });
    document.dispatchEvent(event);
  }
}

// Longest Common Subsequence algorithm for fuzzy matching
function longestCommonSubsequence(str1, str2) {
  const m = str1.length;
  const n = str2.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (str1[i - 1] === str2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  let i = m,
    j = n;
  let lcs = [];
  while (i > 0 && j > 0) {
    if (str1[i - 1] === str2[j - 1]) {
      lcs.unshift(str1[i - 1]);
      i--;
      j--;
    } else if (dp[i - 1][j] > dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }
  return lcs.join("");
}

// Setup all event listeners
function setupEventListeners() {
  if (!searchInput) return;

  let searchTimeout;
  let currentHighlight = -1;

  // Input handler with debouncing
  searchInput.addEventListener("input", e => {
    const input_value = e.target.value.toLowerCase().trim();
    clearTimeout(searchTimeout);

    if (input_value === "") {
      hideDropdown();
      return;
    }

    searchTimeout = setTimeout(() => {
      if (allGames.length === 0) {
        showDropdown([]);
        return;
      }

      // This is dynamic sort. this is handelling based on longest common subsequence theory. this could also be done thorugh 
      // const candidate_games = allGames
      //   .map(game => {
      //     const title = game.title.toLowerCase();
      //     const developer_name = game.developer_name.toLowerCase();
      //     const lcs1 = longestCommonSubsequence(input_value, title);
      //     const lcs2 = longestCommonSubsequence(input_value, developer_name);
      //     const metric1 = Math.abs(lcs1.length - input_value.length);
      //     const metric2 = Math.abs(lcs2.length - input_value.length);
      //     const metric = Math.min(metric1, metric2);

      //     return {
      //       game,
      //       metric,
      //       titleStartsWith: title.startsWith(input_value),
      //       developerStartsWith: developer_name.startsWith(input_value),
      //       titleIncludes: title.includes(input_value),
      //       developerIncludes: developer_name.includes(input_value),
      //       titleExactMatch: title === input_value,
      //       developerExactMatch: developer_name === input_value,
      //       isTitleMatch: metric1 <= metric2, // Flag indicating which field matched better
      //     };
      //   })
      //   .filter(({ metric, titleIncludes, developerIncludes }) =>
      //     metric < 1 || titleIncludes || developerIncludes
      //   )
      //   .sort((a, b) => {
      //     // Exact matches first (either title or developer)
      //     const aExact = a.titleExactMatch || a.developerExactMatch;
      //     const bExact = b.titleExactMatch || b.developerExactMatch;
      //     if (aExact && !bExact) return -1;
      //     if (!aExact && bExact) return 1;

      //     // Then starts with matches (either title or developer)
      //     const aStartsWith = a.titleStartsWith || a.developerStartsWith;
      //     const bStartsWith = b.titleStartsWith || b.developerStartsWith;
      //     if (aStartsWith && !bStartsWith) return -1;
      //     if (!aStartsWith && bStartsWith) return 1;

      //     // Then includes matches (either title or developer)
      //     const aIncludes = a.titleIncludes || a.developerIncludes;
      //     const bIncludes = b.titleIncludes || b.developerIncludes;
      //     if (aIncludes && !bIncludes) return -1;
      //     if (!aIncludes && bIncludes) return 1;

      //     // If both matched in same field type, prefer title matches over developer matches
      //     if (a.isTitleMatch && !b.isTitleMatch) return -1;
      //     if (!a.isTitleMatch && b.isTitleMatch) return 1;

      //     // Finally by the better metric
      //     return a.metric - b.metric;
      //   })
      //   .map(({ game }) => game);

      // matched based on common substring. Less dynamic, but gives more accurate result if user input is abit accurate. 
      // cant handle much spelling mistakes unlike LCS method
      const candidate_games = allGames
        .map(game => {
          const title = game.title.toLowerCase();
          const developer_name = game.developer_name.toLowerCase();

          // Check for matches
          const titleExactMatch = title === input_value;
          const developerExactMatch = developer_name === input_value;
          const titleStartsWith = title.startsWith(input_value);
          const developerStartsWith = developer_name.startsWith(input_value);
          const titleContains = title.includes(input_value);
          const developerContains = developer_name.includes(input_value);

          return {
            game,
            titleExactMatch,
            developerExactMatch,
            titleStartsWith,
            developerStartsWith,
            titleContains,
            developerContains,
            // Track which field matched (for tie-breaking)
            matchedField: titleContains ? 'title' : developerContains ? 'developer' : null
          };
        })
        .filter(({ titleContains, developerContains }) =>
          titleContains || developerContains
        )
        .sort((a, b) => {
          // 1. Exact matches first (either field)
          if ((a.titleExactMatch || a.developerExactMatch) &&
            !(b.titleExactMatch || b.developerExactMatch)) return -1;
          if (!(a.titleExactMatch || a.developerExactMatch) &&
            (b.titleExactMatch || b.developerExactMatch)) return 1;

          // 2. Starts-with matches (either field)
          if ((a.titleStartsWith || a.developerStartsWith) &&
            !(b.titleStartsWith || b.developerStartsWith)) return -1;
          if (!(a.titleStartsWith || a.developerStartsWith) &&
            (b.titleStartsWith || b.developerStartsWith)) return 1;

          // 3. Exact substring matches (either field)
          // (Already filtered to only include these)

          // 4. Prefer matches in title over developer
          if (a.matchedField === 'title' && b.matchedField !== 'title') return -1;
          if (a.matchedField !== 'title' && b.matchedField === 'title') return 1;

          // 5. Sort by matched field length (shorter is better)
          const aLength = a.titleContains ? a.game.title.length : a.game.developer_name.length;
          const bLength = b.titleContains ? b.game.title.length : b.game.developer_name.length;
          return aLength - bLength;
        })
        .map(({ game }) => game);

      showDropdown(candidate_games);
    }, 150);
  });

  // Keyboard navigation
  searchInput.addEventListener("keydown", e => {
    const dropdown = document.getElementById("searchDropdown");
    const items = dropdown?.querySelectorAll(".search-dropdown-item") || [];

    if (items.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        currentHighlight = Math.min(currentHighlight + 1, items.length - 1);
        updateHighlight(items);
        break;
      case "ArrowUp":
        e.preventDefault();
        currentHighlight = Math.max(currentHighlight - 1, -1);
        updateHighlight(items);
        break;
      case "Enter":
        e.preventDefault();
        if (currentHighlight >= 0) {
          const gameId = items[currentHighlight].dataset.gameId;
          selectGame(parseInt(gameId));
        }
        break;
      case "Escape":
        hideDropdown();
        currentHighlight = -1;
        break;
    }
  });

  // Click outside to close
  document.addEventListener("click", e => {
    if (!e.target.closest(".search-bar")) {
      hideDropdown();
      currentHighlight = -1;
    }
  });

  // Highlight update helper
  function updateHighlight(items) {
    items.forEach((item, index) => {
      item.classList.toggle("highlighted", index === currentHighlight);

      // Scroll into view if needed
      if (index === currentHighlight) {
        item.scrollIntoView({ block: "nearest" });
      }
    });
  }
}

// Utility function to get game URL
function getGameUrl(gameId) {
  const baseUrl = window.btp_config?.FRONT_END_URL || "";
  return `${baseUrl}/client/pages/gamedetails.html?id=${gameId}`;
}

// Utility function to get game image URL
function getGameImageUrl(game) {
  const baseUrl = window.btp_config?.BTP_API_URL || "";
  return game.image_url ? `${baseUrl}/${game.image_url}` : null;
}
