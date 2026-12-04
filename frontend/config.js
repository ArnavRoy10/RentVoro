/**
 * RentVoro — Central Configuration
 * ------------------------------------
 * This is the ONLY file you need to edit to point the frontend at your backend.
 * Every other file reads RENTVORO_CONFIG.API_BASE_URL instead of hardcoding a URL.
 *
 * Local development: use 'http://localhost:5000'
 * Production: your deployed backend URL, e.g. 'https://rentvoro-api.onrender.com'
 *
 * Uses `self` instead of `window` so this file also works when loaded inside
 * the service worker (sw.js), which has no `window` object.
 */
self.RENTVORO_CONFIG = {
    API_BASE_URL: 'https://rentvoro.onrender.com'
};
