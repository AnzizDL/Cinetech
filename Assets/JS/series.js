// === Page liste des séries (avec pagination) ===

// Crée une carte cliquable pour une série
function createCard(item) {
  const card = document.createElement("article");
  card.classList.add("card");

  card.style.cursor = "pointer";
  card.addEventListener("click", () => {
    window.location.href = `serie-details.html?id=${item.id}`;
  });

  const img = document.createElement("img");
  img.src = item.poster_path
    ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
    : "https://via.placeholder.com/300x450?text=Pas+d'image";
  img.alt = item.name || "Série";

  const title = document.createElement("h3");
  title.textContent = item.name;

  card.appendChild(img);
  card.appendChild(title);

  return card;
}

// Variables de pagination
let currentPage = 1;
let totalPages = 1;

// Charge et affiche les séries d'une page spécifique
async function loadSeries(page = 1) {
  const container = document.getElementById("series-container");
  const pageInfo = document.getElementById("page-info");

  try {
    const data = await getPopularSeries(page);
    currentPage = data.page;
    totalPages = Math.min(data.total_pages, 500); // Limite à 500 pages

    // Vide le conteneur et affiche les nouvelles séries
    container.innerHTML = "";
    data.results.forEach((tv) => {
      container.appendChild(createCard(tv));
    });

    // Met à jour l'affichage de la pagination
    pageInfo.textContent = `Page ${currentPage} / ${totalPages}`;
    updateButtons();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (error) {
    console.error("Erreur:", error);
    container.innerHTML = "<p>Erreur lors du chargement.</p>";
  }
}

// Active/désactive les boutons de pagination
function updateButtons() {
  const prevBtn = document.getElementById("prev-page");
  const nextBtn = document.getElementById("next-page");

  prevBtn.disabled = currentPage <= 1;
  nextBtn.disabled = currentPage >= totalPages;
}

// Initialisation au chargement de la page
document.addEventListener("DOMContentLoaded", () => {
  const prevBtn = document.getElementById("prev-page");
  const nextBtn = document.getElementById("next-page");

  // Gestion des clics sur les boutons
  prevBtn.addEventListener("click", () => {
    if (currentPage > 1) loadSeries(currentPage - 1);
  });

  nextBtn.addEventListener("click", () => {
    if (currentPage < totalPages) loadSeries(currentPage + 1);
  });

  // Charge la première page
  loadSeries(1);
});
