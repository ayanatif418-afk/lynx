// ===== LYNX PREMIUM E-COMMERCE JAVASCRIPT =====

// ===== GLOBAL STATE =====
let cart = JSON.parse(localStorage.getItem('lynxCart')) || [];
let currentSlide = 0;
let heroAutoplay;
let filteredProducts = [...products];
let activeFilters = {
  categories: ['all'],
  compatibility: [],
  priceMax: 500,
  types: [],
  rating: 'all',
  special: [],
  colors: []
};

// ===== DOM READY =====
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initHeader();
  initHeroSlider();
  initProductsSlider();
  initShopPage();
  initCart();
  initSearch();
  initModals();
  updateCartCount();
});

// ===== THEME MANAGEMENT =====
function initTheme() {
  const toggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('lynxTheme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  toggle?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('lynxTheme', next);
  });
}

// ===== HEADER =====
function initHeader() {
  const header = document.getElementById('header');
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navMenu = document.getElementById('navMenu');
  
  // Scroll effect
  window.addEventListener('scroll', () => {
    header?.classList.toggle('scrolled', window.scrollY > 50);
  });
  
  // Mobile menu
  mobileBtn?.addEventListener('click', () => {
    navMenu?.classList.toggle('active');
    mobileBtn.classList.toggle('active');
  });
  
  // Close menu on link click
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navMenu?.classList.remove('active');
      mobileBtn?.classList.remove('active');
    });
  });
}

// ===== HERO SLIDER =====
function initHeroSlider() {
  const slider = document.getElementById('heroSlider');
  if (!slider) return;
  
  const slides = slider.querySelectorAll('.slide');
  const dotsContainer = document.getElementById('heroDots');
  const prevBtn = document.getElementById('heroPrev');
  const nextBtn = document.getElementById('heroNext');
  
  // Create dots
  slides.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = `slider-dot${i === 0 ? ' active' : ''}`;
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer?.appendChild(dot);
  });
  
  function goToSlide(index) {
    slides[currentSlide]?.classList.remove('active');
    dotsContainer?.children[currentSlide]?.classList.remove('active');
    currentSlide = (index + slides.length) % slides.length;
    slides[currentSlide]?.classList.add('active');
    dotsContainer?.children[currentSlide]?.classList.add('active');
  }
  
  function nextSlide() { goToSlide(currentSlide + 1); }
  function prevSlide() { goToSlide(currentSlide - 1); }
  
  prevBtn?.addEventListener('click', () => { prevSlide(); resetAutoplay(); });
  nextBtn?.addEventListener('click', () => { nextSlide(); resetAutoplay(); });
  
  // Autoplay
  function startAutoplay() { heroAutoplay = setInterval(nextSlide, 5000); }
  function resetAutoplay() { clearInterval(heroAutoplay); startAutoplay(); }
  startAutoplay();
  
  // Touch support
  let touchStartX = 0;
  slider.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; });
  slider.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? nextSlide() : prevSlide();
      resetAutoplay();
    }
  });
}

// ===== FEATURED PRODUCTS SLIDER =====
function initProductsSlider() {
  const container = document.getElementById('productsSlider');
  if (!container) return;
  
  // Load featured products
  const featured = products.filter(p => p.badges.includes('popular') || p.badges.includes('new'));
  container.innerHTML = featured.map(p => createProductCard(p)).join('');
  
  const prevBtn = document.getElementById('productsPrev');
  const nextBtn = document.getElementById('productsNext');
  const scrollAmount = 324;
  
  prevBtn?.addEventListener('click', () => {
    container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
  });
  
  nextBtn?.addEventListener('click', () => {
    container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  });
}

// ===== PRODUCT CARD GENERATOR =====
function createProductCard(product) {
  const stars = '★'.repeat(Math.floor(product.rating)) + 
                (product.rating % 1 >= 0.5 ? '½' : '');
  const badges = product.badges.map(b => 
    `<span class="badge badge-${b}">${b}</span>`
  ).join('');
  
  return `
    <div class="product-card" data-id="${product.id}">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy" 
             onerror="this.style.display='none';this.nextElementSibling.style.display='flex';">
        <svg class="product-placeholder" style="display:none" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="20" y="30" width="80" height="60" rx="8"/>
          <circle cx="45" cy="55" r="10"/>
          <path d="M60 70l15-15 25 25H20z"/>
        </svg>
        ${badges ? `<div class="product-badges">${badges}</div>` : ''}
        <div class="product-actions">
          <button class="action-btn quick-view" onclick="openProductModal(${product.id})" aria-label="Quick view">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </button>
          <button class="action-btn add-cart" onclick="addToCart(${product.id})" aria-label="Add to cart">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="product-info">
        <p class="product-category">${product.category}</p>
        <h3 class="product-title">${product.name}</h3>
        <div class="product-rating">
          <span class="stars">${stars}</span>
          <span class="rating-count">(${product.reviews.toLocaleString()})</span>
        </div>
        <div class="product-price">
          <span class="current-price">$${product.price}</span>
          ${product.originalPrice ? `<span class="original-price">$${product.originalPrice}</span>` : ''}
        </div>
      </div>
    </div>
  `;
}

