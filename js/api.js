const API_BASE_URL = '/api';

export async function getSongs() {
    return requestJson('/songs');
}

export async function createReview(review) {
    return requestJson('/reviews', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(review)
    });
}

async function requestJson(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, options);
    const payload = await response.json();

    if (!response.ok || !payload.ok) {
        const error = new Error(payload.message || `Error en la solicitud: ${response.status}`);
        error.details = payload.details;
        throw error;
    }

    return payload.data;
}
