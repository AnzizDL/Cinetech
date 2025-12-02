// === Gestion des commentaires utilisateurs (localStorage) ===
const COMMENTS_KEY = "cinetech_comments";

// Récupère tous les commentaires depuis le localStorage
function getComments() {
  const comments = localStorage.getItem(COMMENTS_KEY);
  return comments ? JSON.parse(comments) : [];
}

// Sauvegarde les commentaires dans le localStorage
function saveComments(comments) {
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
}

// Ajoute un commentaire ou une réponse
// parentId = null pour un commentaire principal, sinon ID du commentaire parent
function addComment(itemId, itemType, commentText, userName, parentId = null) {
  const comments = getComments();
  const newComment = {
    id: Date.now(), // Timestamp comme ID unique
    itemId: parseInt(itemId),
    itemType, // "movie" ou "tv"
    userName: userName || "Utilisateur anonyme",
    text: commentText,
    date: new Date().toISOString(),
    parentId, // null = commentaire principal, sinon = réponse
  };
  comments.push(newComment);
  saveComments(comments);
  return newComment;
}

// Récupère tous les commentaires pour un film ou une série
function getCommentsForItem(itemId, itemType) {
  const comments = getComments();
  return comments.filter(
    (c) => c.itemId === parseInt(itemId) && c.itemType === itemType
  );
}

// Récupère les réponses d'un commentaire spécifique
function getRepliesForComment(commentId) {
  const comments = getComments();
  return comments.filter((c) => c.parentId === commentId);
}