// ===== SHOP PAGE =====
function initShopPage() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  
  // Check URL params
  const params = new URLSearchParams(window.location.search);
  const category = params.get('category');
  if (category && category !== 'all') {
    activeFilters.categories = [category];
    document.querySelector(`input[value="${category}"]`)?.click();
  }
  
  // Initialize filters
  initFilters();
  renderProducts();
}

function initFilters() {
  // Category filters
  document.querySelectorAll('input[name="category"]').forEach(cb => {
    cb.addEventListener('change', (e) => {
      if (e.target.value === 'all') {
        activeFilters.categories = ['all'];
        document.querySelectorAll('input[name="category"]').forEach(c => {
          c.checked = c.value === 'all';
        });
      } else {
        const allCb = document.querySelector('input[value="all"]');
        if (allCb) allCb.checked = false;
        activeFilters.categories = activeFilters.categories.filter(c => c !== 'all');
        if (e.target.checked) {
          activeFilters.categories.push(e.target.value);
        } else {
          activeFilters.categories = activeFilters.categories.filter(c => c !== e.target.value);
        }
        if (activeFilters.categories.length === 0) {
          activeFilters.categories = ['all'];
          if (allCb) allCb.checked = true;
        }
      }
      renderProducts();
    });
  });
  
  // Compatibility filters
  document.querySelectorAll('input[name="compatibility"]').forEach(cb => {
    cb.addEventListener('change', (e) => {
      if (e.target.checked) {
        activeFilters.compatibility.push(e.target.value);
      } else {
        activeFilters.compatibility = activeFilters.compatibility.filter(c => c !== e.target.value);
      }
      renderProducts();
    });
  });
  
  // Price range
  const priceRange = document.getElementById('priceRange');
  const maxPriceEl = document.getElementById('maxPrice');
  priceRange?.addEventListener('input', (e) => {
    activeFilters.priceMax = parseInt(e.target.value);
    if (maxPriceEl) maxPriceEl.textContent = `$${e.target.value}`;
    renderProducts();
  });
  
  // Type filters
  document.querySelectorAll('input[name="type"]').forEach(cb => {
    cb.addEventListener('change', (e) => {
      if (e.target.checked) {
        activeFilters.types.push(e.target.value);
      } else {
        activeFilters.types = activeFilters.types.filter(t => t !== e.target.value);
      }
      renderProducts();
    });
  });
  
  // Rating filters
  document.querySelectorAll('input[name="rating"]').forEach(rb => {
    rb.addEventListener('change', (e) => {
      activeFilters.rating = e.target.value;
      renderProducts();
    });
  });
  
  // Special filters
  document.querySelectorAll('input[name="special"]').forEach(cb => {
    cb.addEventListener('change', (e) => {
      if (e.target.checked) {
        activeFilters.special.push(e.target.value);
      } else {
        activeFilters.special = activeFilters.special.filter(s => s !== e.target.value);
      }
      renderProducts();
    });
  });
  
  // Color filters
  document.querySelectorAll('.color-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      const color = btn.dataset.color;
      if (btn.classList.contains('active')) {
        activeFilters.colors.push(color);
      } else {
        activeFilters.colors = activeFilters.colors.filter(c => c !== color);
      }
      renderProducts();
    });
  });
  
  // Sort
  const sortSelect = document.getElementById('sortSelect');
  sortSelect?.addEventListener('change', () => renderProducts());
  
  // Reset
  document.getElementById('resetFilters')?.addEventListener('click', resetFilters);
  
  // Mobile filter toggle
  const filterToggle = document.getElementById('mobileFilterToggle');
  const sidebar = document.getElementById('shopSidebar');
  const sidebarClose = document.getElementById('sidebarClose');
  
  filterToggle?.addEventListener('click', () => sidebar?.classList.add('active'));
  sidebarClose?.addEventListener('click', () => sidebar?.classList.remove('active'));
}

