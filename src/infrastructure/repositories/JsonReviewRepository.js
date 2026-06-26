import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REVIEWS_PATH = resolve(__dirname, '../../../data/reviews.json');
const memoryReviews = [];

export function createJsonReviewRepository() {
    return {
        async findAll() {
            const stored = await readReviews();
            return [...stored, ...memoryReviews];
        },

        async save(review) {
            const stored = await readReviews();
            const nextReviews = [...stored, review];

            try {
                await writeFile(REVIEWS_PATH, JSON.stringify(nextReviews, null, 2), 'utf8');
            } catch (error) {
                memoryReviews.push(review);
                console.warn('No fue posible escribir en reviews.json. Se usará memoria temporal.', error);
            }

            return review;
        }
    };
}

async function readReviews() {
    const file = await readFile(REVIEWS_PATH, 'utf8');
    return JSON.parse(file);
}
