// === Configuration API TMDB ===
const API_KEY = "fcd1c8e32d921104d0e3b2c2acc4362f";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_BASE_URL = "https://image.tmdb.org/t/p/w500";

// Fonction générique pour appeler l'API TMDB
async function tmdbFetch(endpoint, params = "") {
  const url = `${BASE_URL}${endpoint}?api_key=${API_KEY}&language=fr-FR${params}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Erreur lors de l'appel TMDB");
  return response.json();
}

// === FILMS ===
// Récupère les films populaires (avec pagination)
async function getPopularMovies(page = 1) {
  return tmdbFetch("/movie/popular", `&page=${page}`);
}

// Récupère les détails d'un film (avec crédits et vidéos)
async function getMovieDetails(movieId) {
  return tmdbFetch(`/movie/${movieId}`, `&append_to_response=credits,videos`);
}

// Récupère les films similaires à un film donné
async function getSimilarMovies(movieId, page = 1) {
  return tmdbFetch(`/movie/${movieId}/similar`, `&page=${page}`);
}

// Récupère les avis/commentaires d'un film
async function getMovieReviews(movieId) {
  return tmdbFetch(`/movie/${movieId}/reviews`);
}

// === SÉRIES ===
// Récupère les séries populaires (avec pagination)
async function getPopularSeries(page = 1) {
  return tmdbFetch("/tv/popular", `&page=${page}`);
}

// Récupère les détails d'une série (avec crédits et vidéos)
async function getTVDetails(tvId) {
  return tmdbFetch(`/tv/${tvId}`, `&append_to_response=credits,videos`);
}

// Récupère les séries similaires à une série donnée
async function getSimilarSeries(tvId, page = 1) {
  return tmdbFetch(`/tv/${tvId}/similar`, `&page=${page}`);
}

// Récupère les avis/commentaires d'une série
async function getTVReviews(tvId) {
  return tmdbFetch(`/tv/${tvId}/reviews`);
}

// === RECHERCHE ===
// Recherche globale (films et séries)
async function searchMulti(query) {
  return tmdbFetch("/search/multi", `&query=${encodeURIComponent(query)}`);
}