function resetFilters() {
  activeFilters = {
    categories: ['all'],
    compatibility: [],
    priceMax: 500,
    types: [],
    rating: 'all',
    special: [],
    colors: []
  };
  
  document.querySelectorAll('.shop-sidebar input').forEach(input => {
    if (input.type === 'checkbox') input.checked = input.value === 'all';
    if (input.type === 'radio') input.checked = input.value === 'all';
    if (input.type === 'range') input.value = 500;
  });
  
  document.querySelectorAll('.color-filter').forEach(btn => btn.classList.remove('active'));
  document.getElementById('maxPrice').textContent = '$500';
  document.getElementById('sortSelect').value = 'featured';
  
  renderProducts();
}

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const noProducts = document.getElementById('noProducts');
  const countEl = document.getElementById('productCount');
  if (!grid) return;
  
  // Filter products
  filteredProducts = products.filter(p => {
    // Category
    if (!activeFilters.categories.includes('all') && 
        !activeFilters.categories.includes(p.category)) return false;
    
    // Compatibility
    if (activeFilters.compatibility.length > 0 &&
        !activeFilters.compatibility.some(c => p.compatibility.includes(c))) return false;
    
    // Price
    if (p.price > activeFilters.priceMax) return false;
    
    // Type
    if (activeFilters.types.length > 0 &&
        !activeFilters.types.some(t => p.type.includes(t))) return false;
    
    // Rating
    if (activeFilters.rating !== 'all' && p.rating < parseFloat(activeFilters.rating)) return false;
    
    // Special
    if (activeFilters.special.length > 0 &&
        !activeFilters.special.some(s => p.badges.includes(s))) return false;
    
    return true;
  });
  
  // Sort
  const sortVal = document.getElementById('sortSelect')?.value || 'featured';
  switch (sortVal) {
    case 'price-low': filteredProducts.sort((a, b) => a.price - b.price); break;
    case 'price-high': filteredProducts.sort((a, b) => b.price - a.price); break;
    case 'name': filteredProducts.sort((a, b) => a.name.localeCompare(b.name)); break;
    case 'rating': filteredProducts.sort((a, b) => b.rating - a.rating); break;
    case 'newest': filteredProducts.sort((a, b) => b.id - a.id); break;
  }
  
  // Render
  grid.innerHTML = filteredProducts.map(p => createProductCard(p)).join('');
  
  // Update count
  if (countEl) countEl.textContent = `${filteredProducts.length} Products`;
  
  // Show/hide no products
  if (noProducts) {
    noProducts.style.display = filteredProducts.length === 0 ? 'block' : 'none';
    grid.style.display = filteredProducts.length === 0 ? 'none' : 'grid';
  }
}

// ===== CART =====
function initCart() {
  // Create cart sidebar if not exists
  if (!document.querySelector('.cart-sidebar')) {
    const cartHTML = `
      <div class="cart-overlay" id="cartOverlay"></div>
      <div class="cart-sidebar" id="cartSidebar">
        <div class="cart-header">
          <h3>Your Cart</h3>
          <button class="cart-close" id="cartClose">&times;</button>
        </div>
        <div class="cart-items" id="cartItems"></div>
        <div class="cart-footer">
          <div class="cart-total">
            <span>Total</span>
            <span class="cart-total-amount" id="cartTotal">$0</span>
          </div>
          <button class="btn btn-primary" onclick="checkout()">Checkout</button>
          <button class="btn btn-whatsapp" onclick="whatsappCheckout()">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Buy on WhatsApp
          </button>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', cartHTML);
  }
  
  // Event listeners
  document.getElementById('cartBtn')?.addEventListener('click', openCart);
  document.getElementById('cartClose')?.addEventListener('click', closeCart);
  document.getElementById('cartOverlay')?.addEventListener('click', closeCart);
  
  renderCart();
}

function openCart() {
  document.getElementById('cartSidebar')?.classList.add('active');
  document.getElementById('cartOverlay')?.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartSidebar')?.classList.remove('active');
  document.getElementById('cartOverlay')?.classList.remove('active');
  document.body.style.overflow = '';
}

function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  
  saveCart();
  updateCartCount();
  renderCart();
  openCart();
  
  // Animation feedback
  const btn = event?.target?.closest('.action-btn, .btn');
  if (btn) {
    btn.style.transform = 'scale(0.9)';
    setTimeout(() => btn.style.transform = '', 200);
  }
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartCount();
  renderCart();
}

function updateQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(productId);
    return;
  }
  
  saveCart();
  updateCartCount();
  renderCart();
}

function saveCart() {
  localStorage.setItem('lynxCart', JSON.stringify(cart));
}

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'flex' : 'none';
  });
}

function renderCart() {
  const container = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');
  if (!container) return;
  
  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
          <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
        </svg>
        <p>Your cart is empty</p>
      </div>
    `;
    if (totalEl) totalEl.textContent = '$0';
    return;
  }
  
  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-image">
        <img src="${item.image}" alt="${item.name}">
      </div>
      <div class="cart-item-info">
        <p class="cart-item-title">${item.name}</p>
        <p class="cart-item-price">$${item.price}</p>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="updateQty(${item.id}, -1)">−</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
        </div>
        <button class="cart-item-remove" onclick="removeFromCart(${item.id})">Remove</button>
      </div>
    </div>
  `).join('');
  
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  if (totalEl) totalEl.textContent = `$${total.toLocaleString()}`;
}

function checkout() {
  alert('Redirecting to checkout...');
  // In production, redirect to checkout page
}

function whatsappCheckout() {
  if (cart.length === 0) return;
  
  const items = cart.map(item => 
    `• ${item.name} (x${item.qty}) - $${item.price * item.qty}`
  ).join('\n');
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  
  const message = encodeURIComponent(
    `Hi! I'd like to order:\n\n${items}\n\nTotal: $${total}\n\nPlease confirm availability.`
  );
  
  window.open(`https://wa.me/1234567890?text=${message}`, '_blank');
}

