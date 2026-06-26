import { createReview, getSongs } from './api.js';
import { initTheme } from './theme.js';
import { bindReviewForm, initUi, renderLoading, renderSongs, showError } from './ui.js';

const songsContainer = document.querySelector('#songs-container');

document.addEventListener('DOMContentLoaded', async () => {
    initTheme();
    initUi();
    bindReviewForm(handleReviewSubmit);
    await loadSongs();
});

async function loadSongs() {
    renderLoading(songsContainer);

    try {
        const songs = await getSongs();
        renderSongs(songs, songsContainer);
    } catch (error) {
        console.error(error);
        showError(songsContainer, 'No fue posible cargar la galería musical en este momento.');
    }
}

async function handleReviewSubmit(review) {
    await createReview(review);
    await loadSongs();
}
