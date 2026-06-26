import { createApp } from './src/infrastructure/http/app.js';

const PORT = process.env.PORT || 3000;
const app = createApp();

app.listen(PORT, () => {
    console.log(`MusicStudio disponible en http://localhost:${PORT}`);
});
