const API_KEY = "fcd1c8e32d921104d0e3b2c2acc4362f";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_BASE_URL = "https://image.tmdb.org/t/p/w500";

async function tmdbFetch(endpoint, params = "") {
    const url = `${BASE_URL}${endpoint}?api_key=${API_KEY}&language=fr-FR${params}`;
    const response = await fetch(url);

    if (!response.ok) {
        console.error("Erreur TMDB :", response.status, response.statusText);
        throw new Error("Erreur lors de l'appel TMDB");
    }

    return response.json();
}

// Films populaires
async function getPopularMovies(page = 1) {
    return tmdbFetch("/movie/popular", `&page=${page}`);
}

// Séries populaires
async function getPopularSeries(page = 1) {
    return tmdbFetch("/tv/popular", `&page=${page}`);
}
