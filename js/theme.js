const THEME_KEY = 'musicstudio_theme';
const PALETTE_KEY = 'musicstudio_palette';
const DEFAULT_THEME = 'light';
const DEFAULT_PALETTE = 'blue';

export function initTheme() {
    const theme = getStoredValue(THEME_KEY, DEFAULT_THEME);
    const palette = getStoredValue(PALETTE_KEY, DEFAULT_PALETTE);

    applyTheme(theme);
    applyPalette(palette);
    bindThemeButton();
    bindPaletteButtons();
}

function bindThemeButton() {
    const button = document.querySelector('#btn-tema');
    if (!button) return;

    button.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-bs-theme') || DEFAULT_THEME;
        const next = current === 'light' ? 'dark' : 'light';

        applyTheme(next);
        localStorage.setItem(THEME_KEY, next);
    });
}

function bindPaletteButtons() {
    document.querySelectorAll('.palette-option').forEach(button => {
        button.addEventListener('click', () => {
            const palette = button.dataset.paletteOption || DEFAULT_PALETTE;
            applyPalette(palette);
            localStorage.setItem(PALETTE_KEY, palette);
        });
    });
}

function applyTheme(theme) {
    const safeTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-bs-theme', safeTheme);
    updateThemeButton(safeTheme);
}

function applyPalette(palette) {
    const allowed = ['blue', 'violet', 'emerald', 'amber'];
    const safePalette = allowed.includes(palette) ? palette : DEFAULT_PALETTE;
    document.documentElement.setAttribute('data-palette', safePalette);
}

function updateThemeButton(theme) {
    const button = document.querySelector('#btn-tema');
    if (!button) return;

    const isDark = theme === 'dark';
    button.setAttribute('aria-label', isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    button.classList.toggle('btn-outline-light', isDark);
    button.classList.toggle('btn-outline-secondary', !isDark);
    button.textContent = '';

    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = isDark ? '☀️' : '🌙';

    const text = document.createElement('span');
    text.className = 'ms-1';
    text.textContent = isDark ? 'Claro' : 'Oscuro';

    button.append(icon, text);
}

function getStoredValue(key, fallback) {
    try {
        return localStorage.getItem(key) || fallback;
    } catch (error) {
        console.warn('No fue posible leer la preferencia local:', error);
        return fallback;
    }
}
