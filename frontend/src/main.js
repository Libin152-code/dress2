import './style.css';

// --- API Configuration ---
const API_URL = 'http://localhost:5001/api';
let products = [];

// --- State Management ---
let state = {
  cart: JSON.parse(localStorage.getItem('ac_cart')) || [],
  wishlist: JSON.parse(localStorage.getItem('ac_wishlist')) || [],
  activeFilter: 'all',
  searchQuery: '',
  sortBy: 'default',
  
  // Auth State
  user: null,
  token: localStorage.getItem('ac_token') || null,
  
  // Quick View Modal State
  qvProduct: null,
  qvQty: 1,
  qvSize: null,

  // Checkout State
  checkoutStep: 1,
  shippingDetails: {
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    zip: ''
  }
};

// --- DOM References ---
const elements = {
  productGrid: document.getElementById('product-grid'),
  
  // Cart Drawer
  cartDrawer: document.getElementById('cart-drawer'),
  cartTrigger: document.getElementById('cart-trigger'),
  cartClose: document.getElementById('cart-close'),
  cartItemsContainer: document.getElementById('cart-items-container'),
  cartCountBadge: document.getElementById('cart-count'),
  cartDrawerCount: document.getElementById('cart-drawer-count'),
  cartSubtotal: document.getElementById('cart-subtotal'),
  cartShipping: document.getElementById('cart-shipping'),
  cartTotal: document.getElementById('cart-total'),
  shippingMeterMessage: document.getElementById('shipping-meter-message'),
  shippingMeterFill: document.getElementById('shipping-meter-fill'),
  
  // Wishlist Drawer
  wishlistDrawer: document.getElementById('wishlist-drawer'),
  wishlistTrigger: document.getElementById('wishlist-trigger'),
  wishlistClose: document.getElementById('wishlist-close'),
  wishlistItemsContainer: document.getElementById('wishlist-items-container'),
  wishlistCountBadge: document.getElementById('wishlist-count'),
  wishlistDrawerCount: document.getElementById('wishlist-drawer-count'),

  // Auth/Account Drawer Elements
  authDrawer: document.getElementById('auth-drawer'),
  authTrigger: document.getElementById('auth-trigger'),
  authClose: document.getElementById('auth-close'),
  authUserBadge: document.getElementById('auth-user-badge'),
  authLoggedOutView: document.getElementById('auth-logged-out-view'),
  authLoggedInView: document.getElementById('auth-logged-in-view'),
  tabLoginBtn: document.getElementById('tab-login-btn'),
  tabSignupBtn: document.getElementById('tab-signup-btn'),
  loginForm: document.getElementById('login-form'),
  signupForm: document.getElementById('signup-form'),
  loginSubmitBtn: document.getElementById('login-submit-btn'),
  signupSubmitBtn: document.getElementById('signup-submit-btn'),
  userAvatarInitials: document.getElementById('user-avatar-initials'),
  userDisplayName: document.getElementById('user-display-name'),
  userDisplayEmail: document.getElementById('user-display-email'),
  authLogoutBtn: document.getElementById('auth-logout-btn'),
  loginEmailInput: document.getElementById('login-email'),
  loginPasswordInput: document.getElementById('login-password'),
  signupFirstNameInput: document.getElementById('signup-firstname'),
  signupLastNameInput: document.getElementById('signup-lastname'),
  signupEmailInput: document.getElementById('signup-email'),
  signupPasswordInput: document.getElementById('signup-password'),

  // Filters & Controls
  filterButtons: document.querySelectorAll('.filter-btn'),
  categoryCards: document.querySelectorAll('.category-card'),
  searchInput: document.getElementById('search-input'),
  sortSelect: document.getElementById('sort-select'),
  drawerOverlay: document.getElementById('drawer-overlay'),
  mainHeader: document.getElementById('main-header'),

  // Quick View Modal
  qvModal: document.getElementById('quickview-modal'),
  qvClose: document.getElementById('quickview-close'),
  qvImg: document.getElementById('qv-img'),
  qvCategory: document.getElementById('qv-category'),
  qvTitle: document.getElementById('qv-title'),
  qvStars: document.getElementById('qv-stars-container'),
  qvReviews: document.getElementById('qv-reviews-count'),
  qvPrice: document.getElementById('qv-price'),
  qvDescription: document.getElementById('qv-description'),
  qvFabric: document.getElementById('qv-fabric'),
  qvSizeOptions: document.getElementById('qv-size-options'),
  qvQtyVal: document.getElementById('qv-qty-val'),
  qvQtyDec: document.getElementById('qv-qty-dec'),
  qvQtyInc: document.getElementById('qv-qty-inc'),
  qvAddToCartBtn: document.getElementById('qv-add-to-cart'),
  qvToggleWishBtn: document.getElementById('qv-toggle-wish'),

  // Checkout Modal
  checkoutModal: document.getElementById('checkout-modal'),
  checkoutTrigger: document.getElementById('checkout-trigger'),
  checkoutClose: document.getElementById('checkout-close'),
  checkoutNext1: document.getElementById('checkout-next-1'),
  checkoutNext2: document.getElementById('checkout-next-2'),
  checkoutBack2: document.getElementById('checkout-back-2'),
  successDoneBtn: document.getElementById('success-done-btn'),
  shippingForm: document.getElementById('shipping-form'),
  paymentForm: document.getElementById('payment-form'),
  
  // Checkout Form Fields
  firstNameInput: document.getElementById('first-name'),
  lastNameInput: document.getElementById('last-name'),
  addressInput: document.getElementById('address'),
  cityInput: document.getElementById('city'),
  zipInput: document.getElementById('zipcode'),
  
  // Checkout Summary Mini
  checkoutMiniSubtotals: document.querySelectorAll('.checkout-mini-subtotal'),
  checkoutMiniShippings: document.querySelectorAll('.checkout-mini-shipping'),
  checkoutMiniTotals: document.querySelectorAll('.checkout-mini-total'),
  summaryRecipient: document.getElementById('summary-recipient'),
  summaryAddress: document.getElementById('summary-address'),
  checkoutOrderNumber: document.getElementById('checkout-order-number'),

  toastContainer: document.getElementById('toast-container')
};

