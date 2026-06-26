export function createSong(song, reviews = []) {
    const songReviews = reviews.filter(review => review.songId === song.id);
    const averageRating = calculateAverage(songReviews);

    return {
        id: String(song.id ?? '').trim(),
        genre: String(song.genre ?? '').trim(),
        artist: String(song.artist ?? '').trim(),
        song: String(song.song ?? '').trim(),
        year: Number(song.year),
        image: String(song.image ?? '').trim(),
        description: String(song.description ?? '').trim(),
        averageRating,
        reviewCount: songReviews.length,
        reviews: songReviews
    };
}

function calculateAverage(reviews) {
    if (reviews.length === 0) return null;

    const total = reviews.reduce((sum, review) => sum + Number(review.rating), 0);
    return Number((total / reviews.length).toFixed(1));
}
