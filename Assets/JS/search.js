// === Barre de recherche avec auto-complétion ===

const searchInput = document.getElementById("search-input");
const searchResults = document.getElementById("search-results");
let searchTimeout;

// Écoute les saisies avec debounce de 300ms
searchInput.addEventListener("input", (e) => {
  const query = e.target.value.trim();
  clearTimeout(searchTimeout);

  // Masque les résultats si moins de 2 caractères
  if (query.length < 2) {
    searchResults.innerHTML = "";
    searchResults.style.display = "none";
    return;
  }

  // Effectue la recherche après 300ms d'inactivité
  searchTimeout = setTimeout(async () => {
    try {
      const data = await searchMulti(query);
      displayResults(data.results.slice(0, 8)); // Affiche max 8 résultats
    } catch (error) {
      console.error("Erreur recherche:", error);
    }
  }, 300);
});

// Affiche les résultats de recherche dans le dropdown
function displayResults(results) {
  if (results.length === 0) {
    searchResults.innerHTML = "<p>Aucun résultat trouvé</p>";
    searchResults.style.display = "block";
    return;
  }

  // Filtre uniquement les films et séries (pas les personnes)
  const filteredResults = results.filter(
    (item) => item.media_type === "movie" || item.media_type === "tv"
  );

  searchResults.innerHTML = filteredResults
    .map((item) => {
      const title = item.title || item.name;
      const year = item.release_date || item.first_air_date;
      const poster = item.poster_path
        ? IMG_BASE_URL + item.poster_path
        : "Assets/Images/placeholder.jpg";
      const type = item.media_type === "movie" ? "film" : "serie";
      const detailPage =
        type === "film" ? "film-details.html" : "serie-details.html";

      return (
        '<div class="search-item" onclick="window.location.href=\'' +
        detailPage +
        "?id=" +
        item.id +
        '\'"><img src="' +
        poster +
        '" alt="' +
        title +
        '"><div class="search-info"><h4>' +
        title +
        "</h4><p>" +
        (year ? year.split("-")[0] : "N/A") +
        " • " +
        (type === "film" ? "Film" : "Série") +
        "</p></div></div>"
      );
    })
    .join("");

  searchResults.style.display = "block";
}

// Masque les résultats si clic en dehors de la barre de recherche
document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-box")) {
    searchResults.innerHTML = "";
    searchResults.style.display = "none";
  }
});
