import { sendSuccess } from '../views/apiResponseView.js';

export function createMusicController({ musicService }) {
    return {
        async list(request, response, next) {
            try {
                const songs = await musicService.listSongs();
                sendSuccess(response, songs);
            } catch (error) {
                next(error);
            }
        }
    };
}
