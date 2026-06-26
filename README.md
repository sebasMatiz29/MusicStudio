# MusicStudio

MusicStudio es una aplicación web académica sobre música. Permite explorar géneros musicales, artistas representativos y canciones seleccionadas, además de registrar comentarios y calificaciones de usuarios.

## Tecnologías

- HTML5 semántico
- Bootstrap 5 con enfoque responsive
- JavaScript modular
- LocalStorage para tema y paleta visual
- Node.js y Express
- Arquitectura por capas
- Archivos JSON como fuente temporal de datos

## Funcionalidades

- Página de inicio con descripción del proyecto musical.
- Galería de canciones organizada por género, artista y canción.
- Promedio de calificaciones por canción.
- Visualización de comentarios existentes.
- Botón de comentarios deshabilitado cuando una canción no tiene opiniones.
- Formulario modal para agregar comentario y calificación de 1 a 10.
- Validación en frontend y backend.
- Tema claro/oscuro persistente.
- Paletas de color persistentes.

## Ejecutar localmente

```powershell
npm install
npm run dev
```

Luego abrir:

```text
http://localhost:3000
```

Si el puerto está ocupado:

```powershell
$env:PORT=3100; npm run dev
```

## Endpoints

```text
GET /api/songs
POST /api/reviews
```

## Estructura principal

```text
MusicStudio
├── index.html
├── css/styles.css
├── js
│   ├── api.js
│   ├── main.js
│   ├── theme.js
│   └── ui.js
├── data
│   ├── songs.json
│   └── reviews.json
└── src
    ├── domain
    ├── application
    ├── infrastructure
    └── interfaces
```