// --- Toast Alerts System ---
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = 'toast';
  
  let iconName = 'info';
  if (type === 'success') iconName = 'check-circle';
  if (type === 'heart') iconName = 'heart';
  if (type === 'error') iconName = 'alert-triangle';

  toast.innerHTML = `
    <div class="toast-icon ${type}">
      <i data-lucide="${iconName}"></i>
    </div>
    <div class="toast-message">${message}</div>
    <button class="toast-close" aria-label="Close Notification">
      <i data-lucide="x"></i>
    </button>
  `;
  
  elements.toastContainer.appendChild(toast);
  lucide.createIcons();

  // Close toast on click
  toast.querySelector('.toast-close').addEventListener('click', () => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  });

  // Auto remove
  setTimeout(() => {
    if (toast.parentElement) {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }
  }, 4000);
}

// --- Local Storage Helpers ---
function saveCart() {
  localStorage.setItem('ac_cart', JSON.stringify(state.cart));
}

function saveWishlist() {
  localStorage.setItem('ac_wishlist', JSON.stringify(state.wishlist));
}

// --- Render Functions ---

// 1. Render Catalog Grid
function renderCatalog() {
  if (!elements.productGrid) return;
  elements.productGrid.innerHTML = '';

  if (products.length === 0) {
    elements.productGrid.innerHTML = `
      <div class="empty-catalog">
        <i data-lucide="alert-circle" style="width: 48px; height: 48px; color: var(--color-error);"></i>
        <h3>Boutique Offline</h3>
        <p>Could not load the catalog from server. Make sure the backend service is running.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  // Apply Filter
  let filtered = products.filter(p => {
    const matchesFilter = state.activeFilter === 'all' || p.category === state.activeFilter;
    const matchesSearch = p.name.toLowerCase().includes(state.searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(state.searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Apply Sorting
  if (state.sortBy === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (state.sortBy === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (state.sortBy === 'popular') {
    filtered.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
  }

  if (filtered.length === 0) {
    elements.productGrid.innerHTML = `
      <div class="empty-catalog">
        <i data-lucide="search" style="width: 48px; height: 48px; color: var(--color-accent);"></i>
        <h3>No Dresses Found</h3>
        <p>Try redefining your search or filters to explore other options.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  filtered.forEach(product => {
    const isWishlisted = state.wishlist.includes(product.id);
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      ${product.popular ? `<div class="product-card-badge">Bestseller</div>` : ''}
      <button class="wishlist-toggle ${isWishlisted ? 'active' : ''}" data-id="${product.id}" aria-label="Toggle Wishlist">
        <i data-lucide="heart"></i>
      </button>
      <div class="product-image-wrap" data-id="${product.id}">
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
        <button class="product-card-quickview" data-id="${product.id}">Quick View</button>
      </div>
      <div class="product-card-info">
        <div class="product-card-category">${product.category}</div>
        <h3 class="product-card-title">${product.name}</h3>
        <div class="product-card-rating">
          <i data-lucide="star" style="width:12px; height:12px; fill:currentColor;"></i>
          <span>${product.rating.toFixed(1)} (${product.reviews} reviews)</span>
        </div>
        <div class="product-card-footer">
          <div class="product-card-price">$${product.price}</div>
          <button class="product-card-add" data-id="${product.id}">Add to Bag</button>
        </div>
      </div>
    `;
    
    // Quick view trigger
    card.querySelector('.product-image-wrap').addEventListener('click', (e) => {
      if (e.target.tagName !== 'BUTTON') {
        openQuickView(product.id);
      }
    });
    card.querySelector('.product-card-quickview').addEventListener('click', () => {
      openQuickView(product.id);
    });

    // Wishlist trigger
    card.querySelector('.wishlist-toggle').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleWishlist(product.id);
    });

    // Add directly to bag (will add default first size)
    card.querySelector('.product-card-add').addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart(product.id, product.sizes[0], 1);
    });

    elements.productGrid.appendChild(card);
  });

  lucide.createIcons();
}

// 2. Render Cart Drawer
function renderCart() {
  // Update Badges & Counts
  const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  elements.cartCountBadge.textContent = totalItems;
  elements.cartDrawerCount.textContent = totalItems;

  elements.cartItemsContainer.innerHTML = '';

  if (state.cart.length === 0) {
    elements.cartItemsContainer.innerHTML = `
      <div class="drawer-empty-state">
        <i data-lucide="shopping-bag"></i>
        <h4>Your shopping bag is empty</h4>
        <p>Explore our premium collections and add your favorite dresses.</p>
        <button class="drawer-shop-cta" id="cart-drawer-shop-btn">Continue Shopping</button>
      </div>
    `;
    document.getElementById('cart-drawer-shop-btn')?.addEventListener('click', () => {
      closeDrawers();
    });
    
    // Reset pricing
    elements.cartSubtotal.textContent = '$0.00';
    elements.cartShipping.textContent = 'Calculated next';
    elements.cartTotal.textContent = '$0.00';
    
    // Reset meter
    elements.shippingMeterMessage.innerHTML = 'Add <span>$300.00</span> more for free shipping!';
    elements.shippingMeterFill.style.width = '0%';

    lucide.createIcons();
    return;
  }

  // Populate items list
  let subtotal = 0;
  state.cart.forEach((item, index) => {
    const product = products.find(p => p.id === item.productId);
    if (!product) return;
    
    const itemTotal = product.price * item.quantity;
    subtotal += itemTotal;

    const div = document.createElement('div');
    div.className = 'drawer-item';
    div.innerHTML = `
      <img src="${product.image}" alt="${product.name}" class="drawer-item-img" />
      <div class="drawer-item-details">
        <h4 class="drawer-item-title">${product.name}</h4>
        <div class="drawer-item-meta">Size: ${item.size}</div>
        <div class="drawer-item-controls">
          <div class="qty-selector">
            <button class="qty-btn dec-btn" data-index="${index}"><i data-lucide="minus"></i></button>
            <div class="qty-val">${item.quantity}</div>
            <button class="qty-btn inc-btn" data-index="${index}"><i data-lucide="plus"></i></button>
          </div>
          <div class="drawer-item-price">$${itemTotal}</div>
          <button class="drawer-item-remove" data-index="${index}" aria-label="Remove item">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </div>
    `;

    // Hook listeners
    div.querySelector('.dec-btn').addEventListener('click', () => updateCartQty(index, item.quantity - 1));
    div.querySelector('.inc-btn').addEventListener('click', () => updateCartQty(index, item.quantity + 1));
    div.querySelector('.drawer-item-remove').addEventListener('click', () => removeFromCart(index));

    elements.cartItemsContainer.appendChild(div);
  });

  // Calculate Shipping & Total
  const shippingThreshold = 300;
  let shippingCost = 15;
  
  if (subtotal >= shippingThreshold) {
    shippingCost = 0;
    elements.shippingMeterMessage.innerHTML = 'Congratulations! You qualify for <span>FREE SHIPPING</span>.';
    elements.shippingMeterFill.style.width = '100%';
  } else {
    const missing = shippingThreshold - subtotal;
    elements.shippingMeterMessage.innerHTML = `Add <span>$${missing.toFixed(2)}</span> more to qualify for FREE SHIPPING.`;
    elements.shippingMeterFill.style.width = `${(subtotal / shippingThreshold) * 100}%`;
  }

  const finalTotal = subtotal + shippingCost;

  elements.cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
  elements.cartShipping.textContent = shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`;
  elements.cartTotal.textContent = `$${finalTotal.toFixed(2)}`;

  // Populate mini summaries in checkout too
  elements.checkoutMiniSubtotals.forEach(el => el.textContent = `$${subtotal.toFixed(2)}`);
  elements.checkoutMiniShippings.forEach(el => el.textContent = shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`);
  elements.checkoutMiniTotals.forEach(el => el.textContent = `$${finalTotal.toFixed(2)}`);

  lucide.createIcons();
}

// 3. Render Wishlist Drawer
function renderWishlist() {
  const count = state.wishlist.length;
  elements.wishlistCountBadge.textContent = count;
  elements.wishlistDrawerCount.textContent = count;

  elements.wishlistItemsContainer.innerHTML = '';

  if (count === 0) {
    elements.wishlistItemsContainer.innerHTML = `
      <div class="drawer-empty-state">
        <i data-lucide="heart"></i>
        <h4>Your wishlist is empty</h4>
        <p>Save items you like to keep track of them here.</p>
        <button class="drawer-shop-cta" id="wishlist-drawer-shop-btn">Continue Shopping</button>
      </div>
    `;
    document.getElementById('wishlist-drawer-shop-btn')?.addEventListener('click', () => {
      closeDrawers();
    });
    lucide.createIcons();
    return;
  }

  state.wishlist.forEach((productId) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const div = document.createElement('div');
    div.className = 'drawer-item';
    div.innerHTML = `
      <img src="${product.image}" alt="${product.name}" class="drawer-item-img" />
      <div class="drawer-item-details">
        <h4 class="drawer-item-title">${product.name}</h4>
        <div class="drawer-item-meta">$${product.price}</div>
        <div class="drawer-item-controls" style="margin-top: 10px;">
          <button class="drawer-checkout-btn" style="padding: 8px 12px; margin-top:0; font-size:0.75rem;" data-id="${product.id}">
            Select & Add
          </button>
          <button class="drawer-item-remove" data-id="${product.id}" aria-label="Remove wishlist" style="color:#C62828;">
            <i data-lucide="heart"></i>
          </button>
        </div>
      </div>
    `;

    div.querySelector('.drawer-checkout-btn').addEventListener('click', () => {
      closeDrawers();
      openQuickView(product.id);
    });

    div.querySelector('.drawer-item-remove').addEventListener('click', () => {
      toggleWishlist(product.id);
    });

    elements.wishlistItemsContainer.appendChild(div);
  });

  lucide.createIcons();
}

// --- Cart Actions ---
function addToCart(productId, size, quantity) {
  const existingIndex = state.cart.findIndex(item => item.productId === productId && item.size === size);
  const product = products.find(p => p.id === productId);
  if (!product) return;

  if (existingIndex > -1) {
    state.cart[existingIndex].quantity += quantity;
  } else {
    state.cart.push({ productId, size, quantity });
  }

  saveCart();
  renderCart();
  showToast(`Added <strong>${product.name}</strong> (Size ${size}) to your bag.`, 'success');
}

function updateCartQty(index, newQty) {
  if (newQty <= 0) {
    removeFromCart(index);
    return;
  }
  state.cart[index].quantity = newQty;
  saveCart();
  renderCart();
}

function removeFromCart(index) {
  const item = state.cart[index];
  const product = products.find(p => p.id === item.productId);
  state.cart.splice(index, 1);
  saveCart();
  renderCart();
  if (product) {
    showToast(`Removed <strong>${product.name}</strong> from bag.`, 'info');
  }
}

// --- Wishlist Actions ---
function toggleWishlist(productId) {
  const index = state.wishlist.indexOf(productId);
  const product = products.find(p => p.id === productId);
  if (!product) return;

  if (index > -1) {
    state.wishlist.splice(index, 1);
    showToast(`Removed <strong>${product.name}</strong> from wishlist.`, 'info');
  } else {
    state.wishlist.push(productId);
    showToast(`Added <strong>${product.name}</strong> to wishlist.`, 'heart');
  }

  saveWishlist();
  renderWishlist();
  renderCatalog();
  
  // Update quick view button status if it is currently open
  if (state.qvProduct && state.qvProduct.id === productId) {
    const isWish = state.wishlist.includes(productId);
    elements.qvToggleWishBtn.classList.toggle('active', isWish);
  }
}

// --- Drawer Toggles ---
function openCartDrawer() {
  closeDrawers();
  elements.cartDrawer.classList.add('active');
  elements.drawerOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function openWishlistDrawer() {
  closeDrawers();
  elements.wishlistDrawer.classList.add('active');
  elements.drawerOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function openAuthDrawer() {
  closeDrawers();
  elements.authDrawer.classList.add('active');
  elements.drawerOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

// --- Quick View Modal Controls ---
function openQuickView(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  state.qvProduct = product;
  state.qvQty = 1;
  state.qvSize = product.sizes[0]; // default to first size

  // Bind Info
  elements.qvImg.src = product.image;
  elements.qvImg.alt = product.name;
  elements.qvCategory.textContent = product.category;
  elements.qvTitle.textContent = product.name;
  elements.qvPrice.textContent = `$${product.price}`;
  elements.qvDescription.textContent = product.description;
  elements.qvFabric.textContent = product.fabric;
  elements.qvReviews.textContent = `(${product.reviews} reviews)`;

  // Stars
  elements.qvStars.innerHTML = '';
  const roundedRating = Math.round(product.rating);
  for (let i = 1; i <= 5; i++) {
    const star = document.createElement('i');
    star.setAttribute('data-lucide', 'star');
    star.style.width = '14px';
    star.style.height = '14px';
    if (i <= roundedRating) {
      star.style.fill = 'currentColor';
    }
    elements.qvStars.appendChild(star);
  }

  // Size Options
  elements.qvSizeOptions.innerHTML = '';
  product.sizes.forEach(size => {
    const btn = document.createElement('button');
    btn.className = `size-option-btn ${size === state.qvSize ? 'active' : ''}`;
    btn.textContent = size;
    btn.addEventListener('click', () => {
      state.qvSize = size;
      document.querySelectorAll('.size-option-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
    elements.qvSizeOptions.appendChild(btn);
  });

  // Quantity Reset
  elements.qvQtyVal.textContent = state.qvQty;

  // Heart Status
  const isWish = state.wishlist.includes(productId);
  elements.qvToggleWishBtn.classList.toggle('active', isWish);

  // Show Modal
  elements.qvModal.classList.add('active');
  lucide.createIcons();
}

function closeQuickView() {
  elements.qvModal.classList.remove('active');
  state.qvProduct = null;
}

function closeDrawers() {
  elements.cartDrawer.classList.remove('active');
  elements.wishlistDrawer.classList.remove('active');
  elements.authDrawer.classList.remove('active');
  elements.drawerOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

// --- Authentication UI & State Helpers ---
function renderAuthUI() {
  if (state.user) {
    elements.authLoggedOutView.classList.remove('active');
    elements.authLoggedInView.classList.add('active');
    
    const initials = (state.user.firstName[0] || '') + (state.user.lastName[0] || '');
    elements.userAvatarInitials.textContent = initials.toUpperCase();
    elements.userDisplayName.textContent = `${state.user.firstName} ${state.user.lastName}`;
    elements.userDisplayEmail.textContent = state.user.email;
    
    elements.authUserBadge.style.display = 'block';
    
    // Auto-populate checkout form fields
    if (elements.firstNameInput && !elements.firstNameInput.value) {
      elements.firstNameInput.value = state.user.firstName;
    }
    if (elements.lastNameInput && !elements.lastNameInput.value) {
      elements.lastNameInput.value = state.user.lastName;
    }
  } else {
    elements.authLoggedOutView.classList.add('active');
    elements.authLoggedInView.classList.remove('active');
    elements.authUserBadge.style.display = 'none';
  }
}

async function checkAuth() {
  if (!state.token) {
    renderAuthUI();
    return;
  }
  
  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${state.token}`
      }
    });
    
    if (response.ok) {
      const userData = await response.json();
      state.user = userData;
      renderAuthUI();
      console.log('User authenticated successfully from cache.');
    } else {
      state.token = null;
      state.user = null;
      localStorage.removeItem('ac_token');
      renderAuthUI();
    }
  } catch (error) {
    console.error('Verify token failed:', error);
    renderAuthUI();
  }
}

