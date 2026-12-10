
/* ==========================================
   TRES ENCANTOS - COMPLETE SHOPPING SYSTEM
   Cart + Checkout + Order History
   ========================================== */

const CART_KEY = "tresEncantosCart";
const ORDERS_KEY = "tresEncantosOrders";

// ---------- STORAGE FUNCTIONS ----------

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function getOrders() {
    try {
        return JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
    } catch {
        return [];
    }
}

function saveOrders(orders) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

function formatPrice(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// ---------- CART IMAGE SUPPORT ----------

function createCartFallback(title) {
    const safeTitle = String(title).replace(/[<>&"]/g, "");
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="300" height="420">
            <rect width="300" height="420" fill="#42472E"/>
            <rect x="12" y="12" width="276" height="396"
                  fill="none" stroke="#A5A889" stroke-width="8"/>
            <text x="150" y="190" text-anchor="middle"
                  fill="#F0E6D8" font-family="Georgia"
                  font-size="22">${safeTitle}</text>
            <text x="150" y="235" text-anchor="middle"
                  fill="#E5D6C2" font-family="Georgia"
                  font-size="15">TRES ENCANTOS</text>
        </svg>
    `;

    return "data:image/svg+xml;charset=UTF-8," +
        encodeURIComponent(svg);
}

function getProductImage(card, name) {
    if (!card) return createCartFallback(name);

    // First use the successfully loaded cover URL stored by books.html.
    if (card.dataset.cartImage) {
        return card.dataset.cartImage;
    }

    const image = card.querySelector("img");

    // Use the actual image URL even if it is still loading.
    if (image && image.getAttribute("src")) {
        return image.currentSrc || image.src;
    }

    // If no online cover is available, save a designed cover instead.
    return createCartFallback(name);
}

// ---------- ADD PRODUCTS TO CART ----------

function setupProductCards() {
    document.querySelectorAll(".product-card").forEach(card => {
        const title = card.querySelector("h3");
        const priceMatch = card.innerText.match(/₹\s*[\d,]+/);

        if (!title || !priceMatch) return;

        const name = title.textContent.trim();
        const price = Number(priceMatch[0].replace(/[₹,\s]/g, ""));

        if (!name || !price || !Number.isFinite(price)) return;

        let button = card.querySelector(".add-cart-btn");

        if (!button) {
            button = document.createElement("button");
            button.className = "add-cart-btn";
            button.type = "button";
            button.textContent = "Add to Cart";
            card.appendChild(button);
        }

        button.addEventListener("click", () => {
            const cart = getCart();
            const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
            const productImage = getProductImage(card, name);

            const existing = cart.find(item => item.id === id);

            if (existing) {
                existing.quantity += 1;

                // Repair an old cart entry that had no image.
                if (
                    !existing.image ||
                    existing.image === "about:blank" ||
                    existing.image === window.location.href
                ) {
                    existing.image = productImage;
                }
            } else {
                cart.push({
                    id: id,
                    name: name,
                    price: price,
                    quantity: 1,
                    image: productImage
                });
            }

            saveCart(cart);

            button.textContent = "Added ✓";

            setTimeout(() => {
                button.textContent = "Add to Cart";
            }, 1200);
        });
    });
}

// ---------- DISPLAY SHOPPING CART ----------

function displayCart() {
    const container = document.getElementById("cartContent");
    if (!container) return;

    const cart = getCart();

    if (cart.length === 0) {
        container.innerHTML = `
            <p>Your shopping cart is currently empty.</p>
            <a href="index.html">Explore Our Collection</a>
        `;
        return;
    }

    let total = 0;

    const itemsHTML = cart.map(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;

        const itemImage = item.image || createCartFallback(item.name);

        return `
            <div class="cart-item">
                <img
                    src="${escapeHTML(itemImage)}"
                    alt="${escapeHTML(item.name)}"
                    style="width:110px;height:130px;object-fit:contain;background:#F0E6D8;border-radius:8px;"
                >

                <h3>${escapeHTML(item.name)}</h3>
                <p>Price: ${formatPrice(item.price)}</p>
                <p>Quantity: ${item.quantity}</p>
                <p>Subtotal: ${formatPrice(subtotal)}</p>

                <button type="button"
                    data-action="decrease"
                    data-id="${escapeHTML(item.id)}">−</button>

                <button type="button"
                    data-action="increase"
                    data-id="${escapeHTML(item.id)}">+</button>

                <button type="button"
                    data-action="remove"
                    data-id="${escapeHTML(item.id)}">Remove</button>
            </div>
        `;
    }).join("");

    container.innerHTML = `
        ${itemsHTML}
        <h2>Total: ${formatPrice(total)}</h2>
        <a href="checkout.html">Proceed to Checkout</a>
    `;
}

function updateCartItem(id, action) {
    let cart = getCart();
    const item = cart.find(product => product.id === id);

    if (!item) return;

    if (action === "increase") {
        item.quantity += 1;
    } else if (action === "decrease") {
        item.quantity -= 1;
    } else if (action === "remove") {
        cart = cart.filter(product => product.id !== id);
    }

    cart = cart.filter(product => product.quantity > 0);

    saveCart(cart);
    displayCart();
}

// ---------- CHECKOUT PAGE ----------

function setupCheckout() {
    const form = document.getElementById("checkoutForm");
    if (!form) return;

    const cart = getCart();
    const message = document.getElementById("checkoutMessage");

    if (cart.length === 0) {
        form.style.display = "none";

        if (message) {
            message.textContent =
                "Your cart is empty. Please add products before checkout.";
            message.innerHTML +=
                ' <a href="index.html">Explore our collection</a>';
        }

        return;
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const summary = document.createElement("div");
    summary.className = "checkout-summary";

    summary.innerHTML = `
        <h2>Order Summary</h2>

        ${cart.map(item => `
            <p>
                ${escapeHTML(item.name)} × ${item.quantity}
                — ${formatPrice(item.price * item.quantity)}
            </p>
        `).join("")}

        <h3>Total: ${formatPrice(total)}</h3>
    `;

    form.parentNode.insertBefore(summary, form);

    form.addEventListener("submit", event => {
        event.preventDefault();

        const currentCart = getCart();

        if (currentCart.length === 0) {
            if (message) message.textContent = "Your cart is empty.";
            return;
        }

        const orderTotal = currentCart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        const order = {
            id: "TE" + Date.now(),
            date: new Date().toLocaleString("en-IN"),

            customer: {
                name: document.getElementById("fullName").value.trim(),
                email: document.getElementById("email").value.trim(),
                phone: document.getElementById("phone").value.trim(),
                address: document.getElementById("address").value.trim(),
                city: document.getElementById("city").value.trim(),
                pincode: document.getElementById("pincode").value.trim()
            },

            payment: document.getElementById("payment").value,
            items: currentCart,
            total: orderTotal,
            status: "Order Placed"
        };

        const orders = getOrders();
        orders.push(order);

        saveOrders(orders);
        saveCart([]);

        window.location.href = "my-orders.html";
    });
}

// ---------- MY ORDERS PAGE ----------

function displayOrders() {
    const container = document.getElementById("ordersContent");
    if (!container) return;

    const orders = getOrders();

    if (orders.length === 0) {
        container.innerHTML = `
            <p>You haven't placed any orders yet.</p>
            <a href="index.html">Explore Our Collection</a>
        `;
        return;
    }

    container.innerHTML = `
        ${orders.slice().reverse().map(order => `
            <div class="order-card">
                <h3>Order ${escapeHTML(order.id)}</h3>
                <p>Date: ${escapeHTML(order.date)}</p>
                <p>Status: ${escapeHTML(order.status)}</p>
                <p>Payment: ${escapeHTML(order.payment)}</p>

                <h4>Items</h4>

                ${order.items.map(item => `
                    <p>
                        ${escapeHTML(item.name)} × ${item.quantity}
                        — ${formatPrice(item.price * item.quantity)}
                    </p>
                `).join("")}

                <h3>Total: ${formatPrice(order.total)}</h3>
                <p>Delivery Name: ${escapeHTML(order.customer.name)}</p>
                <hr>
            </div>
        `).join("")}
    `;
}

// ---------- PAGE INITIALISATION ----------

document.addEventListener("DOMContentLoaded", () => {
    setupProductCards();
    displayCart();
    setupCheckout();
    displayOrders();

    const cartContainer = document.getElementById("cartContent");

    if (cartContainer) {
        cartContainer.addEventListener("click", event => {
            const button = event.target.closest("button[data-action]");
            if (!button) return;

            updateCartItem(button.dataset.id, button.dataset.action);
        });
    }
});
