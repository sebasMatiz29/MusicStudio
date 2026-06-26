export function createMusicService({ songRepository, reviewRepository }) {
    return {
        async listSongs() {
            const [songs, reviews] = await Promise.all([
                songRepository.findAll(),
                reviewRepository.findAll()
            ]);

            return songs.map(song => songRepository.mapWithReviews(song, reviews));
        }
    };
}