async function registerUser(firstName, lastName, email, password) {
  const submitBtn = elements.signupSubmitBtn;
  const originalText = submitBtn.textContent;
  submitBtn.textContent = 'Creating Account...';
  submitBtn.disabled = true;
  
  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ firstName, lastName, email, password })
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Registration failed.');
    }
    
    state.token = data.token;
    state.user = data.user;
    localStorage.setItem('ac_token', data.token);
    
    renderAuthUI();
    closeDrawers();
    showToast(`Welcome to Aura Couture, <strong>${firstName}</strong>!`, 'success');
    elements.signupForm.reset();
  } catch (error) {
    console.error('Signup submit error:', error);
    showToast(error.message, 'error');
  } finally {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}

async function loginUser(email, password) {
  const submitBtn = elements.loginSubmitBtn;
  const originalText = submitBtn.textContent;
  submitBtn.textContent = 'Signing In...';
  submitBtn.disabled = true;
  
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Login failed.');
    }
    
    state.token = data.token;
    state.user = data.user;
    localStorage.setItem('ac_token', data.token);
    
    renderAuthUI();
    closeDrawers();
    showToast(`Welcome back, <strong>${data.user.firstName}</strong>!`, 'success');
    elements.loginForm.reset();
  } catch (error) {
    console.error('Login submit error:', error);
    showToast(error.message, 'error');
  } finally {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}

