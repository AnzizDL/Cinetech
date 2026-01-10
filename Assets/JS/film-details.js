// === Page détails d'un film ===

// Récupère l'ID du film depuis l'URL (?id=123)
function getMovieIdFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

// Formate la durée en heures et minutes
function formatRuntime(minutes) {
  if (!minutes) return "-";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}min`;
}

// Formate un montant en euros avec des points comme séparateurs
function formatCurrency(amount) {
  if (!amount || amount === 0) return "-";
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €";
}

// Crée une carte pour afficher un acteur du casting
function createCastCard(actor) {
  const card = document.createElement("article");
  card.classList.add("cast-card");

  const img = document.createElement("img");
  img.src = actor.profile_path
    ? `https://image.tmdb.org/t/p/w200${actor.profile_path}`
    : "https://via.placeholder.com/200x300?text=Photo+non+disponible";
  img.alt = actor.name;
  img.classList.add("cast-photo");

  const name = document.createElement("h4");
  name.textContent = actor.name;
  name.classList.add("cast-name");

  const character = document.createElement("p");
  character.textContent = actor.character;
  character.classList.add("cast-character");

  card.appendChild(img);
  card.appendChild(name);
  card.appendChild(character);

  return card;
}

// Crée une carte cliquable pour un film similaire
function createSimilarCard(movie) {
  const card = document.createElement("article");
  card.classList.add("card");

  card.style.cursor = "pointer";
  card.addEventListener("click", () => {
    window.location.href = `film-details.html?id=${movie.id}`;
  });

  const img = document.createElement("img");
  img.src = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : "https://via.placeholder.com/300x450?text=Pas+d'image";
  img.alt = movie.title;

  const title = document.createElement("h3");
  title.textContent = movie.title;

  card.appendChild(img);
  card.appendChild(title);

  return card;
}

// Charge et affiche tous les détails du film
async function loadMovieDetails() {
  const movieId = getMovieIdFromURL();

  if (!movieId) {
    alert("Aucun film spécifié !");
    window.location.href = "films.html";
    return;
  }

  try {
    const movie = await getMovieDetails(movieId);

    const heroSection = document.getElementById("hero-section");
    if (movie.backdrop_path) {
      heroSection.style.backgroundImage = `url(https://image.tmdb.org/t/p/original${movie.backdrop_path})`;
    }

    document.getElementById("movie-title").textContent = movie.title;
    document.getElementById("movie-year").textContent = movie.release_date
      ? movie.release_date.substring(0, 4)
      : "Année inconnue";
    document.getElementById("movie-duration").textContent = formatRuntime(
      movie.runtime
    );
    document.getElementById("rating-value").textContent = movie.vote_average
      ? movie.vote_average.toFixed(1) + "/10"
      : "N/A";

    const posterImg = document.getElementById("movie-poster");
    posterImg.src = movie.poster_path
      ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
      : "https://via.placeholder.com/300x450?text=Pas+d'image";
    posterImg.alt = movie.title;

    document.getElementById("movie-overview").textContent =
      movie.overview || "Aucun synopsis disponible.";
    document.getElementById("movie-genres").textContent =
      movie.genres.map((g) => g.name).join(", ") || "-";
    document.getElementById("movie-country").textContent =
      movie.production_countries.length > 0
        ? movie.production_countries.map((c) => c.name).join(", ")
        : "-";
    document.getElementById("movie-release").textContent = movie.release_date
      ? new Date(movie.release_date).toLocaleDateString("fr-FR")
      : "-";
    document.getElementById("movie-budget").textContent = formatCurrency(
      movie.budget
    );
    document.getElementById("movie-revenue").textContent = formatCurrency(
      movie.revenue
    );

    const director = movie.credits.crew.find(
      (person) => person.job === "Director"
    );
    document.getElementById("movie-director").textContent = director
      ? director.name
      : "Inconnu";

    const castContainer = document.getElementById("cast-container");
    castContainer.innerHTML = "";
    movie.credits.cast.slice(0, 12).forEach((actor) => {
      castContainer.appendChild(createCastCard(actor));
    });

    // Configure le bouton favoris
    setupFavoriteButton(movie);
    // Charge les bandes annonces
    loadTrailers(movie);
    // Initialise le formulaire de commentaires
    setupCommentsForm(movieId);
    // Charge les commentaires et avis
    loadComments(movieId);
    // Charge les films similaires
    loadSimilarMovies(movieId);
  } catch (error) {
    console.error("Erreur:", error);
    alert("Erreur lors du chargement du film.");
  }
}

// Configure le bouton d'ajout/retrait des favoris
function setupFavoriteButton(movie) {
  const favoriteBtn = document.getElementById("favorite-btn");
  const favoriteItem = {
    id: movie.id,
    type: "movie",
    title: movie.title,
    poster_path: movie.poster_path,
  };

  // Met à jour le texte et l'état visuel du bouton
  function updateButton() {
    if (isFavorite(movie.id, "movie")) {
      favoriteBtn.classList.add("is-favorite");
      favoriteBtn.querySelector(".btn-text").textContent =
        "Retirer des favoris";
    } else {
      favoriteBtn.classList.remove("is-favorite");
      favoriteBtn.querySelector(".btn-text").textContent =
        "Ajouter aux favoris";
    }
  }

  updateButton();

  favoriteBtn.addEventListener("click", () => {
    toggleFavorite(favoriteItem);
    updateButton();
  });
}

