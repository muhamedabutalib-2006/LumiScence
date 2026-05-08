/* ============================================================
   LumiScence — main.js
   Shared across ALL pages: navbar, cart state, product render,
   live search & filter (index.html only)
   ============================================================ */

// ── 1. NAVBAR ──────────────────────────────────────────────

const header            = document.querySelector('.header');
const mobileMenuToggle  = document.querySelector('.mobile-menu-toggle');
const navLinksEl        = document.querySelector('.nav-links');

// Scroll shadow
window.addEventListener('scroll', () => {
    if (!header) return;
    header.style.boxShadow = window.scrollY > 10
        ? '0 4px 20px rgba(0,0,0,0.08)'
        : 'none';
});

// Mobile menu toggle
let menuOpen = false;
if (mobileMenuToggle && navLinksEl) {
    mobileMenuToggle.addEventListener('click', () => {
        menuOpen = !menuOpen;
        if (menuOpen) {
            navLinksEl.style.cssText = `
                display: flex;
                flex-direction: column;
                position: absolute;
                top: 100%;
                left: 0;
                width: 100%;
                background: rgba(255,255,255,0.98);
                backdrop-filter: blur(20px);
                padding: 1rem 2rem 1.5rem;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                gap: 0.25rem;
                z-index: 999;
            `;
        } else {
            navLinksEl.style.cssText = '';
        }
    });

    // Close menu on link click
    navLinksEl.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            menuOpen = false;
            navLinksEl.style.cssText = '';
        });
    });
}

// ── 2. CART STATE (localStorage) ───────────────────────────

let cart = JSON.parse(localStorage.getItem('lumiscence_cart')) || [];

function saveCart() {
    localStorage.setItem('lumiscence_cart', JSON.stringify(cart));
}

function updateCartCount() {
    const badges = document.querySelectorAll('.cart-count');
    const total  = cart.reduce((sum, item) => sum + item.quantity, 0);
    badges.forEach(badge => {
        badge.textContent = total;
        badge.style.transform = 'scale(1.4)';
        setTimeout(() => { badge.style.transform = 'scale(1)'; }, 220);
    });
}

function addToCart(productId) {
    if (typeof products === 'undefined') return;
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartCount();
    showAddedFeedback(productId);
}

function showAddedFeedback(productId) {
    // Works for both onclick= and data-product-id= buttons
    const btn = document.querySelector(
        `button[onclick="addToCart(${productId})"], button[data-product-id="${productId}"]`
    );
    if (!btn) return;
    const orig = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check"></i> Added!';
    btn.style.background = '#38a169';
    btn.disabled = true;
    setTimeout(() => {
        btn.innerHTML = orig;
        btn.style.background = '';
        btn.disabled = false;
    }, 1600);
}

// Init count on every page load
document.addEventListener('DOMContentLoaded', updateCartCount);


// ── 3. PRODUCT GRID — index.html only ──────────────────────

const productsGrid = document.getElementById('products-grid');
const searchInput  = document.getElementById('searchInput');
const filterBtns   = document.querySelectorAll('.filter-btn');
const noResults    = document.getElementById('no-results');


function buildCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card fade-in';
    card.innerHTML = `
        <div class="product-image-container">
            <img
                src="${product.image}"
                alt="${product.name}"
                class="product-image"
                loading="lazy"
                onerror="this.src='https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=600&q=80'"
            >
            <div class="product-badges">
                <span class="badge new">${product.category}</span>
            </div>
            <div class="product-actions">
                <button class="action-btn wishlist-btn" title="Save to Wishlist" aria-label="Save to Wishlist">
                    <i class="far fa-heart"></i>
                </button>
            </div>
        </div>
        <div class="product-info">
            <h3 class="product-title">${product.name}</h3>
            <p class="product-description">${product.description}</p>
            <div class="product-price">
                <span class="current-price">$${product.price.toFixed(2)}</span>
            </div>
            <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                <i class="fas fa-shopping-bag"></i>
                <span>Add to Cart</span>
            </button>
        </div>
    `;

    // Wishlist heart toggle
    card.querySelector('.wishlist-btn').addEventListener('click', function () {
        const icon = this.querySelector('i');
        icon.classList.toggle('far');
        icon.classList.toggle('fas');
        this.style.color = icon.classList.contains('fas') ? '#e53e3e' : '';
    });

    return card;
}

function renderProducts(list) {
    if (!productsGrid) return;
    productsGrid.innerHTML = '';

    if (list.length === 0) {
        if (noResults) noResults.style.display = 'block';
        return;
    }
    if (noResults) noResults.style.display = 'none';

    // Stagger animation
    list.forEach((product, idx) => {
        const card = buildCard(product);
        card.style.animationDelay = `${idx * 0.04}s`;
        productsGrid.appendChild(card);
    });
}

let currentCategories = new Set(['All']);
let currentSearchQuery = '';

function filterProducts() {
    if (!productsGrid) return;
    let result = typeof products !== 'undefined' ? products : [];

    if (!currentCategories.has('All')) {
        result = result.filter(p => currentCategories.has(p.category));
    }

    const q = currentSearchQuery.trim().toLowerCase();
    if (q) {
        result = result.filter(p =>
            p.name.toLowerCase().includes(q)        ||
            p.description.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
        );
    }

    renderProducts(result);
}

// Exposed globally so footer/collection links can call it
// categoryArg can be a single string 'All', 'Cardigans', or an array ['Cardigans', 'Sweaters']
window.filterCategory = function (categoryArg, forceSet = false) {
    if (forceSet) {
        currentCategories.clear();
        if (Array.isArray(categoryArg)) {
            categoryArg.forEach(c => currentCategories.add(c));
        } else {
            currentCategories.add(categoryArg);
        }
    } else {
        if (categoryArg === 'All') {
            currentCategories.clear();
            currentCategories.add('All');
        } else {
            currentCategories.delete('All');
            if (currentCategories.has(categoryArg)) {
                currentCategories.delete(categoryArg);
                if (currentCategories.size === 0) currentCategories.add('All');
            } else {
                currentCategories.add(categoryArg);
            }
        }
    }

    filterBtns.forEach(btn => {
        btn.classList.toggle('active', currentCategories.has(btn.dataset.category));
    });

    filterProducts();

    const section = document.getElementById('featured');
    if (section) section.scrollIntoView({ behavior: 'smooth' });
};

// Search input
if (searchInput) {
    searchInput.addEventListener('input', e => {
        currentSearchQuery = e.target.value;
        filterProducts();
    });
}

// Filter buttons
if (filterBtns) {
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            window.filterCategory(btn.dataset.category);
        });
    });
}

// Initial render
if (productsGrid && typeof products !== 'undefined') {
    renderProducts(products);
}
