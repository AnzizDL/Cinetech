// === Page d'accueil ===

// Crée une carte cliquable pour un film ou une série
function createCard(item, type) {
  const card = document.createElement("article");
  card.classList.add("card");

  // Redirige vers la page de détails au clic
  card.style.cursor = "pointer";
  card.addEventListener("click", () => {
    if (type === "movie") {
      window.location.href = `film-details.html?id=${item.id}`;
    } else {
      window.location.href = `serie-details.html?id=${item.id}`;
    }
  });

  // Image du poster
  const img = document.createElement("img");
  img.src = item.poster_path
    ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
    : "https://via.placeholder.com/300x450?text=Pas+d'image";
  img.alt = item.title || item.name;

  // Titre
  const title = document.createElement("h3");
  title.textContent = item.title || item.name;

  card.appendChild(img);
  card.appendChild(title);

  return card;
}

// Charge et affiche 8 films et 8 séries populaires
async function loadHome() {
  const filmsContainer = document.getElementById("films-container");
  const seriesContainer = document.getElementById("series-container");

  try {
    // Récupère les données depuis l'API
    const moviesData = await getPopularMovies();
    const seriesData = await getPopularSeries();

    // Affiche les 8 premiers films
    moviesData.results.slice(0, 8).forEach((movie) => {
      filmsContainer.appendChild(createCard(movie, "movie"));
    });

    // Affiche les 8 premières séries
    seriesData.results.slice(0, 8).forEach((tv) => {
      seriesContainer.appendChild(createCard(tv, "tv"));
    });
  } catch (error) {
    console.error("Erreur:", error);
  }
}

// Lance le chargement au chargement de la page
document.addEventListener("DOMContentLoaded", loadHome);
