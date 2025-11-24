// ===== ADMIN DASHBOARD HANDLER =====

let adminProducts = [...products]; // Clone from products.js
let currentEditId = null;

document.addEventListener('DOMContentLoaded', () => {
  checkAdminAuth();
  initAdmin();
  loadDashboard();
  loadProductsTable();
  loadOrdersTable();
  loadCustomersTable();
});

function checkAdminAuth() {
  const isAdmin = localStorage.getItem('lynxAdminAuth');
  if (!isAdmin) {
    const password = prompt('Enter admin password:');
    if (password === 'admin123') {
      localStorage.setItem('lynxAdminAuth', 'true');
    } else {
      alert('Access denied!');
      window.location.href = 'index.html';
    }
  }
}

function logout() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('lynxAdminAuth');
    window.location.href = 'index.html';
  }
}

function initAdmin() {
  // Theme toggle
  const toggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('lynxTheme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  toggle?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('lynxTheme', next);
  });

  // Product form submission
  document.getElementById('productForm')?.addEventListener('submit', handleProductSubmit);

  // Search filters
  document.getElementById('productSearch')?.addEventListener('input', filterProducts);
  document.getElementById('categoryFilter')?.addEventListener('change', filterProducts);
}

function showSection(sectionId) {
  // Hide all sections
  document.querySelectorAll('.admin-section').forEach(section => {
    section.classList.remove('active');
  });
  
  // Show target section
  document.getElementById(sectionId)?.classList.add('active');
  
  // Update nav links
  document.querySelectorAll('.admin-nav-link').forEach(link => {
    link.classList.remove('active');
  });
  event.target.closest('.admin-nav-link')?.classList.add('active');

  // Load section data
  switch(sectionId) {
    case 'dashboard':
      loadDashboard();
      break;
    case 'products':
      loadProductsTable();
      break;
    case 'orders':
      loadOrdersTable();
      break;
    case 'customers':
      loadCustomersTable();
      break;
  }
}

function loadDashboard() {
  loadRecentOrders();
  loadPopularProducts();
}

function loadRecentOrders() {
  const container = document.getElementById('recentOrders');
  if (!container) return;

  const orders = JSON.parse(localStorage.getItem('lynxOrders') || '[]');
  const recent = orders.slice(-5).reverse();

  if (recent.length === 0) {
    container.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:40px;color:var(--text-muted)">No orders yet</td></tr>';
    return;
  }

  container.innerHTML = recent.map(order => `
    <tr>
      <td>${order.orderNumber}</td>
      <td>${order.shipping.firstName} ${order.shipping.lastName}</td>
      <td>${order.items.length} item${order.items.length > 1 ? 's' : ''}</td>
      <td>$${order.total.toFixed(2)}</td>
      <td><span class="status-badge status-${order.status}">${order.status}</span></td>
    </tr>
  `).join('');
}

function loadPopularProducts() {
  const container = document.getElementById('popularProducts');
  if (!container) return;

  const popular = products.filter(p => p.badges.includes('popular')).slice(0, 5);

  container.innerHTML = popular.map(product => `
    <div class="popular-product-item">
      <img src="${product.image}" alt="${product.name}">
      <div class="popular-product-info">
        <h4>${product.name}</h4>
        <p>$${product.price} • ${product.reviews} reviews</p>
      </div>
    </div>
  `).join('');
}

function loadProductsTable() {
  const container = document.getElementById('productsTable');
  if (!container) return;

  // Load from localStorage if exists, otherwise use default
  const storedProducts = localStorage.getItem('lynxAdminProducts');
  if (storedProducts) {
    adminProducts = JSON.parse(storedProducts);
  }

  renderProductsTable(adminProducts);
}

