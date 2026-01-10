// === Gestion de la musique de fond persistante ===

const audio = document.getElementById('background-music');
const btn = document.getElementById('music-toggle');

let isPlaying = sessionStorage.getItem('musicPlaying') !== 'false';
const audioSrc = 'assets/audio/Stranger Things  Title Sequence [HD]  Netflix.mp3';

const update = () => {
    btn.textContent = isPlaying ? 'Musique ON' : 'Musique OFF';
    btn.classList.toggle('music-on', isPlaying);
    sessionStorage.setItem('musicPlaying', isPlaying);
    
    if (isPlaying) {
        audio.currentTime = parseFloat(sessionStorage.getItem('audioTime') || 0);
        audio.play().catch(() => isPlaying = false);
    } else {
        audio.pause();
    }
};

// Sauvegarde le temps de lecture toutes les secondes
audio?.addEventListener('timeupdate', () => {
    sessionStorage.setItem('audioTime', audio.currentTime);
});

btn?.addEventListener('click', () => {
    isPlaying = !isPlaying;
    update();
});

document.readyState === 'loading' 
    ? document.addEventListener('DOMContentLoaded', update) 
    : update();
