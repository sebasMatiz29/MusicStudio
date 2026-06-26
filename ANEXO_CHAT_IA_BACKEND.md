# Anexo. Interacción con IA para el desarrollo del backend

**Contexto:**  
Durante el desarrollo del proyecto MusicStudio, se utilizó una herramienta de inteligencia artificial como apoyo para definir la estructura del backend en Node.js con Express. La intención fue organizar el código siguiendo buenas prácticas de separación de responsabilidades mediante una estructura basada en Clean Architecture.

## Conversación con la IA

**Usuario:**  
Necesito crear el backend de una aplicación web sobre música usando Node.js y Express. El sistema debe permitir consultar canciones y registrar comentarios con calificación. Quiero que el código esté organizado siguiendo Clean Architecture, separando rutas, controladores, servicios, repositorios y modelos. ¿Cómo puedo estructurarlo?

**IA:**  
Puedes organizar el backend separando responsabilidades en capas. Una estructura básica puede ser:

```text
src
├── domain
│   └── models
│       ├── Song.js
│       └── Review.js
├── application
│   └── services
│       ├── musicService.js
│       └── reviewService.js
├── infrastructure
│   ├── repositories
│   │   ├── JsonSongRepository.js
│   │   └── JsonReviewRepository.js
│   └── http
│       ├── app.js
│       ├── routes
│       │   └── apiRoutes.js
│       └── middleware
│           └── errorHandler.js
└── interfaces
    ├── controllers
    │   ├── musicController.js
    │   └── reviewController.js
    └── views
        └── apiResponseView.js
```

Esta estructura permite que cada capa tenga una responsabilidad clara. Los modelos definen la forma de los datos, los servicios contienen la lógica del negocio, los repositorios se comunican con los archivos JSON y los controladores responden a las solicitudes HTTP.

---

**Usuario:**  
Necesito un modelo para representar una canción y calcular el promedio de calificaciones según los comentarios que tenga. ¿Cómo podría hacerlo?

**IA:**  
Puedes crear un modelo `Song.js` que reciba los datos de la canción y los comentarios asociados. Luego calcula el promedio si existen comentarios:

```js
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
```

Con este modelo, el frontend puede recibir cada canción con su promedio, número de comentarios y lista de opiniones.

---

**Usuario:**  
Ahora necesito un modelo para los comentarios. Debe recibir el id de la canción, el comentario, la calificación y la fecha de creación.

**IA:**  
Puedes crear el modelo `Review.js` de esta manera:

```js
export function createReview({ songId, comment, rating }) {
    return {
        songId: String(songId ?? '').trim(),
        comment: String(comment ?? '').trim(),
        rating: Number(rating),
        createdAt: new Date().toISOString()
    };
}
```

Este modelo normaliza los datos recibidos antes de guardarlos o validarlos en el servicio.

---

**Usuario:**  
¿Cómo puedo crear el servicio que liste las canciones, tomando la información de canciones y comentarios desde repositorios separados?

**IA:**  
Puedes crear un servicio llamado `musicService.js`. Este servicio se encarga de consultar las canciones y comentarios, y luego unirlos mediante el modelo de canción:

```js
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
```

De esta forma, el servicio no depende directamente de archivos JSON ni de Express, sino de repositorios que pueden cambiar en el futuro.

---

**Usuario:**  
Necesito un servicio para crear comentarios. Debe validar que la canción exista, que el comentario no esté vacío y que la calificación sea un número entero entre 1 y 10.

**IA:**  
Puedes crear un servicio `reviewService.js` que use el modelo `Review` y valide los datos antes de enviarlos al repositorio:

```js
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
```

Esto permite que la validación principal esté en el backend, lo cual es importante porque el frontend puede ser manipulado por el usuario.

---

**Usuario:**  
¿Cómo puedo crear un repositorio para leer canciones desde un archivo JSON?

**IA:**  
Puedes crear `JsonSongRepository.js`, encargado de leer el archivo `songs.json` y mapear canciones con comentarios:

```js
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
```

Este repositorio concentra el acceso al archivo JSON. Si en el futuro se cambia a una base de datos, se podría reemplazar esta capa sin modificar el servicio.

---

**Usuario:**  
¿Cómo puedo guardar los comentarios en un archivo JSON? También quiero que, si no se puede escribir el archivo, al menos se guarde temporalmente en memoria.

**IA:**  
Puedes crear `JsonReviewRepository.js` de la siguiente manera:

```js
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
```

Esta solución permite trabajar con archivos JSON en desarrollo local y mantener una alternativa temporal en memoria si el entorno no permite escritura.

---

**Usuario:**  
¿Cómo deberían verse los controladores para consultar canciones y crear comentarios?

**IA:**  
Los controladores deben recibir la solicitud HTTP, llamar al servicio correspondiente y responder usando una vista estándar:

```js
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
```

```js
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
```

Así los controladores quedan simples y no contienen lógica de negocio.

---

**Usuario:**  
Necesito una forma estándar para responder correctamente desde la API, tanto en éxito como en error.

**IA:**  
Puedes crear `apiResponseView.js`:

```js
export function sendSuccess(response, data, statusCode = 200) {
    response.status(statusCode).json({
        ok: true,
        data
    });
}

export function sendError(response, error) {
    response.status(error.statusCode || 500).json({
        ok: false,
        message: error.message || 'Error interno del servidor.',
        details: error.details || null
    });
}
```

Esto permite que el frontend reciba siempre una estructura predecible.

---

**Usuario:**  
¿Cómo conecto todo mediante rutas de Express?

**IA:**  
Puedes crear `apiRoutes.js`, donde se instancian repositorios, servicios y controladores:

```js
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
```

Con esto se exponen las rutas:

```text
GET /api/songs
POST /api/reviews
```

---

**Usuario:**  
Finalmente, ¿cómo configuro la aplicación Express principal?

**IA:**  
Puedes crear `app.js`, donde se configura Express, JSON, archivos estáticos, rutas y manejo de errores:

```js
import express from 'express';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApiRoutes } from './routes/apiRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = resolve(__dirname, '../../../');

export function createApp() {
    const app = express();

    app.use(express.json({ limit: '25kb' }));
    app.use(express.urlencoded({ extended: false }));
    app.use(appCors);
    app.use(express.static(PROJECT_ROOT));
    app.use('/api', createApiRoutes());
    app.use(errorHandler);

    return app;
}

function appCors(request, response, next) {
    response.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (request.method === 'OPTIONS') {
        response.sendStatus(204);
        return;
    }

    next();
}
```

Y el archivo `server.js` puede iniciar el servidor local:

```js
import { createApp } from './src/infrastructure/http/app.js';

const PORT = process.env.PORT || 3000;
const app = createApp();

app.listen(PORT, () => {
    console.log(`MusicStudio disponible en http://localhost:${PORT}`);
});
```

## Reflexión sobre la utilidad de la IA

La interacción con la IA fue útil porque permitió definir una estructura clara para el backend y generar una base funcional de código organizada por capas. Esto facilitó aplicar conceptos como separación de responsabilidades, modelos, servicios, repositorios y controladores.

Sin embargo, el código sugerido no se utilizó de forma automática sin revisión. Fue necesario adaptarlo al contexto del proyecto MusicStudio, revisar rutas, ajustar validaciones, conectar los archivos JSON, probar los endpoints y verificar que el frontend pudiera consumir correctamente la API.

En conclusión, la IA funcionó como una herramienta de apoyo para acelerar el desarrollo y aclarar la estructura técnica, pero la validación, adaptación y prueba final del código fueron necesarias para garantizar que la solución cumpliera con los requisitos del proyecto.
