/* NOVA Store — Single Page Application */
(function () {
    'use strict';

    // =========================================================================
    // Helpers
    // =========================================================================
    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

    const FALLBACK_IMG = 'images/products/placeholder.svg';
    const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

    const icon = {
        search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
        bag: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l1.2 13H4.8L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
        user: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 5-5.5 8-5.5s6.5 1.5 8 5.5"/></svg>',
        plus: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
        minus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>',
        trash: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
        close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
        star: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6Z"/></svg>',
        arrowDown: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
        arrowLeft: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
        arrowRight: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
        truck: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
        shield: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
        refresh: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.9-3M4 13a8 8 0 0 0 14.9 3"/><path d="M20 4v5h-5M4 20v-5h5"/></svg>',
        check: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
        alert: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/></svg>',
        info: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
        box: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l9-4 9 4-9 4-9-4Z"/><path d="M3 8v8l9 4 9-4V8M12 12v8"/></svg>',
        tag: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8L3 12Z"/><circle cx="8" cy="9" r="1.5"/></svg>',
        cartIcon: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg>',
        chart: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
        logout: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>'
    };

    function escapeHtml(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function formatMoney(value) {
        const number = Number(value) || 0;
        return 'EGP ' + number.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    }

    function formatDate(value) {
        if (!value) return '';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return '';
        return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    function formatDateTime(value) {
        if (!value) return '';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return '';
        return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) +
            ' · ' + date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    }

    function initialsOf(name) {
        const parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
        if (!parts.length) return '?';
        return (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
    }

    function productImage(product) {
        return (product && product.imageUrl) ? API.assetUrl(product.imageUrl) : FALLBACK_IMG;
    }

    function imgOfProductId(productId) {
        const product = state.products.find((p) => p.id === productId);
        return productImage(product);
    }

    function decodeJwt(token) {
        try {
            const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
            const binary = atob(part);
            const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
            const decoded = new TextDecoder().decode(bytes);
            return JSON.parse(decoded);
        } catch {
            return null;
        }
    }

    function starsHtml(rating) {
        const rounded = Math.round(rating);
        let out = '<span class="stars" aria-label="' + rating + ' out of 5 stars">';
        for (let i = 1; i <= 5; i++) {
            out += '<span class="star' + (i <= rounded ? ' on' : '') + '">' + icon.star + '</span>';
        }
        return out + '</span>';
    }

    function stockBadge(stock) {
        if (stock <= 0) return '<span class="badge badge-danger">Out of stock</span>';
        if (stock <= 5) return '<span class="badge badge-warn">Only ' + stock + ' left</span>';
        return '<span class="badge badge-ok">In stock</span>';
    }

    function statusBadge(status) {
        const key = String(status || '').toLowerCase();
        return '<span class="status-badge status-' + key + '">' + escapeHtml(status) + '</span>';
    }

    // =========================================================================
    // State
    // =========================================================================
    const state = {
        view: 'shop',
        auth: API.getAuth(),
        isAdmin: false,
        products: [],
        categories: [],
        loadingProducts: true,
        catalogError: null,
        cart: null,
        orders: null,
        ordersError: null,
        reviews: [],
        modalProduct: null,
        filters: { categoryId: null, categoryName: null, search: '', sort: 'featured' },
        admin: { tab: 'overview', orders: [], loading: false }
    };

    let catalogPromise = null;
    let searchTimer = null;
    let modalQty = 1;
    let modalSelectedStar = 0;

    const CATEGORY_COPY = {
        'Electronics': 'Engineered for everyday performance with premium materials, seamless connectivity and dependable battery life.',
        'Fashion': 'Designed with comfort and durability in mind — a versatile staple that pairs effortlessly with any wardrobe.',
        'Home & Living': 'A considered addition to your space, blending refined design with practical everyday function.',
        'Accessories': 'The finishing touch to any look — crafted from quality materials with attention to every detail.'
    };

    // =========================================================================
    // Toasts
    // =========================================================================
    function toast(message, type = 'success') {
        const root = $('#toastRoot');
        if (!root) return;
        const el = document.createElement('div');
        el.className = 'toast toast-' + type;
        const ico = type === 'error' ? icon.alert : type === 'info' ? icon.info : icon.check;
        el.innerHTML = '<span class="toast-icon">' + ico + '</span><span>' + escapeHtml(message) + '</span>';
        root.appendChild(el);
        requestAnimationFrame(() => el.classList.add('show'));
        setTimeout(() => {
            el.classList.remove('show');
            setTimeout(() => el.remove(), 300);
        }, 3600);
    }

    // =========================================================================
    // Auth helpers
    // =========================================================================
    function refreshAuthFlags() {
        const payload = state.auth && state.auth.token ? decodeJwt(state.auth.token) : null;
        let roles = [];
        if (payload) {
            const roleClaim = payload.role ||
                payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
                payload.roles;
            roles = Array.isArray(roleClaim) ? roleClaim : (roleClaim ? [roleClaim] : []);
        }
        state.isAdmin = roles.includes('Admin');
    }

    function updateNav() {
        const adminLink = $('#navAdmin');
        if (adminLink) adminLink.hidden = !state.isAdmin;
        $$('#mainNav .nav-link').forEach((link) => {
            const name = link.dataset.nav;
            if (name === 'orders') link.hidden = !state.auth;
        });
    }

    function updateAccountArea() {
        const el = $('#accountArea');
        if (!el) return;
        if (!state.auth) {
            el.innerHTML = '<a href="#/login" class="btn btn-dark btn-sm">' + icon.user + '<span>Sign in</span></a>';
        } else {
            const name = state.auth.fullName || state.auth.email || 'Account';
            const first = String(name).split(' ')[0];
            el.innerHTML =
                '<div class="user-chip" title="' + escapeHtml(state.auth.email || '') + '">' +
                    '<span class="avatar">' + escapeHtml(initialsOf(name)) + '</span>' +
                    '<span class="user-name">' + escapeHtml(first) + '</span>' +
                '</div>' +
                '<button class="btn btn-ghost btn-sm" id="logoutBtn" type="button">' + icon.logout + '<span>Sign out</span></button>';
            const logoutBtn = $('#logoutBtn');
            if (logoutBtn) logoutBtn.addEventListener('click', () => logout());
        }
    }

    function updateAuthUi() {
        refreshAuthFlags();
        updateAccountArea();
        updateNav();
    }

    function logout(silent = false) {
        API.clearAuth();
        state.auth = null;
        state.cart = null;
        state.orders = null;
        state.isAdmin = false;
        state.admin = { tab: 'overview', orders: [], loading: false };
        updateAuthUi();
        updateCartBadge();
        if (!silent) toast('You have been signed out', 'info');
        const route = parseRoute().path;
        if (route === '/orders' || route === '/admin') {
            navigate('#/');
        } else if (route === '/' || route === '') {
            renderShop();
        } else {
            handleRoute();
        }
    }

    function redirectToLogin(target) {
        sessionStorage.setItem('nova_after_login', target || '#/');
        navigate('#/login');
    }

    // =========================================================================
    // Router
    // =========================================================================
    function parseRoute() {
        const hash = location.hash.replace(/^#/, '') || '/';
        const [path, queryString] = hash.split('?');
        return { path: path || '/', params: new URLSearchParams(queryString || '') };
    }

    function navigate(hash) {
        if (location.hash === hash) {
            handleRoute();
        } else {
            location.hash = hash;
        }
    }

    function updateActiveNav() {
        const { path } = parseRoute();
        const key = path === '/' ? 'shop' : path === '/orders' ? 'orders' : path === '/admin' ? 'admin' : '';
        $$('#mainNav .nav-link').forEach((link) => {
            link.classList.toggle('active', link.dataset.nav === key);
        });
        const mainNav = $('#mainNav');
        if (mainNav) mainNav.classList.remove('open');
    }

    async function handleRoute() {
        closeDrawer();
        closeModal();
        const { path, params } = parseRoute();
        window.scrollTo(0, 0);

        if (path === '/' || path === '') {
            state.view = 'shop';
            document.title = 'NOVA — Curated Store for Modern Living';
            await renderShop();
        } else if (path === '/orders') {
            if (!state.auth) return redirectToLogin('#/orders');
            state.view = 'orders';
            document.title = 'My Orders — NOVA';
            await renderOrders();
        } else if (path === '/login') {
            if (state.auth) return navigate('#/');
            state.view = 'login';
            document.title = 'Sign in — NOVA';
            renderAuth('login');
            if (params.get('product')) sessionStorage.setItem('nova_after_login', '#/?product=' + params.get('product'));
        } else if (path === '/register') {
            if (state.auth) return navigate('#/');
            state.view = 'register';
            document.title = 'Create account — NOVA';
            renderAuth('register');
        } else if (path === '/admin') {
            if (!state.auth) return redirectToLogin('#/admin');
            state.view = 'admin';
            document.title = 'Admin Dashboard — NOVA';
            await renderAdmin();
        } else {
            navigate('#/');
            return;
        }
        updateActiveNav();
    }

    // =========================================================================
    // Catalog
    // =========================================================================
    function ensureCatalog(force = false) {
        if (force || !catalogPromise) {
            state.loadingProducts = true;
            state.catalogError = null;
            catalogPromise = Promise.all([API.getProducts(), API.getCategories()])
                .then(([products, categories]) => {
                    state.products = products || [];
                    state.categories = categories || [];
                })
                .catch((error) => {
                    state.catalogError = error.message || 'Could not load the catalog.';
                })
                .finally(() => {
                    state.loadingProducts = false;
                });
        }
        return catalogPromise;
    }

    function setCategoryFilter(categoryId, categoryName) {
        state.filters.categoryId = categoryId;
        state.filters.categoryName = categoryName;
    }

    function filteredProducts() {
        const { categoryId, search, sort } = state.filters;
        let list = state.products.slice();

        if (categoryId !== null && categoryId !== undefined) {
            list = list.filter((p) => p.categoryId === categoryId);
        } else if (state.filters.categoryName) {
            list = list.filter((p) => (p.categoryName || '').toLowerCase() === state.filters.categoryName.toLowerCase());
        }

        const q = (search || '').trim().toLowerCase();
        if (q) {
            list = list.filter((p) =>
                (p.name || '').toLowerCase().includes(q) ||
                (p.categoryName || '').toLowerCase().includes(q));
        }

        if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
        else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
        else if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));

        return list;
    }

    // =========================================================================
    // Shop view
    // =========================================================================
    function heroHtml() {
        return '' +
        '<section class="hero">' +
            '<div class="container hero-inner">' +
                '<div class="hero-copy">' +
                    '<span class="eyebrow">New Season · 2027 Collection</span>' +
                    '<h1>Objects of <em>quiet luxury</em> for everyday living.</h1>' +
                    '<p class="hero-lead">Discover a handpicked edit of electronics, fashion and home essentials — crafted to elevate the everyday.</p>' +
                    '<div class="hero-cta">' +
                        '<button class="btn btn-primary btn-lg" type="button" data-scroll-catalog>Shop the collection ' + icon.arrowDown + '</button>' +
                        '<button class="btn btn-ghost btn-lg" type="button" data-scroll-categories>Browse categories</button>' +
                    '</div>' +
                    '<div class="hero-stats">' +
                        '<div><strong>' + (state.products.length || 8) + '+</strong><span>Curated products</span></div>' +
                        '<div><strong>' + (state.categories.length || 4) + '</strong><span>Categories</span></div>' +
                        '<div><strong>24h</strong><span>Fast dispatch</span></div>' +
                    '</div>' +
                '</div>' +
                '<div class="hero-visual" aria-hidden="true">' +
                    '<div class="hero-blob"></div>' +
                    '<div class="hero-card hero-card-main"><img src="images/products/headphones.svg" alt=""></div>' +
                    '<div class="hero-card hero-card-sm hero-card-a"><img src="images/products/smartwatch.svg" alt=""></div>' +
                    '<div class="hero-card hero-card-sm hero-card-b"><img src="images/products/sneaker.svg" alt=""></div>' +
                    '<div class="hero-badge">' + icon.truck + '<div><strong>Free shipping</strong><span>On orders over EGP 2,000</span></div></div>' +
                '</div>' +
            '</div>' +
        '</section>';
    }

    function catalogHtml() {
        return '' +
        '<section class="section" id="catalog">' +
            '<div class="container">' +
                '<div class="section-head">' +
                    '<div>' +
                        '<span class="eyebrow">The Edit</span>' +
                        '<h2 class="section-title">Shop our collection</h2>' +
                    '</div>' +
                    '<div class="catalog-tools">' +
                        '<div class="select-wrap">' +
                            '<select id="sortSelect" aria-label="Sort products">' +
                                '<option value="featured">Sort: Featured</option>' +
                                '<option value="price-asc">Price: Low to High</option>' +
                                '<option value="price-desc">Price: High to Low</option>' +
                                '<option value="name">Name: A to Z</option>' +
                            '</select>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
                '<div class="chips" id="categoryChips"></div>' +
                '<div class="catalog-meta"><span id="productCount"></span></div>' +
                '<div class="product-grid" id="productGrid"></div>' +
            '</div>' +
        '</section>';
    }

    function productCardHtml(product) {
        const stock = Number(product.stock) || 0;
        const badge = stock <= 0
            ? '<span class="badge badge-danger">Out of stock</span>'
            : (stock <= 5 ? '<span class="badge badge-warn">Only ' + stock + ' left</span>' : '');

        return '' +
        '<article class="product-card" data-view="' + product.id + '" tabindex="0">' +
            '<div class="product-media">' +
                '<img src="' + escapeHtml(productImage(product)) + '" alt="' + escapeHtml(product.name) + '" loading="lazy" onerror="this.src=\'' + FALLBACK_IMG + '\'">' +
                (badge ? '<div class="product-badges">' + badge + '</div>' : '') +
                '<span class="quick-view">Quick view</span>' +
            '</div>' +
            '<div class="product-body">' +
                '<span class="product-cat">' + escapeHtml(product.categoryName || 'Uncategorized') + '</span>' +
                '<h3 class="product-name">' + escapeHtml(product.name) + '</h3>' +
                '<div class="product-foot">' +
                    '<span class="product-price">' + formatMoney(product.price) + '</span>' +
                    '<button class="add-btn" type="button" data-add="' + product.id + '" aria-label="Add ' + escapeHtml(product.name) + ' to cart"' + (stock <= 0 ? ' disabled' : '') + '>' +
                        (stock <= 0 ? icon.close : icon.plus) +
                    '</button>' +
                '</div>' +
            '</div>' +
        '</article>';
    }

    function skeletonGridHtml(count = 8) {
        let out = '';
        for (let i = 0; i < count; i++) {
            out += '<div class="product-card skeleton-card"><div class="skeleton skeleton-media"></div><div class="product-body"><div class="skeleton skeleton-line w40"></div><div class="skeleton skeleton-line w80"></div><div class="skeleton skeleton-line w55"></div></div></div>';
        }
        return out;
    }

    function renderChips() {
        const container = $('#categoryChips');
        if (!container) return;
        const activeId = state.filters.categoryId;
        const activeName = state.filters.categoryName;
        let html = '<button type="button" class="chip' + (activeId === null && !activeName ? ' active' : '') + '" data-chip-cat="">All products</button>';
        state.categories.forEach((cat) => {
            const active = (activeId === cat.id) || (activeId === null && activeName && activeName.toLowerCase() === cat.name.toLowerCase());
            html += '<button type="button" class="chip' + (active ? ' active' : '') + '" data-chip-cat="' + cat.id + '" data-chip-name="' + escapeHtml(cat.name) + '">' + escapeHtml(cat.name) + '</button>';
        });
        container.innerHTML = html;
    }

    function emptyStateHtml(title, text, actionHtml) {
        return '<div class="empty-state"><div class="empty-icon">' + icon.box + '</div><h3>' + escapeHtml(title) + '</h3><p>' + escapeHtml(text) + '</p>' + (actionHtml || '') + '</div>';
    }

    function renderGrid() {
        const grid = $('#productGrid');
        const countEl = $('#productCount');
        if (!grid) return;

        if (state.loadingProducts) {
            grid.innerHTML = skeletonGridHtml();
            if (countEl) countEl.textContent = 'Loading products…';
            return;
        }

        if (state.catalogError) {
            grid.innerHTML = '<div class="grid-full">' +
                emptyStateHtml('Could not load products', state.catalogError,
                    '<button class="btn btn-primary" type="button" id="retryCatalog">Try again</button>') + '</div>';
            const retry = $('#retryCatalog');
            if (retry) retry.addEventListener('click', () => { ensureCatalog(true).then(() => { renderChips(); renderGrid(); }); });
            if (countEl) countEl.textContent = '';
            return;
        }

        const list = filteredProducts();
        if (countEl) {
            countEl.textContent = list.length + (list.length === 1 ? ' product' : ' products') +
                (state.filters.search ? ' matching “' + state.filters.search + '”' : '');
        }

        if (!list.length) {
            grid.innerHTML = '<div class="grid-full">' +
                emptyStateHtml('Nothing matches your search', 'Try a different keyword or browse another category.',
                    '<button class="btn btn-ghost" type="button" id="clearFilters">Clear filters</button>') + '</div>';
            const clear = $('#clearFilters');
            if (clear) clear.addEventListener('click', () => {
                state.filters.search = '';
                setCategoryFilter(null, null);
                const input = $('#searchInput');
                if (input) input.value = '';
                renderChips();
                renderGrid();
            });
            return;
        }

        grid.innerHTML = list.map(productCardHtml).join('');

        const sortSelect = $('#sortSelect');
        if (sortSelect) sortSelect.value = state.filters.sort;
    }

    function bindShopEvents() {
        const sortSelect = $('#sortSelect');
        if (sortSelect) {
            sortSelect.addEventListener('change', () => {
                state.filters.sort = sortSelect.value;
                renderGrid();
            });
        }

        const chips = $('#categoryChips');
        if (chips) {
            chips.addEventListener('click', (event) => {
                const chip = event.target.closest('[data-chip-cat]');
                if (!chip) return;
                const rawId = chip.dataset.chipCat;
                if (!rawId) {
                    setCategoryFilter(null, null);
                } else {
                    setCategoryFilter(Number(rawId), chip.dataset.chipName || null);
                }
                renderChips();
                renderGrid();
            });
        }

        const grid = $('#productGrid');
        if (grid) {
            grid.addEventListener('click', (event) => {
                const addBtn = event.target.closest('[data-add]');
                if (addBtn) {
                    event.stopPropagation();
                    if (addBtn.disabled) return;
                    addToCart(Number(addBtn.dataset.add), 1);
                    return;
                }
                const card = event.target.closest('[data-view]');
                if (card) openProductModal(Number(card.dataset.view));
            });
            grid.addEventListener('keydown', (event) => {
                if (event.key === 'Enter') {
                    const card = event.target.closest('[data-view]');
                    if (card) openProductModal(Number(card.dataset.view));
                }
            });
        }

        $$('[data-scroll-catalog]').forEach((btn) => btn.addEventListener('click', () => {
            const target = $('#catalog');
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        }));
        $$('[data-scroll-categories]').forEach((btn) => btn.addEventListener('click', () => {
            const target = $('#categoryChips');
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }));
    }

    async function renderShop() {
        const app = $('#app');
        app.innerHTML = heroHtml() + catalogHtml();
        bindShopEvents();
        renderChips();
        renderGrid();

        await ensureCatalog();
        if (state.view !== 'shop') return;

        // Refresh static hero stats and grid once the catalog is available
        const hero = $('.hero');
        if (hero) hero.outerHTML = heroHtml();
        bindShopEvents();
        renderChips();
        renderGrid();

        const { params } = parseRoute();
        const pid = Number(params.get('product'));
        if (pid && !Number.isNaN(pid)) openProductModal(pid);
    }

    // =========================================================================
    // Product modal + reviews
    // =========================================================================
    function closeModal() {
        const root = $('#modalRoot');
        if (root) root.innerHTML = '';
        state.modalProduct = null;
        if (!$('#cartDrawer').classList.contains('open')) {
            document.body.classList.remove('no-scroll');
        }
    }

    async function openProductModal(productId) {
        let product = state.products.find((p) => p.id === productId);
        if (!product) {
            try { product = await API.getProduct(productId); } catch { product = null; }
        }
        if (!product) { toast('Product not found', 'error'); return; }

        state.modalProduct = product;
        modalQty = 1;
        modalSelectedStar = 0;
        state.reviews = [];

        const stock = Number(product.stock) || 0;
        const stockInfo = stock <= 0 ? '<span class="badge badge-danger">Out of stock</span>'
            : (stock <= 5 ? '<span class="badge badge-warn">Only ' + stock + ' left</span>' : '<span class="badge badge-ok">In stock</span>');
        const description = CATEGORY_COPY[product.categoryName] ||
            'A thoughtfully designed piece that blends quality craftsmanship with everyday practicality.';

        const root = $('#modalRoot');
        root.innerHTML = '' +
        '<div class="modal-overlay" data-close-modal>' +
            '<div class="modal" role="dialog" aria-modal="true" aria-label="' + escapeHtml(product.name) + '">' +
                '<button class="modal-close" type="button" data-close-modal aria-label="Close">' + icon.close + '</button>' +
                '<div class="modal-grid">' +
                    '<div class="modal-media">' +
                        '<img src="' + escapeHtml(productImage(product)) + '" alt="' + escapeHtml(product.name) + '" onerror="this.src=\'' + FALLBACK_IMG + '\'">' +
                    '</div>' +
                    '<div class="modal-info">' +
                        '<span class="product-cat">' + escapeHtml(product.categoryName || 'Uncategorized') + '</span>' +
                        '<h2>' + escapeHtml(product.name) + '</h2>' +
                        '<div class="modal-price-row"><span class="modal-price">' + formatMoney(product.price) + '</span>' + stockInfo + '</div>' +
                        '<p class="modal-desc">' + escapeHtml(description) + '</p>' +
                        '<div class="modal-buy">' +
                            '<div class="stepper">' +
                                '<button type="button" data-qty-minus aria-label="Decrease quantity">' + icon.minus + '</button>' +
                                '<span id="modalQty">1</span>' +
                                '<button type="button" data-qty-plus aria-label="Increase quantity">' + icon.plus + '</button>' +
                            '</div>' +
                            '<button class="btn btn-primary btn-lg btn-grow" type="button" data-modal-add' + (stock <= 0 ? ' disabled' : '') + '>' +
                                icon.bag + '<span>' + (stock <= 0 ? 'Out of stock' : 'Add to cart') + '</span>' +
                            '</button>' +
                        '</div>' +
                        '<ul class="perks">' +
                            '<li>' + icon.truck + '<span>Free delivery on orders over EGP 2,000</span></li>' +
                            '<li>' + icon.shield + '<span>2-year warranty on all electronics</span></li>' +
                            '<li>' + icon.refresh + '<span>30-day hassle-free returns</span></li>' +
                        '</ul>' +
                    '</div>' +
                '</div>' +
                '<section class="reviews" id="modalReviews">' +
                    '<div class="reviews-loading"><div class="skeleton skeleton-line w30"></div><div class="skeleton skeleton-line w80"></div></div>' +
                '</section>' +
            '</div>' +
        '</div>';

        document.body.classList.add('no-scroll');
        requestAnimationFrame(() => { const ov = $('.modal-overlay'); if (ov) ov.classList.add('show'); });

        bindModalEvents(product, stock);

        try {
            state.reviews = await API.getReviews(product.id) || [];
        } catch {
            state.reviews = [];
        }
        if (state.modalProduct && state.modalProduct.id === product.id) {
            renderReviews(product);
        }
    }

    function bindModalEvents(product, stock) {
        const overlay = $('.modal-overlay');
        if (!overlay) return;

        overlay.addEventListener('click', (event) => {
            if (event.target === overlay || event.target.closest('.modal-close')) {
                closeModal();
            }
        });

        const minus = $('[data-qty-minus]');
        const plus = $('[data-qty-plus]');
        const qtyEl = $('#modalQty');
        if (minus && plus && qtyEl) {
            const sync = () => {
                qtyEl.textContent = String(modalQty);
                minus.disabled = modalQty <= 1;
                plus.disabled = modalQty >= stock;
            };
            sync();
            minus.addEventListener('click', () => { if (modalQty > 1) { modalQty--; sync(); } });
            plus.addEventListener('click', () => { if (modalQty < stock) { modalQty++; sync(); } });
        }

        const addBtn = $('[data-modal-add]');
        if (addBtn) {
            addBtn.addEventListener('click', async () => {
                if (addBtn.disabled) return;
                const ok = await addToCart(product.id, modalQty);
                if (ok) closeModal();
            });
        }
    }

    function renderReviews(product) {
        const container = $('#modalReviews');
        if (!container) return;

        const reviews = state.reviews || [];
        const avg = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
        const alreadyReviewed = state.auth && reviews.some((r) => r.userId === state.auth.userId);

        let html = '<div class="reviews-head">' +
            '<div><h3>Customer reviews</h3><p class="reviews-sub">' + (reviews.length ? reviews.length + ' verified ' + (reviews.length === 1 ? 'review' : 'reviews') : 'No reviews yet') + '</p></div>';
        if (reviews.length) {
            html += '<div class="rating-summary"><strong>' + avg.toFixed(1) + '</strong><div>' + starsHtml(avg) + '<span>' + reviews.length + ' rating' + (reviews.length === 1 ? '' : 's') + '</span></div></div>';
        }
        html += '</div>';

        if (reviews.length) {
            html += '<div class="review-list">';
            reviews.forEach((review) => {
                const canDelete = state.auth && (review.userId === state.auth.userId || state.isAdmin);
                html += '<article class="review-item">' +
                    '<div class="review-avatar">' + escapeHtml(initialsOf(review.userName)) + '</div>' +
                    '<div class="review-body">' +
                        '<div class="review-top">' +
                            '<div><strong>' + escapeHtml(review.userName || 'Customer') + '</strong><span class="review-date">' + formatDate(review.createdAt) + '</span></div>' +
                            '<div class="review-right">' + starsHtml(review.rating) +
                                (canDelete ? '<button class="icon-link" type="button" data-del-review="' + review.id + '" aria-label="Delete review">' + icon.trash + '</button>' : '') +
                            '</div>' +
                        '</div>' +
                        (review.comment ? '<p class="review-text">' + escapeHtml(review.comment) + '</p>' : '') +
                    '</div>' +
                '</article>';
            });
            html += '</div>';
        }

        // Review form
        if (!state.auth) {
            html += '<div class="review-cta"><p>Share your experience with this product.</p><a class="btn btn-ghost btn-sm" href="#/login?product=' + product.id + '">' + icon.user + '<span>Sign in to write a review</span></a></div>';
        } else if (alreadyReviewed) {
            html += '<div class="review-cta"><p>Thanks for reviewing this product — you can edit it anytime by deleting and re-posting.</p></div>';
        } else {
            html += '<form class="review-form" id="reviewForm">' +
                '<h4>Write a review</h4>' +
                '<div class="star-picker" role="radiogroup" aria-label="Your rating">' +
                    [1, 2, 3, 4, 5].map((n) =>
                        '<button type="button" class="star-btn' + (n <= modalSelectedStar ? ' on' : '') + '" data-star="' + n + '" aria-label="' + n + ' star' + (n === 1 ? '' : 's') + '">' + icon.star + '</button>'
                    ).join('') +
                    '<span class="star-picker-label" id="starLabel">' + (modalSelectedStar ? modalSelectedStar + ' / 5' : 'Tap to rate') + '</span>' +
                '</div>' +
                '<textarea id="reviewComment" rows="3" maxlength="1000" placeholder="What did you like about this product? (optional)"></textarea>' +
                '<button class="btn btn-primary" type="submit">' + icon.check + '<span>Submit review</span></button>' +
            '</form>';
        }

        container.innerHTML = html;

        // Bind review events
        $$('[data-del-review]', container).forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm('Delete this review?')) return;
                try {
                    await API.deleteReview(Number(btn.dataset.delReview));
                    toast('Review deleted');
                    state.reviews = await API.getReviews(product.id) || [];
                    renderReviews(product);
                } catch (error) {
                    toast(error.message || 'Could not delete review', 'error');
                }
            });
        });

        $$('.star-btn', container).forEach((btn) => {
            btn.addEventListener('click', () => {
                modalSelectedStar = Number(btn.dataset.star);
                $$('.star-btn', container).forEach((b) => {
                    b.classList.toggle('on', Number(b.dataset.star) <= modalSelectedStar);
                });
                const label = $('#starLabel', container);
                if (label) label.textContent = modalSelectedStar + ' / 5';
            });
        });

        const form = $('#reviewForm', container);
        if (form) {
            form.addEventListener('submit', async (event) => {
                event.preventDefault();
                if (!modalSelectedStar) { toast('Please select a star rating first', 'info'); return; }
                const submitBtn = $('button[type="submit"]', form);
                if (submitBtn) submitBtn.disabled = true;
                try {
                    await API.createReview({
                        productId: product.id,
                        rating: modalSelectedStar,
                        comment: ($('#reviewComment', form).value || '').trim() || null
                    });
                    toast('Thanks for your review!');
                    modalSelectedStar = 0;
                    state.reviews = await API.getReviews(product.id) || [];
                    renderReviews(product);
                } catch (error) {
                    toast(error.message || 'Could not submit review', 'error');
                    if (submitBtn) submitBtn.disabled = false;
                }
            });
        }
    }

    // =========================================================================
    // Cart
    // =========================================================================
    function cartQuantity(cart) {
        if (!cart || !Array.isArray(cart.items)) return 0;
        return cart.items.reduce((sum, item) => sum + item.quantity, 0);
    }

    function updateCartBadge() {
        const el = $('#cartCount');
        if (!el) return;
        const count = cartQuantity(state.cart);
        el.hidden = count === 0;
        el.textContent = count > 99 ? '99+' : String(count);
    }

    async function loadCart() {
        if (!state.auth) {
            state.cart = null;
            updateCartBadge();
            return;
        }
        try {
            state.cart = await API.getCart();
        } catch (error) {
            if (error.status === 401) {
                logout(true);
                return;
            }
        }
        updateCartBadge();
    }

    async function addToCart(productId, quantity) {
        if (!state.auth) {
            toast('Please sign in to start shopping', 'info');
            redirectToLogin('#/?product=' + productId);
            return false;
        }
        try {
            state.cart = await API.addToCart(productId, quantity);
            updateCartBadge();
            toast('Added to cart');
            return true;
        } catch (error) {
            toast(error.message || 'Could not add item to cart', 'error');
            return false;
        }
    }

    function openDrawer() {
        const drawer = $('#cartDrawer');
        const overlay = $('#overlay');
        drawer.classList.add('open');
        drawer.setAttribute('aria-hidden', 'false');
        overlay.hidden = false;
        requestAnimationFrame(() => overlay.classList.add('show'));
        document.body.classList.add('no-scroll');
    }

    function closeDrawer() {
        const drawer = $('#cartDrawer');
        const overlay = $('#overlay');
        if (!drawer) return;
        drawer.classList.remove('open');
        drawer.setAttribute('aria-hidden', 'true');
        overlay.classList.remove('show');
        overlay.hidden = true;
        if (!state.modalProduct) document.body.classList.remove('no-scroll');
    }

    async function openCart() {
        if (!state.auth) {
            toast('Sign in to view your cart', 'info');
            redirectToLogin('#/');
            return;
        }
        await loadCart();
        renderCartDrawer();
        openDrawer();
    }

    function renderCartDrawer() {
        const drawer = $('#cartDrawer');
        if (!drawer) return;
        const cart = state.cart;
        const items = (cart && cart.items) || [];
        const count = cartQuantity(cart);

        let html = '<div class="drawer-head">' +
            '<div><h3>Your cart</h3><span>' + count + (count === 1 ? ' item' : ' items') + '</span></div>' +
            '<button class="icon-btn" type="button" data-close-drawer aria-label="Close cart">' + icon.close + '</button>' +
        '</div>';

        if (!items.length) {
            html += '<div class="drawer-body">' +
                '<div class="empty-state">' +
                    '<div class="empty-icon">' + icon.bag + '</div>' +
                    '<h3>Your cart is empty</h3>' +
                    '<p>Looks like you haven’t added anything yet. Explore the collection and find something you love.</p>' +
                    '<button class="btn btn-primary" type="button" data-close-drawer data-go-shop>Continue shopping</button>' +
                '</div>' +
            '</div>';
        } else {
            html += '<div class="drawer-body">';
            items.forEach((item) => {
                html += '<div class="cart-item">' +
                    '<div class="cart-item-img"><img src="' + escapeHtml(API.assetUrl(item.imageUrl) || imgOfProductId(item.productId)) + '" alt="' + escapeHtml(item.productName) + '" onerror="this.src=\'' + FALLBACK_IMG + '\'"></div>' +
                    '<div class="cart-item-info">' +
                        '<strong>' + escapeHtml(item.productName) + '</strong>' +
                        '<span class="cart-unit">' + formatMoney(item.price) + ' each</span>' +
                        '<div class="cart-item-controls">' +
                            '<div class="qty-control">' +
                                '<button type="button" data-cart-minus="' + item.productId + '" aria-label="Decrease quantity">' + icon.minus + '</button>' +
                                '<span>' + item.quantity + '</span>' +
                                '<button type="button" data-cart-plus="' + item.productId + '" aria-label="Increase quantity">' + icon.plus + '</button>' +
                            '</div>' +
                            '<button class="icon-link danger" type="button" data-cart-remove="' + item.productId + '" aria-label="Remove item">' + icon.trash + '</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="cart-item-total">' + formatMoney(item.subTotal) + '</div>' +
                '</div>';
            });
            html += '</div>';

            const total = Number(cart.totalPrice) || 0;
            const freeShipping = total >= 2000;
            html += '<div class="drawer-foot">' +
                '<div class="cart-total-row"><span>Subtotal</span><strong>' + formatMoney(total) + '</strong></div>' +
                '<p class="shipping-note">' + (freeShipping
                    ? '✓ You qualify for free shipping'
                    : 'Add ' + formatMoney(2000 - total) + ' more for free shipping') + '</p>' +
                '<button class="btn btn-primary btn-lg btn-block" type="button" data-checkout>' + icon.bag + '<span>Proceed to checkout</span></button>' +
                '<button class="link-btn" type="button" data-close-drawer>Continue shopping</button>' +
            '</div>';
        }

        drawer.innerHTML = html;
    }

    async function changeCartQty(productId, currentQty, delta) {
        try {
            if (delta > 0) {
                state.cart = await API.addToCart(productId, 1);
            } else if (currentQty <= 1) {
                await API.removeFromCart(productId);
                state.cart = await API.getCart();
            } else {
                await API.removeFromCart(productId);
                state.cart = await API.addToCart(productId, currentQty - 1);
            }
            updateCartBadge();
            renderCartDrawer();
        } catch (error) {
            toast(error.message || 'Could not update cart', 'error');
            await loadCart();
            renderCartDrawer();
        }
    }

    async function checkout() {
        const btn = $('[data-checkout]');
        if (btn) { btn.disabled = true; btn.innerHTML = '<span>Placing order…</span>'; }
        try {
            const order = await API.createOrder();
            state.cart = await API.getCart();
            updateCartBadge();
            closeDrawer();
            toast('Order #' + order.id + ' placed successfully');
            navigate('#/orders');
        } catch (error) {
            toast(error.message || 'Checkout failed. Please try again.', 'error');
            if (btn) { btn.disabled = false; btn.innerHTML = icon.bag + '<span>Proceed to checkout</span>'; }
        }
    }

    // =========================================================================
    // Orders view
    // =========================================================================
    function orderCardHtml(order) {
        const items = (order.orderItems || []).map((item) =>
            '<div class="order-item">' +
                '<div class="oi-img"><img src="' + escapeHtml(imgOfProductId(item.productId)) + '" alt="' + escapeHtml(item.productName) + '" onerror="this.src=\'' + FALLBACK_IMG + '\'"></div>' +
                '<div class="oi-info"><strong>' + escapeHtml(item.productName) + '</strong><span>' + item.quantity + ' × ' + formatMoney(item.unitPrice) + '</span></div>' +
                '<span class="oi-sub">' + formatMoney(item.subTotal) + '</span>' +
            '</div>'
        ).join('');

        return '<article class="order-card">' +
            '<header class="order-head">' +
                '<div><span class="order-id">Order #' + order.id + '</span><span class="order-date">' + formatDateTime(order.orderDate) + '</span></div>' +
                statusBadge(order.status) +
            '</header>' +
            '<div class="order-items">' + items + '</div>' +
            '<footer class="order-foot"><span>Total</span><strong>' + formatMoney(order.totalAmount) + '</strong></footer>' +
        '</article>';
    }

    async function renderOrders() {
        const app = $('#app');
        app.innerHTML = '<section class="page-section"><div class="container">' +
            '<div class="page-head"><div><span class="eyebrow">Account</span><h1 class="page-title">My orders</h1><p>Track your purchases and review order details.</p></div>' +
            '<a href="#/" class="btn btn-ghost">' + icon.arrowLeft + '<span>Continue shopping</span></a></div>' +
            '<div id="ordersList"><div class="skeleton skeleton-block"></div><div class="skeleton skeleton-block"></div></div>' +
        '</div></section>';

        state.ordersError = null;
        try {
            state.orders = await API.getMyOrders() || [];
        } catch (error) {
            if (error.status === 401) { logout(true); return; }
            state.ordersError = error.message || 'Could not load orders';
            state.orders = [];
        }
        if (state.view !== 'orders') return;

        const list = $('#ordersList');
        if (!list) return;

        if (state.ordersError) {
            list.innerHTML = emptyStateHtml('Could not load your orders', state.ordersError, '<button class="btn btn-primary" type="button" id="retryOrders">Try again</button>');
            const retry = $('#retryOrders');
            if (retry) retry.addEventListener('click', renderOrders);
            return;
        }

        if (!state.orders.length) {
            list.innerHTML = emptyStateHtml('No orders yet', 'When you place an order, it will appear here with live status updates.',
                '<a href="#/" class="btn btn-primary">' + icon.arrowRight + '<span>Start shopping</span></a>');
            return;
        }

        list.innerHTML = '<div class="orders-list">' + state.orders.map(orderCardHtml).join('') + '</div>';
    }

    // =========================================================================
    // Auth view
    // =========================================================================
    function renderAuth(mode) {
        const isLogin = mode === 'login';
        const app = $('#app');
        app.innerHTML = '<section class="auth-page"><div class="container">' +
            '<div class="auth-card">' +
                '<aside class="auth-visual">' +
                    '<a href="#/" class="brand brand-light">' +
                        '<span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 64 64" width="34" height="34"><rect width="64" height="64" rx="18" fill="currentColor"/><path d="M19 45V19l26 26V19" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
                        '<span class="brand-text">NOVA<small>store</small></span>' +
                    '</a>' +
                    '<div class="auth-visual-copy">' +
                        '<h2>Curated objects.<br><em>Effortless</em> checkout.</h2>' +
                        '<p>Join NOVA to keep your cart across devices, track every order and unlock member-only edits.</p>' +
                    '</div>' +
                    '<ul class="auth-points">' +
                        '<li>' + icon.truck + '<span>Free delivery on orders over EGP 2,000</span></li>' +
                        '<li>' + icon.shield + '<span>Secure JWT-protected checkout</span></li>' +
                        '<li>' + icon.refresh + '<span>30-day easy returns</span></li>' +
                    '</ul>' +
                '</aside>' +
                '<div class="auth-form-panel">' +
                    '<div class="auth-tabs">' +
                        '<a href="#/login" class="auth-tab' + (isLogin ? ' active' : '') + '">Sign in</a>' +
                        '<a href="#/register" class="auth-tab' + (!isLogin ? ' active' : '') + '">Create account</a>' +
                    '</div>' +
                    (isLogin ? loginFormHtml() : registerFormHtml()) +
                '</div>' +
            '</div>' +
        '</div></section>';

        bindAuthEvents(mode);
    }

    function loginFormHtml() {
        return '<form id="loginForm" novalidate>' +
            '<h3 class="auth-title">Welcome back</h3>' +
            '<p class="auth-subtitle">Sign in to your NOVA account to continue.</p>' +
            '<div class="form-error" id="authError" hidden></div>' +
            '<div class="field"><label for="loginEmail">Email address</label><input id="loginEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com" required></div>' +
            '<div class="field"><label for="loginPassword">Password</label><input id="loginPassword" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required></div>' +
            '<button class="btn btn-primary btn-lg btn-block" type="submit" id="loginSubmit">' + icon.user + '<span>Sign in</span></button>' +
            '<div class="demo-box">' +
                '<div><strong>Admin demo account</strong><span>admin@ecommerce.com · Admin@123</span></div>' +
                '<button type="button" class="btn btn-ghost btn-sm" id="fillAdmin">Use admin</button>' +
            '</div>' +
            '<p class="auth-switch">New to NOVA? <a href="#/register">Create an account</a></p>' +
        '</form>';
    }

    function registerFormHtml() {
        return '<form id="registerForm" novalidate>' +
            '<h3 class="auth-title">Create your account</h3>' +
            '<p class="auth-subtitle">It takes less than a minute — then start shopping.</p>' +
            '<div class="form-error" id="authError" hidden></div>' +
            '<div class="field-row">' +
                '<div class="field"><label for="regFullName">Full name</label><input id="regFullName" name="fullName" type="text" autocomplete="name" placeholder="Mina Kamel" required></div>' +
                '<div class="field"><label for="regUserName">Username</label><input id="regUserName" name="userName" type="text" autocomplete="username" placeholder="minakamel" required></div>' +
            '</div>' +
            '<div class="field"><label for="regEmail">Email address</label><input id="regEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com" required></div>' +
            '<div class="field"><label for="regAddress">Address <span class="opt">(optional)</span></label><input id="regAddress" name="address" type="text" autocomplete="street-address" placeholder="City, street"></div>' +
            '<div class="field"><label for="regPassword">Password</label><input id="regPassword" name="password" type="password" autocomplete="new-password" placeholder="At least 6 characters" required>' +
                '<span class="field-hint">Use 6+ characters with uppercase, lowercase, a number and a symbol (e.g. Mina@123).</span></div>' +
            '<button class="btn btn-primary btn-lg btn-block" type="submit" id="registerSubmit">' + icon.check + '<span>Create account</span></button>' +
            '<p class="auth-switch">Already have an account? <a href="#/login">Sign in</a></p>' +
        '</form>';
    }

    function showAuthError(message) {
        const box = $('#authError');
        if (!box) return;
        box.textContent = message;
        box.hidden = !message;
    }

    async function afterAuthSuccess(response, greeting) {
        state.auth = {
            userId: response.userId,
            fullName: response.fullName,
            email: response.email,
            token: response.token
        };
        API.setAuth(state.auth);
        updateAuthUi();
        await loadCart();
        toast(greeting);
        const after = sessionStorage.getItem('nova_after_login');
        sessionStorage.removeItem('nova_after_login');
        navigate(after || '#/');
    }

    function bindAuthEvents(mode) {
        if (mode === 'login') {
            const form = $('#loginForm');
            const fillAdmin = $('#fillAdmin');
            if (fillAdmin) {
                fillAdmin.addEventListener('click', () => {
                    $('#loginEmail').value = 'admin@ecommerce.com';
                    $('#loginPassword').value = 'Admin@123';
                    showAuthError('');
                    $('#loginSubmit').focus();
                });
            }
            if (form) {
                form.addEventListener('submit', async (event) => {
                    event.preventDefault();
                    showAuthError('');
                    const email = $('#loginEmail').value.trim();
                    const password = $('#loginPassword').value;
                    if (!email || !password) { showAuthError('Please enter your email and password.'); return; }
                    const btn = $('#loginSubmit');
                    btn.disabled = true;
                    btn.innerHTML = '<span>Signing in…</span>';
                    try {
                        const response = await API.login(email, password);
                        await afterAuthSuccess(response, 'Welcome back, ' + (response.fullName || 'friend') + '!');
                    } catch (error) {
                        showAuthError(error.message || 'Sign in failed.');
                        btn.disabled = false;
                        btn.innerHTML = icon.user + '<span>Sign in</span>';
                    }
                });
            }
        } else {
            const form = $('#registerForm');
            if (form) {
                form.addEventListener('submit', async (event) => {
                    event.preventDefault();
                    showAuthError('');
                    const dto = {
                        fullName: $('#regFullName').value.trim(),
                        userName: $('#regUserName').value.trim(),
                        email: $('#regEmail').value.trim(),
                        address: $('#regAddress').value.trim() || null,
                        password: $('#regPassword').value
                    };
                    if (!dto.fullName || !dto.userName || !dto.email || !dto.password) {
                        showAuthError('Please fill in all required fields.');
                        return;
                    }
                    const btn = $('#registerSubmit');
                    btn.disabled = true;
                    btn.innerHTML = '<span>Creating account…</span>';
                    try {
                        const response = await API.register(dto);
                        await afterAuthSuccess(response, 'Welcome to NOVA, ' + (response.fullName || 'friend') + '!');
                    } catch (error) {
                        showAuthError(error.message || 'Registration failed.');
                        btn.disabled = false;
                        btn.innerHTML = icon.check + '<span>Create account</span>';
                    }
                });
            }
        }
    }

    // =========================================================================
    // Admin dashboard
    // =========================================================================
    function renderAccessDenied() {
        $('#app').innerHTML = '<section class="page-section"><div class="container">' +
            emptyStateHtml('Admin access required', 'This area is restricted to administrators. Sign in with an admin account to continue.',
                '<a href="#/" class="btn btn-primary">' + icon.arrowLeft + '<span>Back to store</span></a>') +
        '</div></section>';
    }

    async function loadAdminData(force = true) {
        const [products, categories, orders] = await Promise.all([
            API.getProducts(),
            API.getCategories(),
            API.getAllOrders()
        ]);
        if (force) {
            state.products = products || [];
            state.categories = categories || [];
            catalogPromise = Promise.resolve();
            state.loadingProducts = false;
        }
        state.admin.orders = orders || [];
    }

    async function renderAdmin() {
        if (!state.isAdmin) { renderAccessDenied(); return; }
        const app = $('#app');
        app.innerHTML = '<section class="page-section admin-page"><div class="container">' +
            '<div class="page-head">' +
                '<div><span class="eyebrow">Control center</span><h1 class="page-title">Admin dashboard</h1><p>Manage your catalog, categories and customer orders.</p></div>' +
                '<a href="#/" class="btn btn-ghost">' + icon.arrowLeft + '<span>Back to store</span></a>' +
            '</div>' +
            '<div class="admin-tabs" id="adminTabs" role="tablist">' +
                adminTabBtn('overview', 'Overview', icon.chart) +
                adminTabBtn('products', 'Products', icon.box) +
                adminTabBtn('categories', 'Categories', icon.tag) +
                adminTabBtn('orders', 'Orders', icon.bag) +
            '</div>' +
            '<div id="adminContent"><div class="skeleton skeleton-block"></div></div>' +
        '</div></section>';

        const tabs = $('#adminTabs');
        tabs.addEventListener('click', (event) => {
            const btn = event.target.closest('[data-admin-tab]');
            if (!btn) return;
            state.admin.tab = btn.dataset.adminTab;
            renderAdminTab();
        });

        try {
            await loadAdminData(true);
        } catch (error) {
            if (error.status === 401 || error.status === 403) { logout(true); return; }
            $('#adminContent').innerHTML = emptyStateHtml('Could not load dashboard', error.message || 'Unknown error',
                '<button class="btn btn-primary" type="button" id="retryAdmin">Try again</button>');
            const retry = $('#retryAdmin');
            if (retry) retry.addEventListener('click', renderAdmin);
            return;
        }
        if (state.view !== 'admin') return;
        renderAdminTab();
    }

    function adminTabBtn(key, label, ico, badge) {
        return '<button type="button" class="admin-tab' + (state.admin.tab === key ? ' active' : '') + '" data-admin-tab="' + key + '" role="tab">' +
            ico + '<span>' + label + '</span>' + (badge !== undefined ? '<span class="tab-badge">' + badge + '</span>' : '') + '</button>';
    }

    function renderAdminTab() {
        if (!state.isAdmin) return;
        const tabs = $('#adminTabs');
        if (tabs) {
            tabs.innerHTML =
                adminTabBtn('overview', 'Overview', icon.chart) +
                adminTabBtn('products', 'Products', icon.box, state.products.length) +
                adminTabBtn('categories', 'Categories', icon.tag, state.categories.length) +
                adminTabBtn('orders', 'Orders', icon.bag, state.admin.orders.length);
        }
        const content = $('#adminContent');
        if (!content) return;

        if (state.admin.tab === 'products') renderAdminProducts(content);
        else if (state.admin.tab === 'categories') renderAdminCategories(content);
        else if (state.admin.tab === 'orders') renderAdminOrders(content);
        else renderAdminOverview(content);
    }

    function renderAdminOverview(content) {
        const orders = state.admin.orders || [];
        const revenue = orders
            .filter((o) => o.status !== 'Cancelled')
            .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
        const pending = orders.filter((o) => o.status === 'Pending').length;
        const lowStock = state.products.filter((p) => p.stock <= 5);
        const customers = new Set(orders.map((o) => o.userId)).size;

        const recentOrders = orders.slice(0, 5).map((o) =>
            '<div class="mini-row">' +
                '<div class="mini-main"><strong>#' + o.id + ' · ' + escapeHtml(o.customerName || 'Customer') + '</strong><span>' + formatDate(o.orderDate) + ' · ' + (o.orderItems || []).length + ' item(s)</span></div>' +
                '<div class="mini-end"><strong>' + formatMoney(o.totalAmount) + '</strong>' + statusBadge(o.status) + '</div>' +
            '</div>'
        ).join('');

        const lowStockRows = lowStock.length
            ? lowStock.map((p) =>
                '<div class="mini-row">' +
                    '<div class="mini-product"><img src="' + escapeHtml(productImage(p)) + '" alt="" onerror="this.src=\'' + FALLBACK_IMG + '\'"><span>' + escapeHtml(p.name) + '</span></div>' +
                    '<span class="badge ' + (p.stock === 0 ? 'badge-danger' : 'badge-warn') + '">' + (p.stock === 0 ? 'Out of stock' : p.stock + ' left') + '</span>' +
                '</div>'
            ).join('')
            : '<p class="muted-text">All products are well stocked.</p>';

        content.innerHTML =
            '<div class="stat-grid">' +
                statCard(icon.box, 'Products', state.products.length, state.categories.length + ' categories') +
                statCard(icon.bag, 'Orders', orders.length, pending + ' pending') +
                statCard(icon.chart, 'Revenue', formatMoney(revenue), 'Excluding cancelled') +
                statCard(icon.user, 'Customers', customers, 'Unique buyers') +
            '</div>' +
            '<div class="overview-grid">' +
                '<div class="panel"><div class="panel-head"><h3>Recent orders</h3><button class="link-btn dark" type="button" data-goto-tab="orders">View all</button></div>' +
                    (recentOrders || '<p class="muted-text">No orders yet.</p>') +
                '</div>' +
                '<div class="panel"><div class="panel-head"><h3>Low stock alerts</h3><span class="count-pill">' + lowStock.length + '</span></div>' +
                    lowStockRows +
                '</div>' +
            '</div>';

        $$('[data-goto-tab]', content).forEach((btn) => btn.addEventListener('click', () => {
            state.admin.tab = btn.dataset.gotoTab;
            renderAdminTab();
        }));
    }

    function statCard(ico, label, value, sub) {
        return '<div class="stat-card">' +
            '<div class="stat-icon">' + ico + '</div>' +
            '<span class="stat-label">' + escapeHtml(label) + '</span>' +
            '<strong class="stat-value">' + escapeHtml(value) + '</strong>' +
            '<span class="stat-sub">' + escapeHtml(sub) + '</span>' +
        '</div>';
    }

    function renderAdminProducts(content) {
        const options = state.categories.map((c) => '<option value="' + c.id + '">' + escapeHtml(c.name) + '</option>').join('');
        const rows = state.products.map((p) =>
            '<tr>' +
                '<td><div class="table-product"><img src="' + escapeHtml(productImage(p)) + '" alt="" onerror="this.src=\'' + FALLBACK_IMG + '\'"><span>' + escapeHtml(p.name) + '</span></div></td>' +
                '<td><span class="tag-pill">' + escapeHtml(p.categoryName || '—') + '</span></td>' +
                '<td class="num">' + formatMoney(p.price) + '</td>' +
                '<td class="num"><span class="badge ' + (p.stock === 0 ? 'badge-danger' : p.stock <= 5 ? 'badge-warn' : 'badge-ok') + '">' + p.stock + '</span></td>' +
                '<td class="num"><button class="icon-btn danger" type="button" data-del-product="' + p.id + '" data-product-name="' + escapeHtml(p.name) + '" aria-label="Delete ' + escapeHtml(p.name) + '">' + icon.trash + '</button></td>' +
            '</tr>'
        ).join('');

        content.innerHTML =
        '<div class="admin-grid">' +
            '<form class="panel form-panel" id="productForm">' +
                '<div class="panel-head"><h3>Add new product</h3></div>' +
                '<div class="field"><label for="npName">Product name</label><input id="npName" name="name" maxlength="150" required placeholder="e.g. Minimalist Ceramic Mug"></div>' +
                '<div class="field-row">' +
                    '<div class="field"><label for="npPrice">Price (EGP)</label><input id="npPrice" name="price" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>' +
                    '<div class="field"><label for="npStock">Stock</label><input id="npStock" name="stock" type="number" min="0" step="1" required placeholder="0"></div>' +
                '</div>' +
                '<div class="field"><label for="npCategory">Category</label><select id="npCategory" name="categoryId" required>' + (options || '<option value="">No categories — create one first</option>') + '</select></div>' +
                '<div class="field"><label for="npImage">Image URL <span class="opt">(optional)</span></label><input id="npImage" name="imageUrl" maxlength="500" placeholder="/images/products/placeholder.svg"></div>' +
                '<button class="btn btn-primary btn-block" type="submit"' + (state.categories.length ? '' : ' disabled') + '>' + icon.plus + '<span>Add product</span></button>' +
            '</form>' +
            '<div class="panel table-panel">' +
                '<div class="panel-head"><h3>Products <span class="count-pill">' + state.products.length + '</span></h3></div>' +
                '<div class="table-wrap">' +
                    (state.products.length
                        ? '<table class="data-table"><thead><tr><th>Product</th><th>Category</th><th class="num">Price</th><th class="num">Stock</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>'
                        : '<p class="muted-text pad">No products yet. Add your first product using the form.</p>') +
                '</div>' +
            '</div>' +
        '</div>';

        const form = $('#productForm');
        if (form) {
            form.addEventListener('submit', async (event) => {
                event.preventDefault();
                const name = $('#npName').value.trim();
                const price = Number($('#npPrice').value);
                const stock = Number($('#npStock').value);
                const categoryId = Number($('#npCategory').value);
                const imageUrl = $('#npImage').value.trim() || null;

                if (!name) { toast('Product name is required', 'error'); return; }
                if (!(price > 0)) { toast('Price must be greater than zero', 'error'); return; }
                if (!Number.isInteger(stock) || stock < 0) { toast('Stock must be zero or a positive whole number', 'error'); return; }
                if (!categoryId) { toast('Please choose a category', 'error'); return; }

                const submitBtn = $('button[type="submit"]', form);
                if (submitBtn) submitBtn.disabled = true;
                try {
                    await API.createProduct({ name, price, stock, imageUrl, categoryId });
                    toast('Product added: ' + name);
                    await refreshAdminView();
                } catch (error) {
                    toast(error.message || 'Could not add product', 'error');
                    if (submitBtn) submitBtn.disabled = false;
                }
            });
        }

        $$('[data-del-product]', content).forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = Number(btn.dataset.delProduct);
                if (!confirm('Delete "' + btn.dataset.productName + '"? This cannot be undone.')) return;
                try {
                    await API.deleteProduct(id);
                    toast('Product deleted');
                    await refreshAdminView();
                } catch (error) {
                    toast(error.message || 'Could not delete product', 'error');
                }
            });
        });
    }

    function renderAdminCategories(content) {
        const countByCategory = {};
        state.products.forEach((p) => { countByCategory[p.categoryId] = (countByCategory[p.categoryId] || 0) + 1; });

        const rows = state.categories.map((c) =>
            '<tr>' +
                '<td><strong>' + escapeHtml(c.name) + '</strong></td>' +
                '<td class="num">' + (countByCategory[c.id] || 0) + ' product(s)</td>' +
                '<td class="num"><button class="icon-btn danger" type="button" data-del-category="' + c.id + '" data-category-name="' + escapeHtml(c.name) + '" aria-label="Delete ' + escapeHtml(c.name) + '">' + icon.trash + '</button></td>' +
            '</tr>'
        ).join('');

        content.innerHTML =
        '<div class="admin-grid">' +
            '<form class="panel form-panel" id="categoryForm">' +
                '<div class="panel-head"><h3>Add category</h3></div>' +
                '<div class="field"><label for="ncName">Category name</label><input id="ncName" name="name" maxlength="100" required placeholder="e.g. Sports & Outdoors"></div>' +
                '<button class="btn btn-primary btn-block" type="submit">' + icon.plus + '<span>Add category</span></button>' +
            '</form>' +
            '<div class="panel table-panel">' +
                '<div class="panel-head"><h3>Categories <span class="count-pill">' + state.categories.length + '</span></h3></div>' +
                '<div class="table-wrap">' +
                    (state.categories.length
                        ? '<table class="data-table"><thead><tr><th>Name</th><th class="num">Products</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>'
                        : '<p class="muted-text pad">No categories yet.</p>') +
                '</div>' +
            '</div>' +
        '</div>';

        const form = $('#categoryForm');
        if (form) {
            form.addEventListener('submit', async (event) => {
                event.preventDefault();
                const name = $('#ncName').value.trim();
                if (!name) { toast('Category name is required', 'error'); return; }
                const submitBtn = $('button[type="submit"]', form);
                if (submitBtn) submitBtn.disabled = true;
                try {
                    await API.createCategory(name);
                    toast('Category added: ' + name);
                    await refreshAdminView();
                } catch (error) {
                    toast(error.message || 'Could not add category', 'error');
                    if (submitBtn) submitBtn.disabled = false;
                }
            });
        }

        $$('[data-del-category]', content).forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = Number(btn.dataset.delCategory);
                if (!confirm('Delete category "' + btn.dataset.categoryName + '"? Any products inside it will also be removed.')) return;
                try {
                    await API.deleteCategory(id);
                    toast('Category deleted');
                    await refreshAdminView();
                } catch (error) {
                    toast(error.message || 'Could not delete category', 'error');
                }
            });
        });
    }

    function renderAdminOrders(content) {
        const orders = state.admin.orders || [];
        if (!orders.length) {
            content.innerHTML = '<div class="panel">' + emptyStateHtml('No orders yet', 'Customer orders will appear here as soon as they are placed.') + '</div>';
            return;
        }

        content.innerHTML = '<div class="admin-orders">' + orders.map((order) => {
            const items = (order.orderItems || []).map((item) =>
                '<div class="ao-item">' +
                    '<div class="table-product"><img src="' + escapeHtml(imgOfProductId(item.productId)) + '" alt="" onerror="this.src=\'' + FALLBACK_IMG + '\'"><span>' + escapeHtml(item.productName) + '</span></div>' +
                    '<span class="ao-qty">' + item.quantity + ' × ' + formatMoney(item.unitPrice) + '</span>' +
                    '<strong class="ao-sub">' + formatMoney(item.subTotal) + '</strong>' +
                '</div>'
            ).join('');

            const statusOptions = ORDER_STATUSES.map((status) =>
                '<option value="' + status + '"' + (status === order.status ? ' selected' : '') + '>' + status + '</option>'
            ).join('');

            return '<article class="admin-order panel">' +
                '<header class="ao-head">' +
                    '<div class="ao-customer">' +
                        '<div class="review-avatar">' + escapeHtml(initialsOf(order.customerName || '?')) + '</div>' +
                        '<div><strong>Order #' + order.id + ' · ' + escapeHtml(order.customerName || 'Customer') + '</strong>' +
                        '<span>' + escapeHtml(order.customerEmail || order.userId) + ' · ' + formatDateTime(order.orderDate) + '</span></div>' +
                    '</div>' +
                    '<div class="ao-controls">' +
                        '<span class="ao-total">' + formatMoney(order.totalAmount) + '</span>' +
                        '<div class="select-wrap small"><select data-order-status="' + order.id + '" aria-label="Order status">' + statusOptions + '</select></div>' +
                    '</div>' +
                '</header>' +
                '<div class="ao-items">' + items + '</div>' +
            '</article>';
        }).join('') + '</div>';

        $$('[data-order-status]', content).forEach((select) => {
            select.addEventListener('change', async () => {
                const id = Number(select.dataset.orderStatus);
                const newStatus = select.value;
                select.disabled = true;
                try {
                    const updated = await API.updateOrderStatus(id, newStatus);
                    const index = state.admin.orders.findIndex((o) => o.id === id);
                    if (index >= 0 && updated) state.admin.orders[index] = updated;
                    toast('Order #' + id + ' updated to ' + newStatus);
                    renderAdminTab();
                } catch (error) {
                    toast(error.message || 'Could not update order status', 'error');
                    select.disabled = false;
                    const order = state.admin.orders.find((o) => o.id === id);
                    if (order) select.value = order.status;
                }
            });
        });
    }

    async function refreshAdminView() {
        try {
            await ensureCatalog(true);
            state.admin.orders = await API.getAllOrders() || [];
        } catch (error) {
            toast(error.message || 'Could not refresh data', 'error');
        }
        if (state.view === 'admin') renderAdminTab();
    }

    // =========================================================================
    // Global events & init
    // =========================================================================
    function bindGlobalEvents() {
        window.addEventListener('hashchange', handleRoute);

        const search = $('#searchInput');
        if (search) {
            search.addEventListener('input', () => {
                clearTimeout(searchTimer);
                searchTimer = setTimeout(() => {
                    state.filters.search = search.value;
                    if (state.filters.search && state.view !== 'shop') {
                        navigate('#/');
                    } else if (state.view === 'shop') {
                        renderGrid();
                    }
                }, 160);
            });
        }

        const cartBtn = $('#cartBtn');
        if (cartBtn) cartBtn.addEventListener('click', openCart);

        const overlay = $('#overlay');
        if (overlay) overlay.addEventListener('click', closeDrawer);

        const drawer = $('#cartDrawer');
        if (drawer) {
            drawer.addEventListener('click', async (event) => {
                if (event.target.closest('[data-go-shop]')) { closeDrawer(); navigate('#/'); return; }
                if (event.target.closest('[data-close-drawer]')) { closeDrawer(); return; }

                const plus = event.target.closest('[data-cart-plus]');
                if (plus) {
                    const id = Number(plus.dataset.cartPlus);
                    const item = state.cart && state.cart.items.find((i) => i.productId === id);
                    if (item) changeCartQty(id, item.quantity, +1);
                    return;
                }
                const minus = event.target.closest('[data-cart-minus]');
                if (minus) {
                    const id = Number(minus.dataset.cartMinus);
                    const item = state.cart && state.cart.items.find((i) => i.productId === id);
                    if (item) changeCartQty(id, item.quantity, -1);
                    return;
                }
                const remove = event.target.closest('[data-cart-remove]');
                if (remove) {
                    const id = Number(remove.dataset.cartRemove);
                    try {
                        await API.removeFromCart(id);
                        state.cart = await API.getCart();
                        updateCartBadge();
                        renderCartDrawer();
                        toast('Removed from cart', 'info');
                    } catch (error) {
                        toast(error.message || 'Could not remove item', 'error');
                    }
                    return;
                }
                if (event.target.closest('[data-checkout]')) checkout();
            });
        }

        const menuToggle = $('#menuToggle');
        if (menuToggle) {
            menuToggle.addEventListener('click', () => {
                const nav = $('#mainNav');
                if (nav) nav.classList.toggle('open');
            });
        }

        $$('[data-footer-cat]').forEach((link) => {
            link.addEventListener('click', async (event) => {
                event.preventDefault();
                const name = link.dataset.footerCat || '';
                if (name) {
                    await ensureCatalog();
                    const cat = state.categories.find((c) => c.name.toLowerCase() === name.toLowerCase());
                    if (cat) setCategoryFilter(cat.id, cat.name);
                    else setCategoryFilter(null, name);
                } else {
                    setCategoryFilter(null, null);
                    state.filters.search = '';
                    const searchEl = $('#searchInput');
                    if (searchEl) searchEl.value = '';
                }
                if (parseRoute().path !== '/') navigate('#/');
                else {
                    renderChips();
                    renderGrid();
                    const catalog = $('#catalog');
                    if (catalog) catalog.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                if ($('#modalRoot').innerHTML) closeModal();
                else closeDrawer();
            }
        });
    }

    function applyRuntimeConfig() {
        const swaggerLink = $('#swaggerLink');
        if (API.isDemo()) {
            const banner = document.createElement('div');
            banner.className = 'demo-banner';
            banner.id = 'demoBanner';
            banner.innerHTML = '<strong>Preview mode</strong> — this static demo keeps its catalog, cart, orders and accounts in your browser only. ' +
                'Sign in with <strong>admin@ecommerce.com</strong> / <strong>Admin@123</strong> to explore the admin dashboard.';
            const header = $('#siteHeader');
            if (header && header.parentNode) header.parentNode.insertBefore(banner, header);
            if (swaggerLink) swaggerLink.hidden = true;
        } else if (API.apiBaseUrl && swaggerLink) {
            swaggerLink.href = API.apiBaseUrl + '/swagger';
        }
    }

    async function init() {
        const yearEl = $('#year');
        if (yearEl) yearEl.textContent = new Date().getFullYear();

        applyRuntimeConfig();
        refreshAuthFlags();
        updateAuthUi();
        bindGlobalEvents();
        updateCartBadge();

        if (state.auth) await loadCart();
        await handleRoute();
    }

    document.addEventListener('DOMContentLoaded', init);
})();