// Charge et affiche les films similaires (max 8)
async function loadSimilarMovies(movieId) {
  try {
    const data = await getSimilarMovies(movieId);
    const similarContainer = document.getElementById("similar-container");
    similarContainer.innerHTML = "";

    const similarMovies = data.results.slice(0, 8);

    if (similarMovies.length === 0) {
      similarContainer.innerHTML = "<p>Aucun film similaire trouvé.</p>";
      return;
    }

    similarMovies.forEach((movie) => {
      similarContainer.appendChild(createSimilarCard(movie));
    });
  } catch (error) {
    console.error("Erreur:", error);
  }
}

// Charge tous les commentaires (avis TMDB + commentaires utilisateur)
async function loadComments(movieId) {
  const commentsContainer = document.getElementById("comments-container");
  commentsContainer.innerHTML = "";

  try {
    // Récupère les avis depuis l'API TMDB
    const apiReviews = await getMovieReviews(movieId);
    // Récupère les commentaires utilisateur depuis localStorage
    const userComments = getCommentsForItem(movieId, "movie");

    // Affiche les avis TMDB (max 5)
    if (apiReviews.results.length > 0) {
      const apiSection = document.createElement("div");
      apiSection.innerHTML = "<h3>Avis de la communauté TMDB</h3>";
      apiReviews.results.slice(0, 5).forEach((review) => {
        apiSection.appendChild(createAPIReviewCard(review));
      });
      commentsContainer.appendChild(apiSection);
    }

    // Affiche les commentaires utilisateur (seulement les commentaires principaux, pas les réponses)
    if (userComments.length > 0) {
      const userSection = document.createElement("div");
      userSection.innerHTML = "<h3>Commentaires des utilisateurs</h3>";
      userComments
        .filter((c) => !c.parentId)
        .forEach((comment) => {
          userSection.appendChild(createCommentCard(comment, movieId, "movie"));
        });
      commentsContainer.appendChild(userSection);
    }

    if (apiReviews.results.length === 0 && userComments.length === 0) {
      commentsContainer.innerHTML = "<p>Aucun commentaire pour le moment.</p>";
    }
  } catch (error) {
    console.error("Erreur:", error);
  }
}

// Crée une carte pour afficher un avis provenant de l'API TMDB
function createAPIReviewCard(review) {
  const card = document.createElement("div");
  card.classList.add("comment-card", "api-review");

  // Tronque le contenu si trop long
  const content =
    review.content.length > 300
      ? review.content.substring(0, 300) + "..."
      : review.content;

  card.innerHTML = `
    <div class="comment-header">
      <strong>${review.author}</strong>
      <span class="comment-date">${new Date(
        review.created_at
      ).toLocaleDateString("fr-FR")}</span>
    </div>
    <div class="comment-content">${content}</div>
  `;

  return card;
}

// Crée une carte pour afficher un commentaire utilisateur avec ses réponses
function createCommentCard(comment, itemId, itemType) {
  const card = document.createElement("div");
  card.classList.add("comment-card", "user-comment");

  // Récupère toutes les réponses à ce commentaire
  const replies = getRepliesForComment(comment.id);

  card.innerHTML = `
    <div class="comment-header">
      <strong>${comment.userName}</strong>
      <span class="comment-date">${new Date(comment.date).toLocaleDateString(
        "fr-FR"
      )}</span>
    </div>
    <div class="comment-content">${comment.text}</div>
    <button class="reply-btn" data-comment-id="${comment.id}">Répondre</button>
    <div class="reply-form" id="reply-form-${
      comment.id
    }" style="display: none;">
      <textarea placeholder="Votre réponse..." class="reply-textarea"></textarea>
      <button class="reply-submit-btn">Envoyer</button>
    </div>
  `;

  if (replies.length > 0) {
    const repliesContainer = document.createElement("div");
    repliesContainer.classList.add("replies-container");
    replies.forEach((reply) => {
      const replyCard = document.createElement("div");
      replyCard.classList.add("reply-card");
      replyCard.innerHTML = `
        <div class="comment-header">
          <strong>${reply.userName}</strong>
          <span class="comment-date">${new Date(reply.date).toLocaleDateString(
            "fr-FR"
          )}</span>
        </div>
        <div class="comment-content">${reply.text}</div>
      `;
      repliesContainer.appendChild(replyCard);
    });
    card.appendChild(repliesContainer);
  }

  // Affiche/masque le formulaire de réponse
  card.querySelector(".reply-btn").addEventListener("click", () => {
    const replyForm = document.getElementById(`reply-form-${comment.id}`);
    replyForm.style.display =
      replyForm.style.display === "none" ? "block" : "none";
  });

  // Enregistre une réponse à ce commentaire
  card.querySelector(".reply-submit-btn").addEventListener("click", () => {
    const textarea = card.querySelector(".reply-textarea");
    const replyText = textarea.value.trim();
    if (replyText) {
      addComment(itemId, itemType, replyText, "Utilisateur", comment.id);
      textarea.value = "";
      loadComments(itemId);
    }
  });

  return card;
}
// Charge et affiche les bandes annonces
async function loadTrailers(movie) {
  const trailersContainer = document.getElementById("trailers-container");
  trailersContainer.innerHTML = "";

  if (!movie.videos || !movie.videos.results) {
    trailersContainer.innerHTML = "<p>Aucune bande annonce disponible.</p>";
    return;
  }

  // Filtre les vidéos de type "Trailer" ou "Teaser"
  const trailers = movie.videos.results.filter(
    (video) =>
      video.site === "YouTube" &&
      (video.type === "Trailer" || video.type === "Teaser")
  );

  if (trailers.length === 0) {
    trailersContainer.innerHTML = "<p>Aucune bande annonce disponible.</p>";
    return;
  }

  trailers.forEach((trailer) => {
    trailersContainer.appendChild(createTrailerCard(trailer));
  });
}

