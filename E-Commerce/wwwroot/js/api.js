/* NOVA Store — API client */
(function () {
    'use strict';

    const STORAGE_KEY = 'nova_auth';
    const CONFIG = window.NOVA_CONFIG || {};
    const API_BASE = String(CONFIG.apiBaseUrl || '').replace(/\/+$/, '');
    const DEMO = CONFIG.demo === true || CONFIG.apiBaseUrl === 'demo' ||
        /[?&]demo=1(&|$)/.test(location.search || '');

    function readAuth() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    function writeAuth(auth) {
        if (auth) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
    }

    function extractError(payload, fallback) {
        if (!payload) return fallback;
        if (typeof payload === 'string') return payload;
        if (Array.isArray(payload)) {
            const messages = payload
                .map((item) => (typeof item === 'string' ? item : item && (item.description || item.message || item.code)))
                .filter(Boolean);
            return messages.length ? messages.join(' ') : fallback;
        }
        if (payload.errors) {
            const messages = [];
            Object.values(payload.errors).flat().forEach((m) => messages.push(m));
            if (messages.length) return messages.join(' ');
        }
        return payload.message || payload.title || payload.detail || fallback;
    }

    /* Product images are bundled with the frontend under images/products/.
     * Rewrite root-relative "/images/..." paths to page-relative URLs so the
     * same build works at "/" (API wwwroot) and "/E-Commerce/" (GitHub Pages). */
    function assetUrl(url) {
        if (!url) return url;
        const value = String(url);
        if (/^(https?:)?\/\//i.test(value) || /^data:/i.test(value)) return value;
        if (value.indexOf('/images/') === 0) return value.slice(1);
        if (API_BASE && value.charAt(0) === '/') return API_BASE + value;
        return value;
    }

    async function request(path, options = {}) {
        const { method = 'GET', body, anonymous = false } = options;

        if (DEMO && window.NovaDemo) {
            return window.NovaDemo.handle(path, {
                method,
                body,
                auth: anonymous ? null : readAuth()
            });
        }

        const headers = { Accept: 'application/json' };
        const auth = readAuth();

        if (body !== undefined) headers['Content-Type'] = 'application/json';
        if (!anonymous && auth && auth.token) headers.Authorization = 'Bearer ' + auth.token;

        const url = /^https?:\/\//i.test(path) ? path : API_BASE + path;

        let response;
        try {
            response = await fetch(url, {
                method,
                headers,
                body: body !== undefined ? JSON.stringify(body) : undefined
            });
        } catch {
            throw new Error('Unable to reach the server. Please check your connection and try again.');
        }

        if (response.status === 204) return null;

        const contentType = response.headers.get('content-type') || '';
        let payload = null;
        if (contentType.includes('application/json') || contentType.includes('problem+json')) {
            payload = await response.json().catch(() => null);
        } else {
            const text = await response.text().catch(() => '');
            payload = text || null;
        }

        if (!response.ok) {
            const error = new Error(extractError(payload, `Request failed (${response.status})`));
            error.status = response.status;
            throw error;
        }

        return payload;
    }

    const API = {
        // Runtime info
        apiBaseUrl: API_BASE,
        isDemo: () => DEMO,
        assetUrl,

        // Auth
        getAuth: readAuth,
        setAuth: writeAuth,
        clearAuth: () => writeAuth(null),

        login: (email, password) =>
            request('/api/auth/login', { method: 'POST', body: { email, password }, anonymous: true }),
        register: (dto) =>
            request('/api/auth/register', { method: 'POST', body: dto, anonymous: true }),

        // Catalog
        getProducts: () => request('/api/products', { anonymous: true }),
        getProduct: (id) => request(`/api/products/${id}`, { anonymous: true }),
        createProduct: (dto) => request('/api/products', { method: 'POST', body: dto }),
        deleteProduct: (id) => request(`/api/products/${id}`, { method: 'DELETE' }),

        getCategories: () => request('/api/categories', { anonymous: true }),
        createCategory: (name) => request('/api/categories', { method: 'POST', body: { name } }),
        deleteCategory: (id) => request(`/api/categories/${id}`, { method: 'DELETE' }),

        // Cart
        getCart: () => request('/api/cart'),
        addToCart: (productId, quantity) =>
            request('/api/cart', { method: 'POST', body: { productId, quantity } }),
        removeFromCart: (productId) =>
            request(`/api/cart/${productId}`, { method: 'DELETE' }),

        // Orders
        getMyOrders: () => request('/api/orders/my-orders'),
        getAllOrders: () => request('/api/orders'),
        createOrder: () => request('/api/orders', { method: 'POST' }),
        updateOrderStatus: (id, status) =>
            request(`/api/orders/${id}/status`, { method: 'PUT', body: status }),

        // Reviews
        getReviews: (productId) => request(`/api/reviews/product/${productId}`, { anonymous: true }),
        createReview: (dto) => request('/api/reviews', { method: 'POST', body: dto }),
        deleteReview: (id) => request(`/api/reviews/${id}`, { method: 'DELETE' })
    };

    window.API = API;
})();
