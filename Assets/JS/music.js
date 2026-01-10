// === Gestion de la musique de fond persistante ===

const audio = document.getElementById('background-music');
const btn = document.getElementById('music-toggle');

// Vérifier si l'audio existe
const audioExists = audio && audio.querySelector('source');

let isPlaying = sessionStorage.getItem('musicPlaying') !== 'false';

const update = () => {
    if (!btn) return;
    
    btn.textContent = isPlaying ? 'Musique ON' : 'Musique OFF';
    btn.classList.toggle('music-on', isPlaying);
    sessionStorage.setItem('musicPlaying', isPlaying);
    
    if (!audioExists) return; // Si pas d'audio, ne rien faire
    
    if (isPlaying) {
        audio.currentTime = parseFloat(sessionStorage.getItem('audioTime') || 0);
        audio.play().catch(() => isPlaying = false);
    } else {
        audio.pause();
    }
};

// Sauvegarde le temps de lecture toutes les secondes
if (audioExists) {
    audio.addEventListener('timeupdate', () => {
        sessionStorage.setItem('audioTime', audio.currentTime);
    });
}

if (btn) {
    btn.addEventListener('click', () => {
        if (audioExists) {
            isPlaying = !isPlaying;
            update();
        }
    });
}

document.readyState === 'loading' 
    ? document.addEventListener('DOMContentLoaded', update) 
    : update();
