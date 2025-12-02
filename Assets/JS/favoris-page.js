// === Page liste des favoris ===

// Crée une carte cliquable pour un élément favori avec bouton "Retirer"
function createFavoriteCard(item) {
  const card = document.createElement("article");
  card.classList.add("card");

  const img = document.createElement("img");
  img.src = item.poster_path
    ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
    : "https://via.placeholder.com/300x450?text=Pas+d'image";
  img.alt = item.title;

  const title = document.createElement("h3");
  title.textContent = item.title;

  // Bouton pour retirer des favoris
  const removeBtn = document.createElement("button");
  removeBtn.textContent = "Retirer";
  removeBtn.classList.add("remove-favorite-btn");
  removeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    removeFromFavorites(item.id, item.type);
    loadFavorites();
  });

  // Redirige vers la page de détails au clic
  card.style.cursor = "pointer";
  card.addEventListener("click", () => {
    const page =
      item.type === "movie" ? "film-details.html" : "serie-details.html";
    window.location.href = `${page}?id=${item.id}`;
  });

  card.appendChild(img);
  card.appendChild(title);
  card.appendChild(removeBtn);

  return card;
}

// Charge et affiche tous les favoris depuis localStorage
function loadFavorites() {
  const container = document.getElementById("favorites-container");
  const emptyMessage = document.getElementById("empty-message");
  const favorites = getFavorites();

  container.innerHTML = "";

  // Affiche un message si aucun favori
  if (favorites.length === 0) {
    emptyMessage.style.display = "block";
    return;
  }

  emptyMessage.style.display = "none";
  favorites.forEach((item) => {
    container.appendChild(createFavoriteCard(item));
  });
}

// Initialisation au chargement de la page
document.addEventListener("DOMContentLoaded", loadFavorites);