function logoutUser() {
  state.token = null;
  state.user = null;
  localStorage.removeItem('ac_token');
  renderAuthUI();
  closeDrawers();
  showToast('Signed out successfully.', 'info');
}

// --- Checkout Step Navigation ---
function openCheckout() {
  if (state.cart.length === 0) {
    showToast('Your shopping bag is empty.', 'info');
    return;
  }
  closeDrawers();
  
  // Reset steps
  state.checkoutStep = 1;
  updateCheckoutUI();
  
  elements.checkoutModal.classList.add('active');
}

function closeCheckout() {
  elements.checkoutModal.classList.remove('active');
}

function updateCheckoutUI() {
  // Hide all forms
  document.querySelectorAll('.checkout-form-step').forEach(step => step.classList.remove('active'));
  document.querySelectorAll('.checkout-step-dot').forEach(dot => {
    dot.className = 'checkout-step-dot';
  });
  document.querySelectorAll('.checkout-step-label').forEach(lbl => {
    lbl.classList.remove('active');
  });

  // Show current form
  document.getElementById(`form-step-${state.checkoutStep}`).classList.add('active');
  
  // Highlight steps
  for (let i = 1; i <= 3; i++) {
    const dot = document.getElementById(`dot-step-${i}`);
    const label = document.getElementById(`label-step-${i}`);
    
    if (i === state.checkoutStep) {
      dot.classList.add('active');
      label.classList.add('active');
    } else if (i < state.checkoutStep) {
      dot.classList.add('completed');
    }
  }

  // Populate dynamic elements
  if (state.checkoutStep === 2) {
    elements.summaryRecipient.textContent = `${state.shippingDetails.firstName} ${state.shippingDetails.lastName}`;
    elements.summaryAddress.textContent = `${state.shippingDetails.address}, ${state.shippingDetails.city} ${state.shippingDetails.zip}`;
  }
}

