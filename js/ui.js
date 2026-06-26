let commentsModal;
let reviewModal;

export function initUi() {
    const commentsElement = document.querySelector('#commentsModal');
    const reviewElement = document.querySelector('#reviewModal');

    if (commentsElement) commentsModal = new bootstrap.Modal(commentsElement);
    if (reviewElement) reviewModal = new bootstrap.Modal(reviewElement);
}

export function renderLoading(container) {
    if (!container) return;
    container.textContent = '';

    for (let index = 0; index < 6; index += 1) {
        const col = document.createElement('div');
        col.className = 'col';

        const card = document.createElement('article');
        card.className = 'card h-100 border-0 shadow-sm placeholder-glow';
        card.setAttribute('aria-hidden', 'true');

        const image = document.createElement('div');
        image.className = 'placeholder ratio ratio-16x9';

        const body = document.createElement('div');
        body.className = 'card-body';

        const title = document.createElement('span');
        title.className = 'placeholder col-7 mb-3 d-block';

        const line = document.createElement('span');
        line.className = 'placeholder col-12 mb-2 d-block';

        const shortLine = document.createElement('span');
        shortLine.className = 'placeholder col-8 d-block';

        body.append(title, line, shortLine);
        card.append(image, body);
        col.appendChild(card);
        container.appendChild(col);
    }
}

export function renderSongs(songs, container) {
    if (!container) return;
    container.textContent = '';

    songs.forEach(song => {
        const col = document.createElement('div');
        col.className = 'col';

        const card = document.createElement('article');
        card.className = 'card h-100 border-0 shadow-sm interactive-card overflow-hidden';

        const image = document.createElement('img');
        image.className = 'card-img-top song-cover';
        image.src = song.image;
        image.alt = `Imagen relacionada con ${song.genre} y la canción ${song.song}`;
        image.loading = 'lazy';

        const body = document.createElement('div');
        body.className = 'card-body p-4 d-flex flex-column';

        const genre = document.createElement('p');
        genre.className = 'text-uppercase text-brand fw-bold small mb-2';
        genre.textContent = song.genre;

        const title = document.createElement('h3');
        title.className = 'h5 card-title';
        title.textContent = song.song;

        const artist = document.createElement('p');
        artist.className = 'mb-2';
        artist.textContent = `${song.artist} · ${song.year}`;

        const description = document.createElement('p');
        description.className = 'text-body-secondary flex-grow-1';
        description.textContent = song.description;

        const rating = document.createElement('span');
        rating.className = 'badge rounded-pill rating-pill mb-3 align-self-start';
        rating.textContent = song.averageRating ? `Promedio: ${song.averageRating}/10` : 'Sin calificación';

        const actions = document.createElement('div');
        actions.className = 'd-flex gap-2 mt-auto';

        const commentsButton = document.createElement('button');
        commentsButton.className = 'btn btn-outline-brand btn-sm';
        commentsButton.type = 'button';
        commentsButton.textContent = `Comentarios (${song.reviewCount})`;
        commentsButton.disabled = song.reviewCount === 0;
        commentsButton.addEventListener('click', () => showComments(song));

        const addButton = document.createElement('button');
        addButton.className = 'btn btn-brand btn-sm';
        addButton.type = 'button';
        addButton.textContent = '+ Comentar';
        addButton.addEventListener('click', () => openReviewForm(song));

        actions.append(commentsButton, addButton);
        body.append(genre, title, artist, description, rating, actions);
        card.append(image, body);
        col.appendChild(card);
        container.appendChild(col);
    });
}

export function showError(container, message) {
    if (!container) return;
    container.textContent = '';

    const alert = document.createElement('p');
    alert.className = 'alert alert-warning mb-0';
    alert.textContent = message;
    container.appendChild(alert);
}

export function bindReviewForm(onSubmit) {
    const form = document.querySelector('#review-form');
    if (!form) return;

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const status = document.querySelector('#review-status');
        const songId = form.querySelector('#song-id');
        const comment = form.querySelector('#review-comment');
        const rating = form.querySelector('#review-rating');
        const numericRating = Number(rating.value);

        resetFieldState([comment, rating], status);

        const validComment = Boolean(comment.value.trim());
        const validRating = Number.isInteger(numericRating) && numericRating >= 1 && numericRating <= 10;
        comment.classList.toggle('is-invalid', !validComment);
        rating.classList.toggle('is-invalid', !validRating);

        if (!validComment || !validRating) {
            showStatus(status, 'Completa el comentario y una calificación entre 1 y 10.', 'danger');
            return;
        }

        const button = form.querySelector('button[type="submit"]');
        button.disabled = true;
        button.textContent = 'Enviando...';
        showStatus(status, 'Guardando comentario en el servidor.', 'info');

        try {
            await onSubmit({
                songId: songId.value,
                comment: comment.value,
                rating: numericRating
            });
            showStatus(status, 'Comentario guardado correctamente.', 'success');
            setTimeout(() => {
                reviewModal?.hide();
                form.reset();
                resetFieldState([comment, rating], status);
            }, 700);
        } catch (error) {
            console.error(error);
            showStatus(status, error.message || 'No fue posible guardar el comentario.', 'danger');
        } finally {
            button.disabled = false;
            button.textContent = 'Enviar';
        }
    });
}

function showComments(song) {
    const title = document.querySelector('#commentsModalTitle');
    const body = document.querySelector('#commentsModalBody');

    title.textContent = `Comentarios de ${song.song}`;
    body.textContent = '';

    song.reviews.forEach(review => {
        const item = document.createElement('div');
        item.className = 'border-bottom pb-3 mb-3';

        const rating = document.createElement('p');
        rating.className = 'fw-bold mb-1';
        rating.textContent = `Calificación: ${review.rating}/10`;

        const comment = document.createElement('p');
        comment.className = 'mb-0';
        comment.textContent = review.comment;

        item.append(rating, comment);
        body.appendChild(item);
    });

    commentsModal?.show();
}

function openReviewForm(song) {
    const title = document.querySelector('#reviewModalTitle');
    const songId = document.querySelector('#song-id');
    const form = document.querySelector('#review-form');
    const status = document.querySelector('#review-status');

    title.textContent = `Agregar comentario a ${song.song}`;
    songId.value = song.id;
    form.reset();
    resetFieldState([form.querySelector('#review-comment'), form.querySelector('#review-rating')], status);
    reviewModal?.show();
}

function resetFieldState(fields, status) {
    fields.forEach(field => field.classList.remove('is-valid', 'is-invalid'));
    if (status) {
        status.className = 'alert d-none mb-0';
        status.textContent = '';
    }
}

function showStatus(status, message, type) {
    status.className = `alert alert-${type} mb-0`;
    status.textContent = message;
}
