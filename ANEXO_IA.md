# Anexo de interacción con IA

## Contexto de la solicitud

Se solicitó apoyo a una IA para construir un proyecto web final basado en los conocimientos aplicados en casos prácticos anteriores. El objetivo fue crear una aplicación sobre música con frontend modular, diseño responsive con Bootstrap, backend en Node.js y Express, manejo de comentarios y calificaciones, persistencia temporal en archivos JSON y estructura organizada por capas.

## Conversación resumida

**Solicitud principal:** crear el proyecto `MusicStudio` en la ruta indicada, cumpliendo con el documento del proyecto final y aplicando buenas prácticas de frontend, backend, modularidad, accesibilidad y despliegue.

**Orientación recibida:** la IA propuso construir una aplicación full-stack con:

- `index.html` semántico.
- Bootstrap para diseño mobile first.
- JavaScript segmentado en `api.js`, `ui.js`, `main.js` y `theme.js`.
- Cambio de tema claro/oscuro y paletas con LocalStorage.
- Backend Express con arquitectura por capas.
- Datos temporales en archivos JSON.
- Endpoints para consultar canciones y guardar comentarios.

## Ajustes realizados al código sugerido

El código se adaptó para cumplir con las necesidades específicas del proyecto:

- Se creó una galería musical con géneros, artistas y canciones.
- Se agregó cálculo de promedio de calificaciones.
- Se deshabilitó el botón de comentarios cuando una canción no tiene opiniones.
- Se implementó un formulario modal para registrar comentario y calificación.
- Se validó la calificación en frontend y backend con rango de 1 a 10.
- Se mantuvo el uso de `textContent` y `createElement` para evitar inserción insegura de HTML.
- Se organizó el backend en modelos, servicios, repositorios, controladores, rutas y vistas de respuesta.

## Reflexión

La interacción con la IA fue útil porque permitió acelerar la estructuración inicial del proyecto y organizar las responsabilidades del sistema. Sin embargo, fue necesario revisar, adaptar y validar el código para asegurar que cumpliera con los requisitos del enunciado, que funcionara correctamente y que mantuviera buenas prácticas de seguridad, modularidad y accesibilidad.
