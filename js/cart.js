/* ============================================================
   LumiScence — cart.js
   Runs only on pages/cart.html
   Depends on: products.js, main.js (cart state + helpers)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    const cartItemsContainer = document.getElementById('cart-items-container');
    const subtotalEl = document.getElementById('cart-subtotal');
    const taxEl      = document.getElementById('cart-tax');
    const shippingEl = document.getElementById('cart-shipping');
    const totalEl   = document.getElementById('cart-total');

    // ── Render cart items ───────────────────────────────────
    function renderCartPage() {
        if (!cartItemsContainer) return;
        cartItemsContainer.innerHTML = '';

        if (!cart || cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div style="text-align:center; padding:4rem 2rem;">
                    <i class="fas fa-shopping-cart" style="font-size:3.5rem; color:#cbd5e0; margin-bottom:1.25rem; display:block;"></i>
                    <h3 style="font-size:1.4rem; font-weight:700; color:#2d3748; margin-bottom:.5rem;">Your cart is empty</h3>
                    <p style="color:#718096; margin-bottom:2rem;">Looks like you haven't added any crochet pieces yet.</p>
                    <a href="../index.html#featured"
                       style="display:inline-flex;align-items:center;gap:.5rem;padding:.9rem 2rem;
                              background:linear-gradient(135deg,#667eea,#764ba2);color:white;
                              border-radius:50px;font-weight:700;text-decoration:none;
                              transition:all .3s ease;"
                       onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 10px 30px rgba(102,126,234,.4)'"
                       onmouseout="this.style.transform='';this.style.boxShadow=''">
                        <i class="fas fa-arrow-left"></i> Start Shopping
                    </a>
                </div>
            `;
            updateSummary(0);
            return;
        }

        let subtotal = 0;

        cart.forEach((item, idx) => {
            const lineTotal = item.price * item.quantity;
            subtotal += lineTotal;

            cartItemsContainer.insertAdjacentHTML('beforeend', `
                <div class="cart-item fade-in" style="animation-delay:${idx * 0.07}s">
                    <div class="item-info">
                        <img
                            src="../${item.image}"
                            alt="${item.name}"
                            class="item-img"
                            onerror="this.src='https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=200&q=80'"
                        >
                        <div class="item-details">
                            <h4>${item.name}</h4>
                            <p>${item.category}</p>
                        </div>
                    </div>
                    <div class="item-price">$${item.price.toFixed(2)}</div>
                    <div class="item-quantity">
                        <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)" aria-label="Decrease quantity">
                            <i class="fas fa-minus"></i>
                        </button>
                        <input type="number" class="qty-input" value="${item.quantity}" min="1" readonly>
                        <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)" aria-label="Increase quantity">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <button class="item-remove" onclick="removeFromCart(${item.id})" title="Remove item" aria-label="Remove ${item.name}">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            `);
        });

        updateSummary(subtotal);
    }

    // ── Order summary calculation ───────────────────────────
    function updateSummary(subtotal) {
        if (!subtotalEl) return;
        const shipping = subtotal > 0 ? 10.00 : 0.00;
        const tax      = subtotal * 0.07;
        const total    = subtotal + shipping + tax;

        subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
        shippingEl.textContent = shipping > 0 ? `$${shipping.toFixed(2)}` : 'Free';
        taxEl.textContent      = `$${tax.toFixed(2)}`;
        totalEl.textContent    = `$${total.toFixed(2)}`;
    }

    // ── Global helpers (called from inline onclick) ─────────
    window.changeQuantity = function (id, delta) {
        const item = cart.find(i => i.id === id);
        if (!item) return;
        item.quantity += delta;
        if (item.quantity <= 0) {
            window.removeFromCart(id);
            return;
        }
        saveCart();
        updateCartCount();
        renderCartPage();
    };

    window.removeFromCart = function (id) {
        cart = cart.filter(i => i.id !== id);
        saveCart();
        updateCartCount();
        renderCartPage();
    };

    // ── Initial render ──────────────────────────────────────
    renderCartPage();
});