function renderProductsTable(productsList) {
  const container = document.getElementById('productsTable');
  if (!container) return;

  container.innerHTML = productsList.map(product => `
    <tr>
      <td>
        <img src="${product.image}" alt="${product.name}" style="width:50px;height:50px;object-fit:cover;border-radius:8px">
      </td>
      <td>${product.name}</td>
      <td><span class="category-tag">${product.category}</span></td>
      <td>$${product.price}</td>
      <td>${Math.floor(Math.random() * 100) + 50}</td>
      <td><span class="status-badge status-active">Active</span></td>
      <td>
        <button class="btn-icon" onclick="editProduct(${product.id})" title="Edit">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M13 2l3 3L6 15H3v-3L13 2z"/>
          </svg>
        </button>
        <button class="btn-icon btn-icon-danger" onclick="deleteProduct(${product.id})" title="Delete">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M2 5h14M6 5V3a1 1 0 011-1h4a1 1 0 011 1v2m2 0v10a2 2 0 01-2 2H6a2 2 0 01-2-2V5h10z"/>
          </svg>
        </button>
      </td>
    </tr>
  `).join('');
}

function filterProducts() {
  const search = document.getElementById('productSearch')?.value.toLowerCase() || '';
  const category = document.getElementById('categoryFilter')?.value || '';

  const filtered = adminProducts.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(search) || 
                         product.description.toLowerCase().includes(search);
    const matchesCategory = !category || product.category === category;
    return matchesSearch && matchesCategory;
  });

  renderProductsTable(filtered);
}

function openAddProductModal() {
  currentEditId = null;
  document.getElementById('modalTitle').textContent = 'Add New Product';
  document.getElementById('productForm').reset();
  document.getElementById('productModal').classList.add('active');
}

function closeProductModal() {
  document.getElementById('productModal').classList.remove('active');
  currentEditId = null;
}

function editProduct(id) {
  const product = adminProducts.find(p => p.id === id);
  if (!product) return;

  currentEditId = id;
  document.getElementById('modalTitle').textContent = 'Edit Product';
  
  // Populate form
  document.getElementById('productId').value = product.id;
  document.getElementById('productName').value = product.name;
  document.getElementById('productCategory').value = product.category;
  document.getElementById('productPrice').value = product.price;
  document.getElementById('productOriginalPrice').value = product.originalPrice || '';
  document.getElementById('productRating').value = product.rating;
  document.getElementById('productDescription').value = product.description;
  document.getElementById('productImage').value = product.image;
  document.getElementById('productFeatures').value = product.features?.join(', ') || '';
  document.getElementById('productColors').value = product.colors?.join(', ') || '';

  // Set checkboxes
  product.compatibility?.forEach(c => {
    const cb = document.querySelector(`input[name="compatibility"][value="${c}"]`);
    if (cb) cb.checked = true;
  });

  product.type?.forEach(t => {
    const cb = document.querySelector(`input[name="type"][value="${t}"]`);
    if (cb) cb.checked = true;
  });

  product.badges?.forEach(b => {
    const cb = document.querySelector(`input[name="badges"][value="${b}"]`);
    if (cb) cb.checked = true;
  });

  document.getElementById('productModal').classList.add('active');
}

function handleProductSubmit(e) {
  e.preventDefault();

  // Get form values
  const formData = {
    id: currentEditId || Date.now(),
    name: document.getElementById('productName').value,
    category: document.getElementById('productCategory').value,
    price: parseFloat(document.getElementById('productPrice').value),
    originalPrice: parseFloat(document.getElementById('productOriginalPrice').value) || null,
    rating: parseFloat(document.getElementById('productRating').value),
    reviews: currentEditId ? adminProducts.find(p => p.id === currentEditId)?.reviews || 0 : 0,
    description: document.getElementById('productDescription').value,
    image: document.getElementById('productImage').value,
    features: document.getElementById('productFeatures').value.split(',').map(f => f.trim()).filter(f => f),
    colors: document.getElementById('productColors').value.split(',').map(c => c.trim()).filter(c => c),
    compatibility: Array.from(document.querySelectorAll('input[name="compatibility"]:checked')).map(cb => cb.value),
    type: Array.from(document.querySelectorAll('input[name="type"]:checked')).map(cb => cb.value),
    badges: Array.from(document.querySelectorAll('input[name="badges"]:checked')).map(cb => cb.value)
  };

  if (currentEditId) {
    // Update existing product
    const index = adminProducts.findIndex(p => p.id === currentEditId);
    if (index !== -1) {
      adminProducts[index] = formData;
    }
  } else {
    // Add new product
    adminProducts.push(formData);
  }

  // Save to localStorage
  localStorage.setItem('lynxAdminProducts', JSON.stringify(adminProducts));
  
  // Also update main products array
  products = [...adminProducts];
  localStorage.setItem('lynxProducts', JSON.stringify(products));

  // Refresh table
  loadProductsTable();
  
  // Close modal
  closeProductModal();
  
  // Show success message
  alert(currentEditId ? 'Product updated successfully!' : 'Product added successfully!');
}

