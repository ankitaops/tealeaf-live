// TeaLeaf Full-Stack Client: Connects to Express JSON Backend with automatic localStorage fallback

window.TEALEAF_FALLBACK_PRODUCTS = [
    {
        id: 'green-tea',
        name: 'Green Tea',
        price: 399,
        category: 'Green Tea',
        tag: 'BEST SELLER',
        rating: 4.8,
        reviewsCount: 205,
        image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=85',
        description: 'A light, fresh blend with a clean and delicate taste rich in natural antioxidants.'
    },
    {
        id: 'herbal-tea',
        name: 'Herbal Tea',
        price: 549,
        category: 'Herbal Tea',
        tag: 'POPULAR',
        rating: 4.7,
        reviewsCount: 148,
        image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=85',
        description: 'A bright, soothing herbal infusion crafted from pure natural botanicals.'
    },
    {
        id: 'masala-chai',
        name: 'Masala Chai',
        price: 449,
        category: 'Black Tea',
        tag: 'FAVOURITE',
        rating: 4.9,
        reviewsCount: 152,
        image: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=800&q=85',
        description: 'A warming blend inspired by traditional Indian spices and bold black tea leaves.'
    },
    {
        id: 'chamomile-tea',
        name: 'Chamomile Tea',
        price: 599,
        category: 'Chamomile',
        tag: 'CALMING',
        rating: 4.6,
        reviewsCount: 176,
        image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=85',
        description: 'Gentle floral chamomile blossoms to help you unwind and sleep peacefully.'
    }
];

