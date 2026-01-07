// Mock Data
const products = [
    { id: 1, name: "Café Espresso", price: 2.50, category: "Boissons", icon: "☕" },
    { id: 2, name: "Thé Vert", price: 2.00, category: "Boissons", icon: "🍵" },
    { id: 3, name: "Jus d'Orange", price: 3.50, category: "Boissons", icon: "🍊" },
    { id: 4, name: "Croissant", price: 1.50, category: "Snacks", icon: "🥐" },
    { id: 5, name: "Pain au Chocolat", price: 1.60, category: "Snacks", icon: "🍫" },
    { id: 6, name: "Sandwich Mixte", price: 5.50, category: "Snacks", icon: "🥪" },
    { id: 7, name: "Écouteurs BT", price: 29.99, category: "Électronique", icon: "🎧" },
    { id: 8, name: "Souris Sans Fil", price: 19.99, category: "Électronique", icon: "🖱️" },
    { id: 9, name: "Clé USB 64GB", price: 12.50, category: "Électronique", icon: "💾" },
    { id: 10, name: "Eau Minérale", price: 1.00, category: "Boissons", icon: "💧" },
    { id: 11, name: "Muffin Myrtille", price: 2.20, category: "Snacks", icon: "🧁" },
    { id: 12, name: "Powerbank", price: 25.00, category: "Électronique", icon: "🔋" },
];

// State
let cart = [];
let currentCategory = "Tous";

// DOM Elements
const productsGrid = document.getElementById('products-grid');
const cartItemsContainer = document.getElementById('cart-items');
const subtotalEl = document.getElementById('subtotal');
const taxEl = document.getElementById('tax');
const totalAmountEl = document.getElementById('total-amount');
const checkoutBtn = document.getElementById('checkout-btn');
const clearCartBtn = document.getElementById('clear-cart');
const searchInput = document.getElementById('product-search');
const categoryBtns = document.querySelectorAll('.cat-btn');
const currentDateEl = document.getElementById('current-date');
const invoiceModal = document.getElementById('invoice-modal');
const printableInvoice = document.getElementById('printable-invoice');
const closeModalBtn = document.getElementById('close-modal');
const printBtn = document.getElementById('print-btn');

// Initialization
function init() {
    renderProducts();
    updateCartUI();
    setCurrentDate();
    setupEventListeners();
}

function setCurrentDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateEl.textContent = now.toLocaleDateString('fr-FR', options);
}

// Render Products
function renderProducts(filter = "") {
    productsGrid.innerHTML = "";
    const filtered = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(filter.toLowerCase());
        const matchesCategory = currentCategory === "Tous" || p.category === currentCategory;
        return matchesSearch && matchesCategory;
    });

    filtered.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-img">${product.icon}</div>
            <div class="product-info">
                <h4>${product.name}</h4>
                <p class="price">${product.price.toFixed(2)} €</p>
            </div>
        `;
        card.onclick = () => addToCart(product);
        productsGrid.appendChild(card);
    });
}

// Cart Operations
function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    updateCartUI();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
}

function updateQuantity(productId, delta) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCartUI();
        }
    }
}

function updateCartUI() {
    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-cart-msg">Votre panier est vide</div>';
        checkoutBtn.disabled = true;
    } else {
        checkoutBtn.disabled = false;
        cart.forEach(item => {
            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
                <div class="item-info">
                    <h5>${item.name}</h5>
                    <p class="item-price">${item.price.toFixed(2)} € x ${item.quantity}</p>
                </div>
                <div class="item-controls">
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
            `;
            cartItemsContainer.appendChild(itemEl);
        });
    }

    calculateTotals();
}

function calculateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.20;
    const total = subtotal + tax;

    subtotalEl.textContent = `${subtotal.toFixed(2)} €`;
    taxEl.textContent = `${tax.toFixed(2)} €`;
    totalAmountEl.textContent = `${total.toFixed(2)} €`;
}

// Invoice Generation
function generateInvoice() {
    const now = new Date();
    const invoiceId = Math.floor(100000 + Math.random() * 900000);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.20;
    const total = subtotal + tax;

    let itemsHtml = cart.map(item => `
        <tr>
            <td>${item.name} x${item.quantity}</td>
            <td style="text-align: right;">${(item.price * item.quantity).toFixed(2)} €</td>
        </tr>
    `).join('');

    printableInvoice.innerHTML = `
        <div class="invoice-header">
            <h1>POS SIMULATOR</h1>
            <p>123 Rue du Commerce, 75000 Paris</p>
            <p>Tel: 01 23 45 67 89</p>
        </div>
        <div class="invoice-details">
            <p><strong>Facture N°:</strong> ${invoiceId}</p>
            <p><strong>Date:</strong> ${now.toLocaleString('fr-FR')}</p>
            <p><strong>Vendeur:</strong> Antigravity AI</p>
        </div>
        <table class="invoice-table">
            <thead>
                <tr>
                    <th>Description</th>
                    <th style="text-align: right;">Prix</th>
                </tr>
            </thead>
            <tbody>
                ${itemsHtml}
            </tbody>
        </table>
        <div class="invoice-total">
            <p>Sous-total: ${subtotal.toFixed(2)} €</p>
            <p>TVA (20%): ${tax.toFixed(2)} €</p>
            <p style="font-size: 1.3rem; margin-top: 0.5rem;">TOTAL: ${total.toFixed(2)} €</p>
        </div>
        <div style="text-align: center; margin-top: 2rem; font-size: 0.8rem;">
            <p>Merci de votre visite !</p>
            <p>À bientôt.</p>
        </div>
    `;

    invoiceModal.classList.add('active');
}

// Event Listeners
function setupEventListeners() {
    searchInput.oninput = (e) => renderProducts(e.target.value);

    categoryBtns.forEach(btn => {
        btn.onclick = () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.textContent;
            renderProducts(searchInput.value);
        };
    });

    clearCartBtn.onclick = () => {
        if (confirm("Voulez-vous vraiment vider le panier ?")) {
            cart = [];
            updateCartUI();
        }
    };

    checkoutBtn.onclick = generateInvoice;

    closeModalBtn.onclick = () => {
        invoiceModal.classList.remove('active');
    };

    printBtn.onclick = () => {
        window.print();
    };

    // Close modal on outside click
    window.onclick = (event) => {
        if (event.target == invoiceModal) {
            invoiceModal.classList.remove('active');
        }
    };
}

// Start the app
init();
