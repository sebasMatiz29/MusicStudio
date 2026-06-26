import { createReview } from '../../domain/models/Review.js';

export function createReviewService({ songRepository, reviewRepository }) {
    return {
        async createReview(payload) {
            const review = createReview(payload);
            const errors = await validateReview(review, songRepository);

            if (errors.length > 0) {
                const error = new Error('La información del comentario no es válida.');
                error.statusCode = 400;
                error.details = errors;
                throw error;
            }

            return reviewRepository.save(review);
        }
    };
}

async function validateReview(review, songRepository) {
    const errors = [];
    const ratingIsValid = Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 10;

    if (!review.songId) errors.push('La canción es obligatoria.');
    if (!review.comment) errors.push('El comentario es obligatorio.');
    if (review.comment.length > 500) errors.push('El comentario no puede superar los 500 caracteres.');
    if (!ratingIsValid) errors.push('La calificación debe ser un número entero entre 1 y 10.');

    if (review.songId) {
        const song = await songRepository.findById(review.songId);
        if (!song) errors.push('La canción seleccionada no existe.');
    }

    return errors;
}
