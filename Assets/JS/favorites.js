// === Gestion des favoris (localStorage) ===
const FAVORITES_KEY = "cinetech_favorites";

// Récupère tous les favoris depuis le localStorage
function getFavorites() {
  const favorites = localStorage.getItem(FAVORITES_KEY);
  return favorites ? JSON.parse(favorites) : [];
}

// Sauvegarde les favoris dans le localStorage
function saveFavorites(favorites) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

// Ajoute un élément aux favoris (retourne true si ajouté, false si déjà existant)
function addToFavorites(item) {
  const favorites = getFavorites();
  const exists = favorites.find(
    (fav) => fav.id === item.id && fav.type === item.type
  );

  if (!exists) {
    favorites.push(item);
    saveFavorites(favorites);
    return true;
  }
  return false;
}

// Retire un élément des favoris
function removeFromFavorites(id, type) {
  let favorites = getFavorites();
  favorites = favorites.filter((fav) => !(fav.id === id && fav.type === type));
  saveFavorites(favorites);
}

// Vérifie si un élément est dans les favoris
function isFavorite(id, type) {
  const favorites = getFavorites();
  return favorites.some((fav) => fav.id === id && fav.type === type);
}

// Ajoute ou retire un élément des favoris (toggle)
function toggleFavorite(item) {
  if (isFavorite(item.id, item.type)) {
    removeFromFavorites(item.id, item.type);
    return false; // Retiré
  } else {
    addToFavorites(item);
    return true; // Ajouté
  }
}