(function () {
    const BAG_KEY = 'myBag';
    const USER_KEY = 'tealeaf_user';
    const ORDERS_KEY = 'tealeaf_orders';
    const PRODUCTS_KEY = 'tealeaf_products';

    function showToast(msg) {
        let toast = document.getElementById('tl-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'tl-toast';
            toast.className = 'tl-toast';
            document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => toast.classList.remove('show'), 2200);
    }

    async function apiFetch(url, options) {
        if (window.location.protocol === 'file:') throw new Error('Offline file mode');
        const res = await fetch(url, options);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
    }

    // --- Products (Supabase) ---
    async function getProducts(params = {}) {
        if (!window.supabaseClient) {
            throw new Error('Supabase client is not initialized.');
        }
        const { data, error } = await window.supabaseClient
            .from('products')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            throw new Error(error.message || 'Failed to load products from Supabase');
        }

        let list = (data || []).map((p) => ({
            ...p,
            image: p.image_url || 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=85',
            rating: p.rating || 4.7,
            reviewsCount: p.reviewsCount || 100
        }));

        if (params.category && params.category !== 'All') {
            list = list.filter((p) => (p.category || '').toLowerCase() === params.category.toLowerCase());
        }
        if (params.minRating) {
            list = list.filter((p) => (p.rating || 0) >= Number(params.minRating));
        }
        if (params.sort === 'low') list.sort((a, b) => Number(a.price) - Number(b.price));
        if (params.sort === 'high') list.sort((a, b) => Number(b.price) - Number(a.price));
        if (params.sort === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        return list;
    }

    // --- Cart ---
    function getLocalBag() {
        try { return JSON.parse(localStorage.getItem(BAG_KEY)) || []; } catch { return []; }
    }

    async function getCart() {
        try {
            const data = await apiFetch('/api/cart');
            localStorage.setItem(BAG_KEY, JSON.stringify(data));
            return data;
        } catch {
            return getLocalBag();
        }
    }

    async function updateCartBadge() {
        const bag = getLocalBag();
        const count = bag.reduce((sum, item) => sum + (item.quantity || 1), 0);
        const badge = document.getElementById('tl-bag-badge');
        if (badge) badge.textContent = count;
    }

    window.addToBag = async function (product, qty = 1) {
         {
            const bag = getLocalBag();
            const existing = bag.find((i) => i.name === product.name);
            if (existing) existing.quantity += qty;
            else bag.push({ id: product.id, name: product.name, price: Number(product.price), image: product.image, quantity: qty });
            localStorage.setItem(BAG_KEY, JSON.stringify(bag));
        }
        updateCartBadge();
        showToast('Added to Cart');
    };

    window.TeaLeaf = { apiFetch, getProducts, getCart, getLocalBag, updateCartBadge, showToast, BAG_KEY, USER_KEY, ORDERS_KEY, PRODUCTS_KEY };

    // --- Header & Footer ---
    function injectHeaderFooter() {
        const page = window.location.pathname.split('/').pop() || 'index.html';
        const headerMount = document.getElementById('common-header');
        if (headerMount) {
            headerMount.innerHTML = `
                <header class="tl-header">
                    <a class="tl-logo" href="index.html">
                        <div>🍃 Tea<span>Leaf</span></div>
                        <small>Pure by Nature</small>
                    </a>
                    <div class="tl-mobile-left">
                        <a href="index.html" class="tl-mobile-home ${page === 'index.html' ? 'active' : ''}">Home</a>
                        <button class="tl-hamburger" id="tl-hamburger" type="button" aria-label="Open menu">☰</button>
                    </div>
                    <nav class="tl-nav">
                        <a href="index.html" class="${page === 'index.html' ? 'active' : ''}">Home</a>
                        <a href="shop.html" class="${page === 'shop.html' ? 'active' : ''}">Shop</a>
                        <a href="orders.html" class="${page === 'orders.html' ? 'active' : ''}">My Orders</a>
                        <a href="About_us.html" class="${page === 'About_us.html' ? 'active' : ''}">About Us</a>
                        <a href="contact.html" class="${page === 'contact.html' ? 'active' : ''}">Contact</a>
                        <a href="Benefits.html" class="${page==='Benefits.html'?'active':''}">Benefits</a>
                    </nav>
                    <div class="tl-icons">
                        <button class="tl-icon-btn" id="tl-search-toggle" title="Search">🕵️</button>
                        <button class="tl-icon-btn" id="tl-profile-toggle" title="Profile">🙋‍♀️</button>
                        <a class="tl-icon-btn" href="cart.html" title="Cart">
                            🛒 <span class="tl-cart-label">Cart </span>(<span id="tl-bag-badge">0</span>)
                        </a>
                    </div>
                </header>
                <div class="tl-drawer-backdrop" id="tl-drawer-backdrop"></div>
                <aside class="tl-drawer" id="tl-drawer" aria-label="Mobile Navigation">
                    <div class="tl-drawer-head">
                        <span>🍃 TeaLeaf</span>
                        <button class="tl-drawer-close" id="tl-drawer-close" type="button" aria-label="Close menu">&times;</button>
                    </div>
                    <nav class="tl-drawer-links">
                        <a href="shop.html" class="${page === 'shop.html' ? 'active' : ''}">Shop</a>
                        <a href="orders.html" class="${page === 'orders.html' ? 'active' : ''}">My Orders</a>
                        <a href="About_us.html" class="${page === 'About_us.html' ? 'active' : ''}">About Us</a>
                        <a href="contact.html" class="${page === 'contact.html' ? 'active' : ''}">Contact</a>
                       <a href="Benefits.html" class="${page==='Benefits.html'?'active':''}">Benefits</a>
                    </nav>
                </aside>
                <div class="tl-search-bar" id="tl-search-bar">
                    <input type="search" id="tl-live-search" placeholder="Search tea by name (e.g. Green Tea, Masala Chai)...">
                    <div class="tl-search-results" id="tl-search-results"></div>
                </div>
            `;
        }
        updateCartBadge()
        ;

        const footerMount = document.getElementById('common-footer');
        if (footerMount) {
            footerMount.innerHTML = `
                <footer class="tl-footer">
                    <h2>🍃 TeaLeaf</h2>
                    <p>Pure by Nature • Natural goodness in every cup.</p>
                    <p>© 2026 TeaLeaf Herbal Tea. All rights reserved.</p>
                </footer>
            `;
        }
    }

    function setupSearch() {
        const toggle = document.getElementById('tl-search-toggle');
        const bar = document.getElementById('tl-search-bar');
        const input = document.getElementById('tl-live-search');
        const resultsBox = document.getElementById('tl-search-results');
        if (!toggle || !bar || !input) return;

        toggle.addEventListener('click', () => {
            bar.classList.toggle('open');
            if (bar.classList.contains('open')) input.focus();
        });

        input.addEventListener('input', async () => {
            const q = input.value.trim();
            if (!q) {
                resultsBox.classList.remove('open');
                resultsBox.innerHTML = '';
                return;
            }
            let items = [];
            try {
                items = await apiFetch(`/api/search?q=${encodeURIComponent(q)}`);
            } catch {
                const all = await getProducts();
                items = all.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
            }
            resultsBox.classList.add('open');
            if (!items.length) {
                resultsBox.innerHTML = '<div style="padding:12px;text-align:center;color:#2d6a4f;font-weight:600;">No tea found</div>';
            } else {
                resultsBox.innerHTML = items.map((p) => `
                    <a class="tl-search-item" href="product.html?id=${p.id}">
                        <img src="${p.image}" alt="${p.name}">
                        <div>
                            <strong>${p.name}</strong>
                            <div style="font-size:13px;color:#2d6a4f;">₹${p.price}</div>
                        </div>
                    </a>
                `).join('');
            }
        });
    }

    function setupProfileModal() {
        const toggle = document.getElementById('tl-profile-toggle');
        if (!toggle) return;

        const backdrop = document.createElement('div');
        backdrop.className = 'tl-modal-backdrop';
        backdrop.innerHTML = `<div class="tl-modal"><button class="tl-modal-close">&times;</button><div id="tl-modal-body"></div></div>`;
        document.body.appendChild(backdrop);

        backdrop.querySelector('.tl-modal-close').addEventListener('click', () => backdrop.classList.remove('open'));
        backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.classList.remove('open'); });

        function renderProfile() {
            const body = backdrop.querySelector('#tl-modal-body');
            let user = null;
            try { user = JSON.parse(localStorage.getItem(USER_KEY)); } catch { user = null; }

            if (user && user.email) {
                body.innerHTML = `
                    <h2 style="color:#2d6a4f;margin-bottom:12px;">My Profile</h2>
                    <p style="margin-bottom:6px;"><strong>Name:</strong> ${user.name}</p>
                    <p style="margin-bottom:12px;"><strong>Email:</strong> ${user.email}</p>
                    <form id="tl-addr-form" style="display:flex;flex-direction:column;gap:10px;margin-bottom:12px;">
                        <input class="tl-input" id="tl-prof-addr" placeholder="Delivery Address" value="${user.address || ''}">
                        <button type="submit" class="tl-btn">Save Address</button>
                    </form>
                    <div style="display:flex;gap:10px;">
                        <a href="orders.html" class="tl-btn tl-btn-outline" style="flex:1;text-align:center;">My Orders</a>
                        <button id="tl-logout-btn" class="tl-btn tl-btn-danger" style="flex:1;">Logout</button>
                    </div>
                `;
                body.querySelector('#tl-addr-form').addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const address = body.querySelector('#tl-prof-addr').value.trim();
                    user.address = address;
                    localStorage.setItem(USER_KEY, JSON.stringify(user));
                    try {
                        await apiFetch('/api/profile', {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(user)
                        });
                    } catch {}
                    showToast('Address updated');
                });
                body.querySelector('#tl-logout-btn').addEventListener('click', () => {
                    localStorage.removeItem(USER_KEY);
                    renderProfile();
                    showToast('Logged out');
                });
            } else {
                body.innerHTML = `
                    <h2 style="color:#2d6a4f;margin-bottom:12px;">Login / Sign Up</h2>
                    <form id="tl-auth-form" style="display:flex;flex-direction:column;gap:10px;">
                        <input class="tl-input" id="tl-auth-name" placeholder="Full Name" required>
                        <input class="tl-input" id="tl-auth-email" type="email" placeholder="Email Address" required>
                        <input class="tl-input" id="tl-auth-pass" type="password" placeholder="Password" required>
                        <button type="submit" class="tl-btn">Continue</button>
                    </form>
                `;
                body.querySelector('#tl-auth-form').addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const name = body.querySelector('#tl-auth-name').value.trim();
                    const email = body.querySelector('#tl-auth-email').value.trim();
                    const password = body.querySelector('#tl-auth-pass').value;
                    let saved = { name, email, address: '' };
                    try {
                        saved = await apiFetch('/api/login', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ name, email, password })
                        });
                    } catch {}
                    localStorage.setItem(USER_KEY, JSON.stringify(saved));
                    renderProfile();
                    showToast(`Welcome, ${saved.name}`);
                });
            }
        }

        toggle.addEventListener('click', () => {
            renderProfile();
            backdrop.classList.add('open');
        });
    }

    function setupMobileEnhancements() {
        // Mobile side drawer
        const hamburger = document.getElementById('tl-hamburger');
        const drawer = document.getElementById('tl-drawer');
        const backdrop = document.getElementById('tl-drawer-backdrop');
        const closeBtn = document.getElementById('tl-drawer-close');
        if (hamburger && drawer && backdrop) {
            const closeDrawer = () => {
                drawer.classList.remove('open');
                backdrop.classList.remove('open');
            };
            hamburger.addEventListener('click', () => {
                drawer.classList.add('open');
                backdrop.classList.add('open');
            });
            backdrop.addEventListener('click', closeDrawer);
            if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
        }

        // Mobile sticky top tabs (show one section at a time)
        const tabs = document.querySelectorAll('.tl-mobile-tab');
        const panels = document.querySelectorAll('.tl-mobile-tab-panel');
        if (tabs.length && panels.length) {
            tabs.forEach((tab) => {
                tab.addEventListener('click', () => {
                    const target = tab.getAttribute('data-tab');
                    tabs.forEach((t) => t.classList.remove('active'));
                    panels.forEach((p) => p.classList.remove('active'));
                    tab.classList.add('active');
                    const panel = document.querySelector(`.tl-mobile-tab-panel[data-tab-panel="${target}"]`);
                    if (panel) panel.classList.add('active');
                });
            });
        }

        // Accordions (collapsed by default on mobile)
        document.querySelectorAll('.tl-accordion-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const content = btn.nextElementSibling;
                if (!content) return;
                const isOpen = content.classList.toggle('open');
                const icon = btn.querySelector('span');
                if (icon) icon.textContent = isOpen ? '−' : '+';
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        injectHeaderFooter();
        setupSearch();
        setupProfileModal();
        updateCartBadge();
        setupMobileEnhancements();
    });
})();