function deleteProduct(id) {
  if (!confirm('Are you sure you want to delete this product?')) return;

  adminProducts = adminProducts.filter(p => p.id !== id);
  localStorage.setItem('lynxAdminProducts', JSON.stringify(adminProducts));
  
  // Update main products
  products = [...adminProducts];
  localStorage.setItem('lynxProducts', JSON.stringify(products));

  loadProductsTable();
  alert('Product deleted successfully!');
}

function loadOrdersTable() {
  const container = document.getElementById('ordersTable');
  if (!container) return;

  const orders = JSON.parse(localStorage.getItem('lynxOrders') || '[]').reverse();

  if (orders.length === 0) {
    container.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--text-muted)">No orders yet</td></tr>';
    return;
  }

  container.innerHTML = orders.map(order => `
    <tr>
      <td>${order.orderNumber}</td>
      <td>${new Date(order.date).toLocaleDateString()}</td>
      <td>${order.shipping.firstName} ${order.shipping.lastName}</td>
      <td>${order.items.length} item${order.items.length > 1 ? 's' : ''}</td>
      <td>$${order.total.toFixed(2)}</td>
      <td>
        <select class="status-select" onchange="updateOrderStatus('${order.orderNumber}', this.value)">
          <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
          <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
          <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
          <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
        </select>
      </td>
      <td>
        <button class="btn-icon" onclick="viewOrder('${order.orderNumber}')" title="View">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M1 9s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6z"/>
            <circle cx="9" cy="9" r="2"/>
          </svg>
        </button>
      </td>
    </tr>
  `).join('');
}

function updateOrderStatus(orderNumber, status) {
  const orders = JSON.parse(localStorage.getItem('lynxOrders') || '[]');
  const order = orders.find(o => o.orderNumber === orderNumber);
  if (order) {
    order.status = status;
    localStorage.setItem('lynxOrders', JSON.stringify(orders));
    alert('Order status updated!');
  }
}

function viewOrder(orderNumber) {
  const orders = JSON.parse(localStorage.getItem('lynxOrders') || '[]');
  const order = orders.find(o => o.orderNumber === orderNumber);
  if (order) {
    alert(`Order Details:\n\n${JSON.stringify(order, null, 2)}`);
    // In production, open a detailed order view modal
  }
}

function loadCustomersTable() {
  const container = document.getElementById('customersTable');
  if (!container) return;

  // Generate sample customer data from orders
  const orders = JSON.parse(localStorage.getItem('lynxOrders') || '[]');
  const customersMap = new Map();

  orders.forEach(order => {
    const email = order.shipping.email;
    if (!customersMap.has(email)) {
      customersMap.set(email, {
        name: `${order.shipping.firstName} ${order.shipping.lastName}`,
        email: email,
        orders: 0,
        totalSpent: 0,
        joined: order.date
      });
    }
    const customer = customersMap.get(email);
    customer.orders++;
    customer.totalSpent += order.total;
  });

  const customers = Array.from(customersMap.values());

  if (customers.length === 0) {
    container.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:40px;color:var(--text-muted)">No customers yet</td></tr>';
    return;
  }

  container.innerHTML = customers.map(customer => `
    <tr>
      <td>${customer.name}</td>
      <td>${customer.email}</td>
      <td>${customer.orders}</td>
      <td>$${customer.totalSpent.toFixed(2)}</td>
      <td>${new Date(customer.joined).toLocaleDateString()}</td>
      <td>
        <button class="btn-icon" onclick="viewCustomer('${customer.email}')" title="View">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M1 9s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6z"/>
            <circle cx="9" cy="9" r="2"/>
          </svg>
        </button>
      </td>
    </tr>
  `).join('');
}

function viewCustomer(email) {
  alert(`View customer details for: ${email}`);
  // In production, open a detailed customer view modal
}