const endpoints = {
    genres: "/api/genres",
    recommendations: "/api/recommendations",
};

const elements = {
    preferenceForm: document.getElementById("preferenceForm"),
    genreOptions: document.getElementById("genreOptions"),
    recommendationList: document.getElementById("recommendationList"),
    resultHeading: document.getElementById("resultHeading"),
    resultSummary: document.getElementById("resultSummary"),
};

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

function buildRecommendationUrl() {
    const params = new URLSearchParams();
    const genre = selectedValue("genre");
    const industry = selectedValue("industry");

    if (genre) {
        params.set("genre", genre);
    }
    if (industry) {
        params.set("industry", industry);
    }

    return `${endpoints.recommendations}?${params.toString()}`;
}

function updateSummary(count, genre, industry) {
    const genreLabel = genre || "All Genres";
    const industryLabel = industry || "World Cinema";

    elements.resultHeading.textContent = `${genreLabel} recommendations`;
    elements.resultSummary.textContent = `${count} results in ${industryLabel}`;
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
            <article class="movie-card">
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
            </article>
        `)
        .join("");
}

async function loadRecommendations() {
    const genre = selectedValue("genre");
    const industry = selectedValue("industry");
    const data = await fetchJson(buildRecommendationUrl());
    updateSummary(data.count, genre, industry);
    renderRecommendations(data.recommendations);
}

async function initialize() {
    const genreData = await fetchJson(endpoints.genres);
    renderGenreOptions(genreData.genres);
    await loadRecommendations();
}

elements.preferenceForm.addEventListener("change", async () => {
    await loadRecommendations();
});

initialize().catch((error) => {
    console.error(error);
    elements.resultHeading.textContent = "Recommendations unavailable";
    elements.resultSummary.textContent = "";
    elements.recommendationList.innerHTML = `
        <div class="empty-state">
            Unable to load recommendations from the Java server.
        </div>
    `;
});
