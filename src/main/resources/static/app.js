const endpoints = {
    genres: "/api/genres",
    recommendations: "/api/recommendations",
    fetchMore: "/api/movies/fetch-more",
};

const elements = {
    preferenceForm: document.getElementById("preferenceForm"),
    genreOptions: document.getElementById("genreOptions"),
    recommendationList: document.getElementById("recommendationList"),
    resultHeading: document.getElementById("resultHeading"),
    resultSummary: document.getElementById("resultSummary"),
    pagination: document.getElementById("pagination"),
    loadMoreTmdbBtn: document.getElementById("loadMoreTmdbBtn"),
    loadMoreStatus: document.getElementById("loadMoreStatus")
};

let currentPage = 1;
const pageSize = 12;

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Request failed for ${url}`);
    }
    return response.json();
}

function renderGenreOptions(genres) {
    const items = ["All Genres", ...genres];

    elements.genreOptions.innerHTML = items
        .map((genre, index) => `
            <label class="choice-chip">
                <input type="radio" name="genre" value="${genre === "All Genres" ? "" : genre}" ${index === 0 ? "checked" : ""}>
                <span>${genre}</span>
            </label>
        `)
        .join("");
}

function selectedValue(name) {
    const selected = elements.preferenceForm.querySelector(`input[name="${name}"]:checked`);
    return selected ? selected.value : "";
}

function buildRecommendationUrl(page) {
    const params = new URLSearchParams();
    const genre = selectedValue("genre");
    const industry = selectedValue("industry");

    if (genre) {
        params.set("genre", genre);
    }
    if (industry) {
        params.set("industry", industry);
    }
    params.set("page", page);
    params.set("size", pageSize);

    return `${endpoints.recommendations}?${params.toString()}`;
}

function updateSummary(totalResults, genre, industry, page, totalPages) {
    const genreLabel = genre || "All Genres";
    const industryLabel = industry || "World Cinema";

    elements.resultHeading.textContent = `${genreLabel} recommendations`;
    elements.resultSummary.textContent = `${totalResults} total results in ${industryLabel} — Page ${page} of ${totalPages}`;
}

function renderRecommendations(recommendations) {
    if (!recommendations.length) {
        elements.recommendationList.innerHTML = `
            <div class="empty-state">
                No movies match this genre and industry combination.
            </div>
        `;
        return;
    }

    elements.recommendationList.innerHTML = recommendations
        .map((movie) => `
            <article class="movie-card has-poster">
                ${movie.posterPath ? `<img class="movie-poster" src="${movie.posterPath}" alt="${movie.title}" loading="lazy">` : '<div class="movie-poster-placeholder">🎬</div>'}
                <div class="movie-body">
                    <div class="movie-head">
                        <div>
                            <h3>${movie.title}</h3>
                        </div>
                        <span class="rating-badge">${movie.rating}/10</span>
                    </div>
                    <div class="meta-row">
                        <span>${movie.industry}</span>
                        <span>${movie.language}</span>
                        <span>${movie.year}</span>
                    </div>
                    <div class="tag-row">
                        ${movie.genres.map((genre) => `<span class="tag">${genre}</span>`).join("")}
                    </div>
                    <p class="movie-description">${movie.description}</p>
                    <p class="movie-reason">${movie.reason}</p>
                </div>
            </article>
        `)
        .join("");
}

function renderPagination(currentPageNum, totalPages) {
    if (totalPages <= 1) {
        elements.pagination.innerHTML = "";
        return;
    }

    let buttons = "";

    buttons += `<button class="page-btn ${currentPageNum <= 1 ? 'disabled' : ''}" data-page="${currentPageNum - 1}" ${currentPageNum <= 1 ? 'disabled' : ''}>← Previous</button>`;

    const maxVisible = 5;
    let startPage = Math.max(1, currentPageNum - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    if (endPage - startPage + 1 < maxVisible) {
        startPage = Math.max(1, endPage - maxVisible + 1);
    }

    if (startPage > 1) {
        buttons += `<button class="page-btn" data-page="1">1</button>`;
        if (startPage > 2) buttons += `<span class="page-ellipsis">…</span>`;
    }

    for (let i = startPage; i <= endPage; i++) {
        buttons += `<button class="page-btn ${i === currentPageNum ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }

    if (endPage < totalPages) {
        if (endPage < totalPages - 1) buttons += `<span class="page-ellipsis">…</span>`;
        buttons += `<button class="page-btn" data-page="${totalPages}">${totalPages}</button>`;
    }

    buttons += `<button class="page-btn ${currentPageNum >= totalPages ? 'disabled' : ''}" data-page="${currentPageNum + 1}" ${currentPageNum >= totalPages ? 'disabled' : ''}>Next →</button>`;

    elements.pagination.innerHTML = buttons;
}

async function loadRecommendations(page = 1) {
    currentPage = page;
    const genre = selectedValue("genre");
    const industry = selectedValue("industry");
    const data = await fetchJson(buildRecommendationUrl(page));
    updateSummary(data.totalResults, genre, industry, data.currentPage, data.totalPages);
    renderRecommendations(data.recommendations);
    renderPagination(data.currentPage, data.totalPages);

    // Scroll to results
    if (page > 1) {
        document.querySelector(".results-panel").scrollIntoView({ behavior: "smooth", block: "start" });
    }
}

async function initialize() {
    const genreData = await fetchJson(endpoints.genres);
    renderGenreOptions(genreData.genres);
    await loadRecommendations(1);
}

elements.preferenceForm.addEventListener("change", async () => {
    currentPage = 1;
    await loadRecommendations(1);
});

elements.pagination.addEventListener("click", async (e) => {
    const btn = e.target.closest(".page-btn");
    if (btn && !btn.disabled) {
        const page = parseInt(btn.dataset.page, 10);
        if (page >= 1) {
            await loadRecommendations(page);
        }
    }
});

if (elements.loadMoreTmdbBtn) {
    elements.loadMoreTmdbBtn.addEventListener("click", async () => {
        const industry = selectedValue("industry");
        
        elements.loadMoreTmdbBtn.disabled = true;
        elements.loadMoreStatus.textContent = "Fetching...";
        elements.loadMoreStatus.className = "load-more-status loading";
        
        try {
            const industryParam = industry ? `?industry=${encodeURIComponent(industry)}` : '';
            const data = await fetchJson(`${endpoints.fetchMore}${industryParam}`);
            
            elements.loadMoreStatus.textContent = `Found ${data.added} new movies! Check the extra pages below.`;
            elements.loadMoreStatus.className = "load-more-status success";
            
            // Reload the current page instead of jumping to page 1.
            // This ensures the user sees the pagination buttons increase at the bottom.
            await loadRecommendations(currentPage);
        } catch (error) {
            console.error(error);
            elements.loadMoreStatus.textContent = "Failed to fetch.";
            elements.loadMoreStatus.className = "load-more-status error";
        } finally {
            elements.loadMoreTmdbBtn.disabled = false;
            
            // Clear status message after 5 seconds instead of 3
            setTimeout(() => {
                if (elements.loadMoreStatus.className !== "load-more-status loading") {
                    elements.loadMoreStatus.textContent = "";
                    elements.loadMoreStatus.className = "load-more-status";
                }
            }, 5000);
        }
    });
}

initialize().catch((error) => {
    console.error(error);
    elements.resultHeading.textContent = "Recommendations unavailable";
    elements.resultSummary.textContent = "";
    elements.recommendationList.innerHTML = `
        <div class="empty-state">
            Unable to load recommendations from the server.
        </div>
    `;
});