// --- Event Handlers Initialization ---
function initEvents() {
  // Sticky Header Scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      elements.mainHeader.classList.add('scrolled');
    } else {
      elements.mainHeader.classList.remove('scrolled');
    }
  });

  // Drawer Triggers
  elements.cartTrigger.addEventListener('click', openCartDrawer);
  elements.cartClose.addEventListener('click', closeDrawers);
  elements.wishlistTrigger.addEventListener('click', openWishlistDrawer);
  elements.wishlistClose.addEventListener('click', closeDrawers);
  elements.authTrigger.addEventListener('click', openAuthDrawer);
  elements.authClose.addEventListener('click', closeDrawers);
  elements.drawerOverlay.addEventListener('click', closeDrawers);

  // Auth Drawer Tab Switching
  elements.tabLoginBtn.addEventListener('click', () => {
    elements.tabLoginBtn.classList.add('active');
    elements.tabSignupBtn.classList.remove('active');
    elements.loginForm.classList.add('active');
    elements.signupForm.classList.remove('active');
  });

  elements.tabSignupBtn.addEventListener('click', () => {
    elements.tabSignupBtn.classList.add('active');
    elements.tabLoginBtn.classList.remove('active');
    elements.signupForm.classList.add('active');
    elements.loginForm.classList.remove('active');
  });

  // Auth Forms Submission
  elements.loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loginUser(elements.loginEmailInput.value, elements.loginPasswordInput.value);
  });

  elements.signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    registerUser(
      elements.signupFirstNameInput.value,
      elements.signupLastNameInput.value,
      elements.signupEmailInput.value,
      elements.signupPasswordInput.value
    );
  });

  // Logout Trigger
  elements.authLogoutBtn.addEventListener('click', logoutUser);

  // Filters Event Hooks
  elements.filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeFilter = btn.dataset.filter;
      renderCatalog();
    });
  });

  elements.categoryCards.forEach(card => {
    card.addEventListener('click', () => {
      const cat = card.dataset.category;
      
      // Sync filter button active state
      elements.filterButtons.forEach(b => {
        if (b.dataset.filter === cat) b.classList.add('active');
        else b.classList.remove('active');
      });
      
      state.activeFilter = cat;
      renderCatalog();

      // Scroll to catalog smoothly
      document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Live Search
  elements.searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderCatalog();
  });

  // Sorting
  elements.sortSelect.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    renderCatalog();
  });

  // Quick View Logic
  elements.qvClose.addEventListener('click', closeQuickView);
  elements.qvModal.querySelector('.modal-backdrop').addEventListener('click', closeQuickView);

  // Qv Quantity Controls
  elements.qvQtyDec.addEventListener('click', () => {
    if (state.qvQty > 1) {
      state.qvQty--;
      elements.qvQtyVal.textContent = state.qvQty;
    }
  });
  elements.qvQtyInc.addEventListener('click', () => {
    state.qvQty++;
    elements.qvQtyVal.textContent = state.qvQty;
  });

  // Qv Wish Toggle
  elements.qvToggleWishBtn.addEventListener('click', () => {
    if (state.qvProduct) {
      toggleWishlist(state.qvProduct.id);
    }
  });

  // Qv Add to Cart
  elements.qvAddToCartBtn.addEventListener('click', () => {
    if (state.qvProduct) {
      addToCart(state.qvProduct.id, state.qvSize, state.qvQty);
      closeQuickView();
      openCartDrawer();
    }
  });

  // Checkout Triggers
  elements.checkoutTrigger.addEventListener('click', openCheckout);
  elements.checkoutClose.addEventListener('click', closeCheckout);
  elements.checkoutModal.querySelector('.modal-backdrop').addEventListener('click', closeCheckout);

  // Shipping Form Submit (Step 1 -> 2)
  elements.shippingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    state.shippingDetails = {
      firstName: elements.firstNameInput.value,
      lastName: elements.lastNameInput.value,
      address: elements.addressInput.value,
      city: elements.cityInput.value,
      zip: elements.zipInput.value
    };
    
    state.checkoutStep = 2;
    updateCheckoutUI();
  });

  // Payment Form Submit (Confirm Order via API POST)
  elements.paymentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = elements.checkoutNext2;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Verifying Order...';
    submitBtn.disabled = true;

    try {
      const headers = {
        'Content-Type': 'application/json'
      };
      if (state.token) {
        headers['Authorization'] = `Bearer ${state.token}`;
      }

      const response = await fetch(`${API_URL}/checkout`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          shippingDetails: state.shippingDetails,
          cart: state.cart
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Server error occurred during checkout.');
      }

      const data = await response.json();
      
      if (data.success) {
        elements.checkoutOrderNumber.textContent = data.orderNumber;
        state.checkoutStep = 3;
        updateCheckoutUI();
        
        // Clear Cart
        state.cart = [];
        saveCart();
        renderCart();
        showToast('Payment processed! Order confirmed.', 'success');
      } else {
        showToast(data.message || 'Checkout failed.', 'error');
      }
    } catch (error) {
      console.error('Error during checkout API post:', error);
      showToast(error.message || 'Connection to server failed. Try again.', 'error');
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });

  // Checkout Back Navigation
  elements.checkoutBack2.addEventListener('click', () => {
    state.checkoutStep = 1;
    updateCheckoutUI();
  });

  // Success Step Finished
  elements.successDoneBtn.addEventListener('click', () => {
    closeCheckout();
  });
}

// --- App Initialization (Fetches database dynamically from REST API) ---
async function initApp() {
  initEvents();
  
  // Verify token cache session on launch
  await checkAuth();
  
  try {
    const response = await fetch(`${API_URL}/products`);
    if (!response.ok) {
      throw new Error('API server returned non-200 status');
    }
    products = await response.json();
    showToast('Catalog synchronized from backend.', 'success');
  } catch (error) {
    console.error('Failed to load products from server API:', error);
    showToast('Offline Mode: Could not reach the store API server.', 'error');
  }
  
  renderCatalog();
  renderCart();
  renderWishlist();
  lucide.createIcons();
}

// Trigger initialization
document.addEventListener('DOMContentLoaded', initApp);

if (document.readyState === 'interactive' || document.readyState === 'complete') {
  initApp();
}
