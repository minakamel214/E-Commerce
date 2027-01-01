/* NOVA Store — in-browser preview API.
 * Used only on static hosting (e.g. GitHub Pages) when no backend URL is configured.
 * It mirrors the ASP.NET Core API's behaviour and keeps data in localStorage. */
(function () {
    'use strict';

    const DB_KEY = 'nova_demo_db_v1';
    const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    const ADMIN_EMAIL = 'admin@ecommerce.com';
    const ADMIN_PASSWORD = 'Admin@123';

    const SEED_CATEGORIES = ['Electronics', 'Fashion', 'Home & Living', 'Accessories'];

    const SEED_PRODUCTS = [
        { name: 'Aurora Wireless Headphones', price: 2499, stock: 24, imageUrl: '/images/products/headphones.svg', categoryId: 1 },
        { name: 'Pulse Smartwatch Series 5', price: 1899, stock: 18, imageUrl: '/images/products/smartwatch.svg', categoryId: 1 },
        { name: 'Sonic Mini Bluetooth Speaker', price: 899, stock: 35, imageUrl: '/images/products/speaker.svg', categoryId: 1 },
        { name: 'CloudStep Running Sneakers', price: 1450, stock: 30, imageUrl: '/images/products/sneaker.svg', categoryId: 2 },
        { name: 'Urban Canvas Backpack', price: 750, stock: 40, imageUrl: '/images/products/backpack.svg', categoryId: 2 },
        { name: 'Halo Desk Lamp', price: 620, stock: 22, imageUrl: '/images/products/lamp.svg', categoryId: 3 },
        { name: 'Brewhaven French Press', price: 480, stock: 16, imageUrl: '/images/products/frenchpress.svg', categoryId: 3 },
        { name: 'Noir Polarized Sunglasses', price: 540, stock: 27, imageUrl: '/images/products/sunglasses.svg', categoryId: 4 }
    ];

    function nowIso() { return new Date().toISOString(); }

    function clone(value) { return value === undefined ? undefined : JSON.parse(JSON.stringify(value)); }

    function seed() {
        return {
            users: [{
                id: 'u-admin',
                fullName: 'Admin',
                userName: 'admin',
                email: ADMIN_EMAIL,
                password: ADMIN_PASSWORD,
                address: 'Main Office',
                roles: ['Admin']
            }],
            categories: SEED_CATEGORIES.map((name, i) => ({ id: i + 1, name })),
            products: SEED_PRODUCTS.map((p, i) => ({ id: i + 1, name: p.name, price: p.price, stock: p.stock, imageUrl: p.imageUrl, categoryId: p.categoryId })),
            carts: {},
            orders: [],
            reviews: [],
            next: { category: 5, product: 9, order: 1, review: 1, user: 1 }
        };
    }

    function load() {
        try {
            const raw = localStorage.getItem(DB_KEY);
            if (raw) {
                const db = JSON.parse(raw);
                if (db && Array.isArray(db.users) && Array.isArray(db.products) && db.next) return db;
            }
        } catch { /* fall through to a fresh seed */ }
        const db = seed();
        save(db);
        return db;
    }

    function save(db) {
        try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch { /* storage full or blocked */ }
    }

    function fail(status, message) {
        const error = new Error(message);
        error.status = status;
        throw error;
    }

    function b64url(value) {
        return btoa(unescape(encodeURIComponent(value)))
            .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    function makeToken(user) {
        const now = Math.floor(Date.now() / 1000);
        const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
        const payload = b64url(JSON.stringify({
            nameid: user.id,
            unique_name: user.userName,
            email: user.email,
            role: user.roles,
            iss: 'nova-preview',
            aud: 'nova-preview',
            exp: now + 7 * 24 * 3600
        }));
        return header + '.' + payload + '.preview';
    }

    function decodeToken(token) {
        try {
            const part = String(token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
            return JSON.parse(decodeURIComponent(escape(atob(part))));
        } catch {
            return null;
        }
    }

    function currentUser(db, auth) {
        if (!auth || !auth.token) return null;
        const payload = decodeToken(auth.token);
        if (!payload || (payload.exp && payload.exp * 1000 < Date.now())) return null;
        return db.users.find((u) => u.id === payload.nameid) || null;
    }

    function requireUser(db, auth) {
        const user = currentUser(db, auth);
        if (!user) fail(401, 'Please sign in to continue.');
        return user;
    }

    function requireAdmin(db, auth) {
        const user = requireUser(db, auth);
        if (user.roles.indexOf('Admin') === -1) fail(403, 'You are not allowed to perform this action.');
        return user;
    }

    function authResponse(user) {
        return { userId: user.id, fullName: user.fullName, email: user.email, token: makeToken(user) };
    }

    function categoryName(db, id) {
        const category = db.categories.find((c) => c.id === id);
        return category ? category.name : '';
    }

    function productOut(db, p) {
        return {
            id: p.id,
            name: p.name,
            price: p.price,
            stock: p.stock,
            imageUrl: p.imageUrl,
            categoryId: p.categoryId,
            categoryName: categoryName(db, p.categoryId)
        };
    }

    function cartOut(db, userId) {
        const items = (db.carts[userId] || []).map((line) => {
            const product = db.products.find((p) => p.id === line.productId);
            const price = product ? product.price : 0;
            return {
                id: line.productId,
                productId: line.productId,
                productName: product ? product.name : 'Unavailable product',
                imageUrl: product ? product.imageUrl : null,
                price,
                quantity: line.quantity,
                subTotal: price * line.quantity
            };
        });
        return {
            id: 1,
            userId,
            items,
            totalPrice: items.reduce((sum, item) => sum + item.subTotal, 0)
        };
    }

    function orderOut(db, order) {
        const customer = db.users.find((u) => u.id === order.userId);
        return {
            id: order.id,
            userId: order.userId,
            customerName: customer ? customer.fullName : '',
            customerEmail: customer ? customer.email : '',
            orderDate: order.orderDate,
            totalAmount: order.totalAmount,
            status: order.status,
            orderItems: order.orderItems.map((item) => ({
                productId: item.productId,
                productName: item.productName,
                unitPrice: item.unitPrice,
                quantity: item.quantity,
                subTotal: item.unitPrice * item.quantity
            }))
        };
    }

    function reviewOut(db, review) {
        const user = db.users.find((u) => u.id === review.userId);
        return {
            id: review.id,
            productId: review.productId,
            userId: review.userId,
            userName: user ? user.fullName : '',
            rating: review.rating,
            comment: review.comment,
            createdAt: review.createdAt
        };
    }

    function passwordProblem(password) {
        const value = String(password || '');
        const problems = [];
        if (value.length < 6) problems.push('at least 6 characters');
        if (!/[A-Z]/.test(value)) problems.push('an uppercase letter');
        if (!/[a-z]/.test(value)) problems.push('a lowercase letter');
        if (!/[0-9]/.test(value)) problems.push('a digit');
        if (!/[^A-Za-z0-9]/.test(value)) problems.push('a special character');
        return problems.length ? 'Password must contain ' + problems.join(', ') + '.' : null;
    }

    function handle(path, options) {
        const method = (options && options.method) || 'GET';
        const body = options && options.body;
        const auth = options && options.auth;
        const parts = String(path).split('?')[0].split('/').filter(Boolean);
        // parts: ['api', resource, ...rest]
        const resource = parts[1];
        const rest = parts.slice(2);

        const db = load();
        const result = route(db, resource, rest, method, body, auth);
        return clone(result === undefined ? null : result);
    }

    function route(db, resource, rest, method, body, auth) {
        if (resource === 'auth') return routeAuth(db, rest, method, body);

        if (resource === 'products') {
            if (rest.length === 0 && method === 'GET') {
                return db.products.map((p) => productOut(db, p));
            }
            if (rest.length === 0 && method === 'POST') {
                requireAdmin(db, auth);
                const name = String((body && body.name) || '').trim();
                const price = Number(body && body.price);
                const stock = Number(body && body.stock);
                const categoryId = Number(body && body.categoryId);
                if (!name || !(price > 0) || !Number.isInteger(stock) || stock < 0) fail(400, 'Invalid product details.');
                if (!db.categories.some((c) => c.id === categoryId)) fail(400, 'Category does not exist.');
                const imageUrl = body && body.imageUrl ? String(body.imageUrl).trim() || null : null;
                const product = { id: db.next.product++, name, price, stock, imageUrl, categoryId };
                db.products.push(product);
                save(db);
                return productOut(db, product);
            }
            const id = Number(rest[0]);
            if (rest.length === 1 && method === 'GET') {
                const product = db.products.find((p) => p.id === id);
                if (!product) fail(404, 'Product not found.');
                return productOut(db, product);
            }
            if (rest.length === 1 && method === 'DELETE') {
                requireAdmin(db, auth);
                const index = db.products.findIndex((p) => p.id === id);
                if (index === -1) fail(404, 'Product not found.');
                db.products.splice(index, 1);
                Object.keys(db.carts).forEach((userId) => {
                    db.carts[userId] = db.carts[userId].filter((line) => line.productId !== id);
                });
                save(db);
                return null;
            }
        }

        if (resource === 'categories') {
            if (rest.length === 0 && method === 'GET') {
                return db.categories.map((c) => ({ id: c.id, name: c.name }));
            }
            if (rest.length === 0 && method === 'POST') {
                requireAdmin(db, auth);
                const name = String((body && body.name) || '').trim();
                if (!name) fail(400, 'Category name is required.');
                const category = { id: db.next.category++, name };
                db.categories.push(category);
                save(db);
                return { id: category.id, name: category.name };
            }
            const id = Number(rest[0]);
            if (rest.length === 1 && method === 'GET') {
                const category = db.categories.find((c) => c.id === id);
                if (!category) fail(404, 'Category not found.');
                return { id: category.id, name: category.name };
            }
            if (rest.length === 1 && method === 'DELETE') {
                requireAdmin(db, auth);
                const index = db.categories.findIndex((c) => c.id === id);
                if (index === -1) fail(404, 'Category not found.');
                const removedProducts = db.products.filter((p) => p.categoryId === id).map((p) => p.id);
                db.categories.splice(index, 1);
                db.products = db.products.filter((p) => p.categoryId !== id);
                Object.keys(db.carts).forEach((userId) => {
                    db.carts[userId] = db.carts[userId].filter((line) => removedProducts.indexOf(line.productId) === -1);
                });
                save(db);
                return null;
            }
        }

        if (resource === 'cart') {
            const user = requireUser(db, auth);
            if (!db.carts[user.id]) db.carts[user.id] = [];
            const lines = db.carts[user.id];

            if (rest.length === 0 && method === 'GET') return cartOut(db, user.id);

            if (rest.length === 0 && method === 'POST') {
                const productId = Number(body && body.productId);
                const quantity = Number(body && body.quantity);
                if (!Number.isInteger(quantity) || quantity <= 0) fail(400, 'Quantity must be a positive whole number.');
                const product = db.products.find((p) => p.id === productId);
                if (!product) fail(400, 'Product not found.');
                const existing = lines.find((line) => line.productId === productId);
                const newQuantity = (existing ? existing.quantity : 0) + quantity;
                if (newQuantity > product.stock) {
                    fail(400, 'Only ' + product.stock + ' unit(s) of ' + product.name + ' available in stock.');
                }
                if (existing) existing.quantity = newQuantity;
                else lines.push({ productId, quantity });
                save(db);
                return cartOut(db, user.id);
            }

            const productId = Number(rest[0]);
            if (rest.length === 1 && method === 'DELETE') {
                const index = lines.findIndex((line) => line.productId === productId);
                if (index === -1) fail(404, 'Item not found in cart.');
                lines.splice(index, 1);
                save(db);
                return null;
            }
        }

        if (resource === 'orders') {
            const user = requireUser(db, auth);

            if (rest.length === 0 && method === 'GET') {
                requireAdmin(db, auth);
                return db.orders
                    .slice()
                    .sort((a, b) => (b.orderDate.localeCompare(a.orderDate)) || (b.id - a.id))
                    .map((o) => orderOut(db, o));
            }

            if (rest.length === 0 && method === 'POST') {
                const lines = db.carts[user.id] || [];
                if (!lines.length) fail(400, 'Your cart is empty.');
                const orderItems = [];
                let totalAmount = 0;
                for (const line of lines) {
                    const product = db.products.find((p) => p.id === line.productId);
                    if (!product || product.stock < line.quantity) {
                        fail(400, 'One or more items in your cart are no longer available in the requested quantity.');
                    }
                    product.stock -= line.quantity;
                    orderItems.push({
                        productId: product.id,
                        productName: product.name,
                        unitPrice: product.price,
                        quantity: line.quantity
                    });
                    totalAmount += product.price * line.quantity;
                }
                const order = {
                    id: db.next.order++,
                    userId: user.id,
                    orderDate: nowIso(),
                    totalAmount,
                    status: 'Pending',
                    orderItems
                };
                db.orders.push(order);
                db.carts[user.id] = [];
                save(db);
                return orderOut(db, order);
            }

            if (rest.length === 1 && rest[0] === 'my-orders' && method === 'GET') {
                return db.orders
                    .filter((o) => o.userId === user.id)
                    .sort((a, b) => (b.orderDate.localeCompare(a.orderDate)) || (b.id - a.id))
                    .map((o) => orderOut(db, o));
            }

            const id = Number(rest[0]);
            if (rest.length === 1 && method === 'GET') {
                const order = db.orders.find((o) => o.id === id);
                if (!order) fail(404, 'Order not found.');
                if (order.userId !== user.id && user.roles.indexOf('Admin') === -1) {
                    fail(403, 'You are not allowed to view this order.');
                }
                return orderOut(db, order);
            }

            if (rest.length === 2 && rest[1] === 'status' && method === 'PUT') {
                requireAdmin(db, auth);
                const order = db.orders.find((o) => o.id === id);
                if (!order) fail(404, 'Order not found.');
                const status = String(body || '');
                if (ORDER_STATUSES.indexOf(status) === -1) fail(400, 'Invalid order status.');
                order.status = status;
                save(db);
                return orderOut(db, order);
            }
        }

        if (resource === 'reviews') {
            if (rest[0] === 'product' && rest.length === 2 && method === 'GET') {
                const productId = Number(rest[1]);
                return db.reviews
                    .filter((r) => r.productId === productId)
                    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id)
                    .map((r) => reviewOut(db, r));
            }

            if (rest.length === 0 && method === 'POST') {
                const user = requireUser(db, auth);
                const productId = Number(body && body.productId);
                const rating = Number(body && body.rating);
                if (!(rating >= 1 && rating <= 5) || !Number.isInteger(rating)) fail(400, 'Rating must be between 1 and 5.');
                if (!db.products.some((p) => p.id === productId)) fail(400, 'Product not found.');
                if (db.reviews.some((r) => r.productId === productId && r.userId === user.id)) {
                    fail(400, 'You have already reviewed this product.');
                }
                const comment = body && body.comment ? String(body.comment).trim().slice(0, 1000) || null : null;
                const review = {
                    id: db.next.review++,
                    productId,
                    userId: user.id,
                    rating,
                    comment,
                    createdAt: nowIso()
                };
                db.reviews.push(review);
                save(db);
                return reviewOut(db, review);
            }

            const id = Number(rest[0]);
            if (rest.length === 1 && method === 'DELETE') {
                const user = requireUser(db, auth);
                const index = db.reviews.findIndex((r) => r.id === id);
                if (index === -1) fail(404, 'Review not found.');
                const review = db.reviews[index];
                if (review.userId !== user.id && user.roles.indexOf('Admin') === -1) fail(404, 'Review not found.');
                db.reviews.splice(index, 1);
                save(db);
                return null;
            }
        }

        fail(404, 'Not found.');
    }

    function routeAuth(db, rest, method, body) {
        if (rest[0] === 'login' && method === 'POST') {
            const email = String((body && body.email) || '').trim().toLowerCase();
            const password = String((body && body.password) || '');
            const user = db.users.find((u) => u.email.toLowerCase() === email);
            if (!user || user.password !== password) {
                fail(401, 'Invalid email or password.');
            }
            return authResponse(user);
        }

        if (rest[0] === 'register' && method === 'POST') {
            const fullName = String((body && body.fullName) || '').trim();
            const userName = String((body && body.userName) || '').trim();
            const email = String((body && body.email) || '').trim();
            const password = String((body && body.password) || '');
            const address = String((body && body.address) || '').trim() || null;

            if (!fullName || !userName || !email || !password) fail(400, 'Please fill in all required fields.');
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400, 'Please enter a valid email address.');
            if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) fail(400, 'An account with this email already exists.');
            if (db.users.some((u) => u.userName.toLowerCase() === userName.toLowerCase())) fail(400, 'This username is already taken.');
            const problem = passwordProblem(password);
            if (problem) fail(400, problem);

            const user = {
                id: 'u-' + (db.next.user++),
                fullName,
                userName,
                email,
                password,
                address,
                roles: ['User']
            };
            db.users.push(user);
            save(db);
            return authResponse(user);
        }

        fail(404, 'Not found.');
    }

    window.NovaDemo = {
        handle,
        reset: () => { localStorage.removeItem(DB_KEY); }
    };
})();
