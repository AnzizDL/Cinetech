// === Page détails d'une série ===

// Récupère l'ID de la série depuis l'URL (?id=123)
function getSerieIdFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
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

// Crée une carte cliquable pour une série similaire
function createSimilarCard(serie) {
  const card = document.createElement("article");
  card.classList.add("card");

  card.style.cursor = "pointer";
  card.addEventListener("click", () => {
    window.location.href = `serie-details.html?id=${serie.id}`;
  });

  const img = document.createElement("img");
  img.src = serie.poster_path
    ? `https://image.tmdb.org/t/p/w500${serie.poster_path}`
    : "https://via.placeholder.com/300x450?text=Pas+d'image";
  img.alt = serie.name;

  const title = document.createElement("h3");
  title.textContent = serie.name;

  card.appendChild(img);
  card.appendChild(title);

  return card;
}

// Charge et affiche tous les détails de la série
async function loadSerieDetails() {
  const serieId = getSerieIdFromURL();

  if (!serieId) {
    alert("Aucune série spécifiée !");
    window.location.href = "series.html";
    return;
  }

  try {
    const serie = await getTVDetails(serieId);

    const heroSection = document.getElementById("hero-section");
    if (serie.backdrop_path) {
      heroSection.style.backgroundImage = `url(https://image.tmdb.org/t/p/original${serie.backdrop_path})`;
    }

    document.getElementById("serie-title").textContent = serie.name;
    document.getElementById("serie-year").textContent = serie.first_air_date
      ? serie.first_air_date.substring(0, 4)
      : "Année inconnue";
    document.getElementById("serie-seasons").textContent = `${
      serie.number_of_seasons
    } saison${serie.number_of_seasons > 1 ? "s" : ""}`;
    document.getElementById("rating-value").textContent = serie.vote_average
      ? serie.vote_average.toFixed(1) + "/10"
      : "N/A";

    const posterImg = document.getElementById("serie-poster");
    posterImg.src = serie.poster_path
      ? `https://image.tmdb.org/t/p/w500${serie.poster_path}`
      : "https://via.placeholder.com/300x450?text=Pas+d'image";
    posterImg.alt = serie.name;

    document.getElementById("serie-overview").textContent =
      serie.overview || "Aucun synopsis disponible.";
    document.getElementById("serie-genres").textContent =
      serie.genres.map((g) => g.name).join(", ") || "-";
    document.getElementById("serie-country").textContent =
      serie.origin_country.join(", ") || "-";
    document.getElementById("serie-release").textContent = serie.first_air_date
      ? new Date(serie.first_air_date).toLocaleDateString("fr-FR")
      : "-";
    document.getElementById("serie-creators").textContent =
      serie.created_by.length > 0
        ? serie.created_by.map((c) => c.name).join(", ")
        : "Inconnu";

    const castContainer = document.getElementById("cast-container");
    castContainer.innerHTML = "";
    serie.credits.cast.slice(0, 12).forEach((actor) => {
      castContainer.appendChild(createCastCard(actor));
    });

    // Configure le bouton favoris
    setupFavoriteButton(serie);
    // Charge les bandes annonces
    loadTrailers(serie);
    // Initialise le formulaire de commentaires
    setupCommentsForm(serieId);
    // Charge les commentaires et avis
    loadComments(serieId);
    // Charge les séries similaires
    loadSimilarSeries(serieId);
  } catch (error) {
    console.error("Erreur:", error);
    alert("Erreur lors du chargement de la série.");
  }
}

// Configure le bouton d'ajout/retrait des favoris
function setupFavoriteButton(serie) {
  const favoriteBtn = document.getElementById("favorite-btn");
  const favoriteItem = {
    id: serie.id,
    type: "tv",
    title: serie.name,
    poster_path: serie.poster_path,
  };

  // Met à jour le texte et l'état visuel du bouton
  function updateButton() {
    if (isFavorite(serie.id, "tv")) {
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

// Charge et affiche les séries similaires (max 8)
async function loadSimilarSeries(serieId) {
  try {
    const data = await getSimilarSeries(serieId);
    const similarContainer = document.getElementById("similar-container");
    similarContainer.innerHTML = "";

    const similarSeries = data.results.slice(0, 8);

    if (similarSeries.length === 0) {
      similarContainer.innerHTML = "<p>Aucune série similaire trouvée.</p>";
      return;
    }

    similarSeries.forEach((serie) => {
      similarContainer.appendChild(createSimilarCard(serie));
    });
  } catch (error) {
    console.error("Erreur:", error);
  }
}

// Charge tous les commentaires (avis TMDB + commentaires utilisateur)
async function loadComments(serieId) {
  const commentsContainer = document.getElementById("comments-container");
  commentsContainer.innerHTML = "";

  try {
    // Récupère les avis depuis l'API TMDB
    const apiReviews = await getTVReviews(serieId);
    // Récupère les commentaires utilisateur depuis localStorage
    const userComments = getCommentsForItem(serieId, "tv");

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
          userSection.appendChild(createCommentCard(comment, serieId, "tv"));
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
async function loadTrailers(serie) {
  const trailersContainer = document.getElementById("trailers-container");
  trailersContainer.innerHTML = "";

  if (!serie.videos || !serie.videos.results) {
    trailersContainer.innerHTML = "<p>Aucune bande annonce disponible.</p>";
    return;
  }

  // Filtre les vidéos de type "Trailer" ou "Teaser"
  const trailers = serie.videos.results.filter(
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
function setupCommentsForm(serieId) {
  const addBtn = document.getElementById("add-comment-btn");
  addBtn.addEventListener("click", () => {
    const userName = document.getElementById("user-name").value.trim();
    const commentText = document.getElementById("comment-text").value.trim();

    if (commentText) {
      addComment(serieId, "tv", commentText, userName);
      document.getElementById("user-name").value = "";
      document.getElementById("comment-text").value = "";
      loadComments(serieId);
    }
  });
}

// Initialisation au chargement de la page
document.addEventListener("DOMContentLoaded", loadSerieDetails);
