const API_URL = 'http://localhost:3000/api';
let allProducts = [];

// Fetch and display products
async function loadProducts() {
    const productList = document.getElementById('product-list');
    if (!productList) return;

    try {
        const response = await fetch(`${API_URL}/products`);
        allProducts = await response.json();
        renderProducts(allProducts);
    } catch (error) {
        console.error('Error loading products:', error);
        productList.innerHTML = '<p>Error loading products. Please make sure the server is running.</p>';
    }
}

// Render Products to DOM
function renderProducts(products) {
    const productList = document.getElementById('product-list');
    if (!productList) return;

    if (products.length === 0) {
        productList.innerHTML = '<p>No products found in this category.</p>';
        return;
    }

    productList.innerHTML = products.map(product => {
        // Calculate Discount
        const discountPercentage = product.originalPrice
            ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
            : 0;

        return `
            <div class="product-card">
                ${discountPercentage > 0 ? `<div class="discount-badge">-${discountPercentage}%</div>` : ''}
                <img src="${product.image}" alt="${product.name}">
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <div class="rating">
                        ${getStarRating(product.rating)}
                        <span>(${product.reviews})</span>
                    </div>
                    <div class="price-container">
                        <span class="current-price">₹${product.price}</span>
                        ${product.originalPrice ? `<span class="original-price">₹${product.originalPrice}</span>` : ''}
                    </div>
                    <button class="add-to-cart" onclick="addToCart(${product.id})">Add to Cart</button>
                </div>
            </div>
        `;
    }).join('');
}

// Helper for Star Rating
function getStarRating(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    let stars = '';

    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    if (halfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    return stars;
}

// Filter Products
function filterProducts(category) {
    // Update active link
    const links = document.querySelectorAll('.filters a');
    links.forEach(link => link.classList.remove('active'));
    event.target.classList.add('active');

    if (category === 'All') {
        renderProducts(allProducts);
    } else {
        const filtered = allProducts.filter(p => p.category === category);
        renderProducts(filtered);
    }
}

// Add item to cart
async function addToCart(productId) {
    try {
        const response = await fetch(`${API_URL}/cart`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ productId })
        });

        if (response.ok) {
            alert('Item added to cart!');
        } else {
            alert('Failed to add item to cart.');
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        alert('Error connecting to server.');
    }
}

// Fetch and display cart
async function loadCart() {
    const cartContainer = document.getElementById('cart-container');
    const totalSpan = document.getElementById('total-price');
    const summaryDiv = document.getElementById('cart-summary');

    if (!cartContainer) return;

    try {
        const response = await fetch(`${API_URL}/cart`);
        const cart = await response.json();

        if (cart.length === 0) {
            cartContainer.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
            summaryDiv.style.display = 'none';
            return;
        }

        let total = 0;
        const cartHTML = `
            <table class="cart-table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Total</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${cart.map(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            return `
                            <tr>
                                <td>
                                    <img src="${item.image}" alt="${item.name}" style="width: 50px; vertical-align: middle; margin-right: 10px;">
                                    ${item.name}
                                </td>
                                <td>₹${item.price}</td>
                                <td>${item.quantity}</td>
                                <td>₹${itemTotal}</td>
                                <td><button onclick="removeFromCart(${item.id})" style="padding: 5px 10px; background-color: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer;">Remove</button></td>
                            </tr>
                        `;
        }).join('')}
                </tbody>
            </table>
        `;

        cartContainer.innerHTML = cartHTML;
        totalSpan.textContent = total;
        summaryDiv.style.display = 'block';

    } catch (error) {
        console.error('Error loading cart:', error);
        cartContainer.innerHTML = '<p>Error loading cart.</p>';
    }
}

// Remove item from cart
async function removeFromCart(productId) {
    try {
        const response = await fetch(`${API_URL}/cart/remove`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ productId })
        });

        if (response.ok) {
            loadCart(); // Refresh cart
        } else {
            alert('Failed to remove item.');
        }
    } catch (error) {
        console.error('Error removing item:', error);
    }
}

// Check Login Status
function checkLoginStatus() {
    const user = JSON.parse(localStorage.getItem('user'));
    const loginLink = document.getElementById('login-link');

    if (user && loginLink) {
        loginLink.innerHTML = `<i class="fas fa-user"></i> ${user.username} (Logout)`;
        loginLink.href = '#';
        loginLink.onclick = (e) => {
            e.preventDefault();
            logout();
        };
    }
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// Initialize on index page
document.addEventListener('DOMContentLoaded', () => {
    checkLoginStatus();
    if (document.getElementById('product-list')) {
        loadProducts();
    }
});
