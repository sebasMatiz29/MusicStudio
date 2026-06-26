import { sendSuccess } from '../views/apiResponseView.js';

export function createReviewController({ reviewService }) {
    return {
        async create(request, response, next) {
            try {
                const review = await reviewService.createReview(request.body);
                sendSuccess(response, review, 201);
            } catch (error) {
                next(error);
            }
        }
    };
}
