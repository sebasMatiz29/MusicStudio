import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSong } from '../../domain/models/Song.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const SONGS_PATH = resolve(__dirname, '../../../data/songs.json');

export function createJsonSongRepository() {
    return {
        async findAll() {
            return readSongs();
        },

        async findById(id) {
            const songs = await readSongs();
            return songs.find(song => song.id === id) || null;
        },

        mapWithReviews(song, reviews) {
            return createSong(song, reviews);
        }
    };
}

async function readSongs() {
    const file = await readFile(SONGS_PATH, 'utf8');
    return JSON.parse(file);
}
