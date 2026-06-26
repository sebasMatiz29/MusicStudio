import { Router } from 'express';
import { createMusicService } from '../../../application/services/musicService.js';
import { createReviewService } from '../../../application/services/reviewService.js';
import { createJsonReviewRepository } from '../../repositories/JsonReviewRepository.js';
import { createJsonSongRepository } from '../../repositories/JsonSongRepository.js';
import { createMusicController } from '../../../interfaces/controllers/musicController.js';
import { createReviewController } from '../../../interfaces/controllers/reviewController.js';

export function createApiRoutes() {
    const router = Router();
    const songRepository = createJsonSongRepository();
    const reviewRepository = createJsonReviewRepository();

    const musicController = createMusicController({
        musicService: createMusicService({ songRepository, reviewRepository })
    });

    const reviewController = createReviewController({
        reviewService: createReviewService({ songRepository, reviewRepository })
    });

    router.get('/songs', musicController.list);
    router.post('/reviews', reviewController.create);

    return router;
}