// ===== SEARCH =====
function initSearch() {
  const searchBtn = document.getElementById('searchBtn');
  
  // Create search modal
  if (!document.querySelector('.search-modal')) {
    const searchHTML = `
      <div class="search-modal" id="searchModal">
        <div class="search-container">
          <div class="search-input-wrapper">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="8" cy="8" r="6"/><path d="M13 13l5 5"/>
            </svg>
            <input type="text" class="search-input" id="searchInput" placeholder="Search products...">
            <button class="search-close" id="searchClose">&times;</button>
          </div>
          <div class="search-results" id="searchResults"></div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', searchHTML);
  }
  
  searchBtn?.addEventListener('click', () => {
    document.getElementById('searchModal')?.classList.add('active');
    document.getElementById('searchInput')?.focus();
    document.body.style.overflow = 'hidden';
  });
  
  document.getElementById('searchClose')?.addEventListener('click', closeSearch);
  
  document.getElementById('searchInput')?.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    const results = document.getElementById('searchResults');
    
    if (query.length < 2) {
      results.innerHTML = '';
      return;
    }
    
    const matches = products.filter(p => 
      p.name.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query)
    );
    
    results.innerHTML = matches.length ? 
      `<div class="products-grid" style="margin-top:24px">${matches.map(p => createProductCard(p)).join('')}</div>` :
      '<p style="text-align:center;color:var(--text-muted);padding:40px">No products found</p>';
  });
  
  // Close on escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSearch();
  });
}

function closeSearch() {
  document.getElementById('searchModal')?.classList.remove('active');
  document.body.style.overflow = '';
}

// ===== PRODUCT MODAL =====
function initModals() {
  document.getElementById('modalClose')?.addEventListener('click', closeProductModal);
  document.getElementById('modalOverlay')?.addEventListener('click', closeProductModal);
}

function openProductModal(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  const modal = document.getElementById('productModal');
  const stars = '★'.repeat(Math.floor(product.rating)) + (product.rating % 1 >= 0.5 ? '½' : '');
  
  document.getElementById('modalImage').src = product.image;
  document.getElementById('modalImage').alt = product.name;
  document.getElementById('modalTitle').textContent = product.name;
  document.getElementById('modalRating').innerHTML = `
    <span class="stars">${stars}</span>
    <span class="rating-count">(${product.reviews.toLocaleString()} reviews)</span>
  `;
  document.getElementById('modalPrice').innerHTML = `
    <span class="current-price">$${product.price}</span>
    ${product.originalPrice ? `<span class="original-price">$${product.originalPrice}</span>` : ''}
  `;
  document.getElementById('modalDescription').textContent = product.description;
  
  // Colors
  document.getElementById('modalVariants').innerHTML = `
    <h4>Colors</h4>
    <div class="variant-options">
      ${product.colors.map((c, i) => 
        `<button class="variant-btn${i === 0 ? ' active' : ''}">${c}</button>`
      ).join('')}
    </div>
  `;
  
  // Add to cart button
  document.getElementById('modalAddToCart').onclick = () => {
    addToCart(productId);
    closeProductModal();
  };
  
  // WhatsApp button
  document.getElementById('modalWhatsApp').onclick = () => {
    const msg = encodeURIComponent(`Hi! I'm interested in: ${product.name} - $${product.price}`);
    window.open(`https://wa.me/1234567890?text=${msg}`, '_blank');
  };
  
  modal?.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeProductModal() {
  document.getElementById('productModal')?.classList.remove('active');
  document.body.style.overflow = '';
}