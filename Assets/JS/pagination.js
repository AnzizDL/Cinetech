// assets/js/films.js

// Même logique de carte que sur l'accueil
function createCard(item) {
    const card = document.createElement("article");
    card.classList.add("card");

    const img = document.createElement("img");
    img.src = item.poster_path
        ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
        : "https://via.placeholder.com/300x450?text=Pas+d'image";
    img.alt = item.title || "Film";

    const title = document.createElement("h3");
    title.textContent = item.title;

    card.appendChild(img);
    card.appendChild(title);

    return card;
}

let currentPage = 1;
let totalPages = 1; // sera mis à jour par l'API (TMDB renvoie total_pages)

async function loadFilms(page = 1) {
    const container = document.getElementById("films-container");
    const pageInfo = document.getElementById("page-info");

    try {
        const data = await getPopularMovies(page);
        currentPage = data.page;
        totalPages = Math.min(data.total_pages, 500); // TMDB limite à 500

        // vider le container
        container.innerHTML = "";

        data.results.forEach(movie => {
            container.appendChild(createCard(movie));
        });

        // mettre à jour l'affichage de la pagination
        pageInfo.textContent = `Page ${currentPage} / ${totalPages}`;
        updateButtons();

    } catch (error) {
        console.error(error);
    }
}

function updateButtons() {
    const prevBtn = document.getElementById("prev-page");
    const nextBtn = document.getElementById("next-page");

    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = currentPage >= totalPages;
}

document.addEventListener("DOMContentLoaded", () => {
    const prevBtn = document.getElementById("prev-page");
    const nextBtn = document.getElementById("next-page");

    prevBtn.addEventListener("click", () => {
        if (currentPage > 1) {
            loadFilms(currentPage - 1);
        }
    });

    nextBtn.addEventListener("click", () => {
        if (currentPage < totalPages) {
            loadFilms(currentPage + 1);
        }
    });

    // première charge
    loadFilms(1);
});
