export function createReview({ songId, comment, rating }) {
    return {
        songId: String(songId ?? '').trim(),
        comment: String(comment ?? '').trim(),
        rating: Number(rating),
        createdAt: new Date().toISOString()
    };
}
