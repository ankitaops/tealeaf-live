// TeaLeaf Unified JS: Common Header, Footer, Search, Profile (localStorage), and Cart (localStorage)

window.TEALEAF_PRODUCTS = [
    {
        id: 'green-tea',
        name: 'Green Tea',
        price: 1100,
        category: 'Green Tea',
        tag: 'FRESH PICK',
        reviewsCount: 205,
        image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=85',
        description: 'A light, fresh blend with a clean and delicate taste rich in natural antioxidants.'
    },
    {
        id: 'herbal-tea',
        name: 'Herbal Tea',
        price: 1550,
        category: 'Herbal Tea',
        tag: 'POPULAR',
        reviewsCount: 148,
        image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=85',
        description: 'A bright, soothing herbal infusion crafted from pure natural botanicals.'
    },
    {
        id: 'masala-chai',
        name: 'Masala Chai',
        price: 1400,
        category: 'Black Tea',
        tag: 'FAVOURITE',
        reviewsCount: 152,
        image: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=800&q=85',
        description: 'A warming blend inspired by traditional Indian spices and bold black tea leaves.'
    },
    {
        id: 'lemon-tea',
        name: 'Lemon Tea',
        price: 1250,
        category: 'Herbal Tea',
        tag: 'BESTSELLER',
        reviewsCount: 176,
        image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=85',
        description: 'A crisp, refreshing citrus blend to enjoy hot or iced any time of day.'
    }
];