// Crée une carte pour une bande annonce
function createTrailerCard(trailer) {
  const card = document.createElement("article");
  card.classList.add("trailer-card");

  const thumbnailDiv = document.createElement("div");
  thumbnailDiv.classList.add("trailer-thumbnail");

  const img = document.createElement("img");
  img.src = `https://img.youtube.com/vi/${trailer.key}/maxresdefault.jpg`;
  img.alt = trailer.name;
  img.onerror = function () {
    this.src = `https://img.youtube.com/vi/${trailer.key}/hqdefault.jpg`;
  };

  const playBtn = document.createElement("div");
  playBtn.classList.add("trailer-play-btn");
  playBtn.textContent = "▶";

  thumbnailDiv.appendChild(img);
  thumbnailDiv.appendChild(playBtn);

  const infoDiv = document.createElement("div");
  infoDiv.classList.add("trailer-info");

  const titleDiv = document.createElement("div");
  titleDiv.classList.add("trailer-name");
  titleDiv.textContent = trailer.name;

  const typeDiv = document.createElement("div");
  typeDiv.classList.add("trailer-type");
  typeDiv.textContent = trailer.type;

  const langDiv = document.createElement("div");
  langDiv.classList.add("trailer-lang");
  langDiv.textContent = `${trailer.iso_639_1.toUpperCase()} • YouTube`;

  infoDiv.appendChild(titleDiv);
  infoDiv.appendChild(typeDiv);
  infoDiv.appendChild(langDiv);

  card.appendChild(thumbnailDiv);
  card.appendChild(infoDiv);

  // Ouvre la vidéo dans une modal au clic
  card.addEventListener("click", () => {
    openVideoModal(trailer.key, trailer.name);
  });

  return card;
}

// Ouvre une modal avec la vidéo YouTube
function openVideoModal(videoKey, videoName) {
  // Crée la modal si elle n'existe pas
  let modal = document.getElementById("video-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "video-modal";
    modal.classList.add("video-modal");

    const content = document.createElement("div");
    content.classList.add("video-modal-content");

    const closeBtn = document.createElement("button");
    closeBtn.classList.add("close-modal");
    closeBtn.textContent = "✕";
    closeBtn.addEventListener("click", closeVideoModal);

    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube.com/embed/${videoKey}?autoplay=1`;
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;

    content.appendChild(closeBtn);
    content.appendChild(iframe);
    modal.appendChild(content);
    document.body.appendChild(modal);

    // Ferme la modal au clic en dehors de la vidéo
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeVideoModal();
      }
    });
  } else {
    // Met à jour la vidéo si la modal existe déjà
    const iframe = modal.querySelector("iframe");
    iframe.src = `https://www.youtube.com/embed/${videoKey}?autoplay=1`;
  }

  modal.classList.add("active");
}

// Ferme la modal vidéo
function closeVideoModal() {
  const modal = document.getElementById("video-modal");
  if (modal) {
    modal.classList.remove("active");
    modal.querySelector("iframe").src = ""; // Arrête la vidéo
  }
}

// Ferme la modal avec la touche Escape
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeVideoModal();
  }
});
// Configure le formulaire d'ajout de commentaire principal
function setupCommentsForm(movieId) {
  const addBtn = document.getElementById("add-comment-btn");
  addBtn.addEventListener("click", () => {
    const userName = document.getElementById("user-name").value.trim();
    const commentText = document.getElementById("comment-text").value.trim();

    if (commentText) {
      addComment(movieId, "movie", commentText, userName);
      document.getElementById("user-name").value = "";
      document.getElementById("comment-text").value = "";
      loadComments(movieId);
    }
  });
}

// Initialisation au chargement de la page
document.addEventListener("DOMContentLoaded", loadMovieDetails);