(function () {
    const BAG_KEY = 'myBag';
    const USER_KEY = 'tealeaf_user';

    function getBag() {
        try {
            return JSON.parse(localStorage.getItem(BAG_KEY)) || [];
        } catch {
            return [];
        }
    }

    function saveBag(bag) {
        localStorage.setItem(BAG_KEY, JSON.stringify(bag));
        updateBagBadge();
    }

    function updateBagBadge() {
        const count = getBag().reduce((sum, item) => sum + (item.quantity || 1), 0);
        const badge = document.getElementById('tl-bag-badge');
        if (badge) badge.textContent = count;
    }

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

    window.addToBag = function (product, qty = 1) {
        const bag = getBag();
        const existing = bag.find((item) => item.name === product.name);
        if (existing) {
            existing.quantity = (existing.quantity || 1) + qty;
        } else {
            bag.push({
                id: product.id || product.name.toLowerCase().replace(/\s+/g, '-'),
                name: product.name,
                price: Number(product.price) || 0,
                image: product.image,
                quantity: qty
            });
        }
        saveBag(bag);
        updateBagBadge();
        showToast('Added to Bag');
    };

    window.TeaLeaf = { getBag, saveBag, updateBagBadge, showToast };

    function injectHeaderAndFooter() {
        const page = window.location.pathname.split('/').pop() || 'index.html';
        const headerHTML = `
            <header class="tl-header">
                <a class="tl-logo" href="index.html">
                    <div>🍃 Tea<span>Leaf</span></div>
                    <small>Pure by Nature</small>
                </a>
                <nav class="tl-nav">
                    <a href="index.html" class="${page === 'index.html' ? 'active' : ''}">Home</a>
                    <a href="shop.html" class="${page === 'shop.html' ? 'active' : ''}">Shop</a>
                    <a href="About_us.html" class="${page === 'About_us.html' ? 'active' : ''}">About Us</a>
                    <a href="Benefits.html" class="${page === 'Benefits.html' ? 'active' : ''}">Benefits</a>
                    <a href="contact.html" class="${page === 'contact.html' ? 'active' : ''}">Contact</a>
                </nav>
                 <div class="tl-icons">
                        <button class="tl-icon-btn" id="tl-search-toggle" title="Search">🕵️</button>
                        <button class="tl-icon-btn" id="tl-profile-toggle" title="Profile">🙋‍♀️</button>
                        <a class="tl-icon-btn" href="cart.html" title="Cart">
                            🛒 Cart (<span id="tl-bag-badge">0</span>)
                        </a>
                
                   
                </div>
            </header>
            <div class="tl-search-bar" id="tl-search-bar">
                <input type="search" id="tl-live-search" placeholder="Search tea (Green Tea, Masala Chai, Herbal Tea...)">
            </div>
        `;

        const footerHTML = `
            <footer class="tl-footer">
                <h2>🍃 TeaLeaf</h2>
                <p>Pure by Nature • Natural goodness in every cup.</p>
                <p>© 2026 TeaLeaf Herbal Tea. All rights reserved.</p>
            </footer>
        `;

        const headerMount = document.getElementById('common-header');
        if (headerMount) headerMount.innerHTML = headerHTML;

        const footerMount = document.getElementById('common-footer');
        if (footerMount) footerMount.innerHTML = footerHTML;
    }

    function setupSearch() {
        const toggle = document.getElementById('tl-search-toggle');
        const bar = document.getElementById('tl-search-bar');
        const input = document.getElementById('tl-live-search');
        if (!toggle || !bar || !input) return;

        toggle.addEventListener('click', () => {
            bar.classList.toggle('open');
            if (bar.classList.contains('open')) input.focus();
        });

        input.addEventListener('input', () => {
            const q = input.value.trim().toLowerCase();
            const cards = document.querySelectorAll('.tl-card');
            if (!cards.length) return;

            let visible = 0;
            cards.forEach((card) => {
                const name = (card.querySelector('.tl-card-title')?.textContent || '').toLowerCase();
                const match = !q || name.includes(q);
                card.style.display = match ? '' : 'none';
                if (match) visible++;
            });

            const grid = cards[0].parentElement;
            let noRes = grid.querySelector('.tl-no-results');
            if (visible === 0) {
                if (!noRes) {
                    noRes = document.createElement('p');
                    noRes.className = 'tl-no-results';
                    noRes.textContent = 'No tea found';
                    grid.appendChild(noRes);
                }
            } else if (noRes) {
                noRes.remove();
            }
        });
    }

    function setupProfileModal() {
        const toggle = document.getElementById('tl-profile-toggle');
        if (!toggle) return;

        const backdrop = document.createElement('div');
        backdrop.className = 'tl-modal-backdrop';
        backdrop.innerHTML = `
            <div class="tl-modal">
                <button class="tl-modal-close" aria-label="Close">&times;</button>
                <div id="tl-modal-body"></div>
            </div>
        `;
        document.body.appendChild(backdrop);

        backdrop.querySelector('.tl-modal-close').addEventListener('click', () => backdrop.classList.remove('open'));
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) backdrop.classList.remove('open');
        });

        function renderProfile() {
            const body = backdrop.querySelector('#tl-modal-body');
            let user = null;
            try {
                user = JSON.parse(localStorage.getItem(USER_KEY));
            } catch {
                user = null;
            }

            if (user && user.name) {
                body.innerHTML = `
                    <h2>Welcome, ${user.name}</h2>
                    <p style="margin-bottom:8px;"><strong>Name:</strong> ${user.name}</p>
                    <p style="margin-bottom:16px;"><strong>Email:</strong> ${user.email}</p>
                    <button class="tl-btn" id="tl-logout-btn" style="width:100%;">Logout</button>
                `;
                body.querySelector('#tl-logout-btn').addEventListener('click', () => {
                    localStorage.removeItem(USER_KEY);
                    renderProfile();
                    showToast('Logged out');
                });
            } else {
                body.innerHTML = `
                    <h2>Login / Signup</h2>
                    <form id="tl-auth-form">
                        <input type="text" id="tl-auth-name" placeholder="Full Name" required>
                        <input type="email" id="tl-auth-email" placeholder="Email Address" required>
                        <input type="password" id="tl-auth-pass" placeholder="Password" required>
                        <button type="submit" class="tl-btn">Continue</button>
                    </form>
                `;
                body.querySelector('#tl-auth-form').addEventListener('submit', (e) => {
                    e.preventDefault();
                    const name = body.querySelector('#tl-auth-name').value.trim();
                    const email = body.querySelector('#tl-auth-email').value.trim();
                    if (!name || !email) return;
                    localStorage.setItem(USER_KEY, JSON.stringify({ name, email }));
                    renderProfile();
                    showToast(`Welcome, ${name}`);
                });
            }
        }

        toggle.addEventListener('click', () => {
            renderProfile();
            backdrop.classList.add('open');
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        injectHeaderAndFooter();
        updateBagBadge();
        setupSearch();
        setupProfileModal();
        updateBagBadge();
    });
})();
