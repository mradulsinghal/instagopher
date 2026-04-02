/* =========================================
   INSTAGOPHER — Global App Script
   ========================================= */

// ── Hero Slideshow ───────────────────────────────────
(function initHeroSlider() {
  const slides = document.querySelectorAll('.hs-slide');
  const dots   = document.querySelectorAll('.hs-dot');
  if (!slides.length) return;

  let current = 0;
  let timer   = null;
  const INTERVAL = 4500; // ms between slides

  function goTo(next) {
    if (next === current) return;
    const prev = current;
    current = (next + slides.length) % slides.length;

    // Start crossfade: mark old slide as leaving (fades out on top)
    slides[prev].classList.add('leaving');
    slides[prev].classList.remove('active');

    // Activate new slide
    slides[current].classList.add('active');

    // Clean up leaving class after transition ends
    setTimeout(() => slides[prev].classList.remove('leaving'), 850);

    // Update dots
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startTimer() { timer = setInterval(next, INTERVAL); }
  function stopTimer()  { clearInterval(timer); }

  // Wire arrows
  const prevBtn = document.getElementById('hs-prev');
  const nextBtn = document.getElementById('hs-next');
  if (prevBtn) prevBtn.addEventListener('click', () => { stopTimer(); prev(); startTimer(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { stopTimer(); next(); startTimer(); });

  // Wire dots
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      stopTimer();
      goTo(parseInt(dot.dataset.idx));
      startTimer();
    });
  });

  // Pause on hover
  const slider = document.getElementById('hero');
  if (slider) {
    slider.addEventListener('mouseenter', stopTimer);
    slider.addEventListener('mouseleave', startTimer);
  }

  startTimer();
})();


// ── Cart State ──────────────────────────────────────
let cart = JSON.parse(localStorage.getItem('ig_cart') || '[]');

function saveCart() {
  localStorage.setItem('ig_cart', JSON.stringify(cart));
}

function addToCart(product) {
  const existing = cart.find(i => i.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart();
  renderCart();
  updateCartCount();
  showToast(`✓ ${product.name} added to basket`, 'success');
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  renderCart();
  updateCartCount();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else { saveCart(); renderCart(); updateCartCount(); }
}

function updateCartCount() {
  const total = cart.reduce((s, i) => s + i.qty, 0);
  const badge = document.getElementById('cart-count');
  if (badge) badge.textContent = total;
}

function renderCart() {
  const body = document.getElementById('cart-items');
  const empty = document.getElementById('cart-empty');
  const footer = document.getElementById('cart-footer');
  if (!body) return;

  body.innerHTML = '';

  if (cart.length === 0) {
    empty && (empty.style.display = 'block');
    footer && (footer.style.display = 'none');
    return;
  }

  empty && (empty.style.display = 'none');
  footer && (footer.style.display = 'block');

  let total = 0;
  cart.forEach(item => {
    total += item.price * item.qty;
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <img class="cart-item-img" src="${item.img || 'images/product_avocado_1775075037470.png'}" alt="${item.name}" />
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="changeQty('${item.id}', -1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
        </div>
      </div>
      <span class="cart-item-remove" onclick="removeFromCart('${item.id}')">×</span>
    `;
    body.appendChild(el);
  });

  const totalEl = document.getElementById('cart-total-price');
  if (totalEl) totalEl.textContent = '$' + total.toFixed(2);
}

// ── Cart Sidebar Toggle ──────────────────────────────
function toggleCart() {
  const sidebar = document.getElementById('cart-sidebar');
  const overlay = document.getElementById('cart-overlay');
  if (!sidebar) return;
  const isOpen = sidebar.classList.toggle('open');
  if (overlay) overlay.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

// ── Mobile Menu ───────────────────────────────────────
function toggleMobileMenu() {
  const nav = document.getElementById('nav-links');
  if (!nav) return;
  nav.classList.toggle('mobile-open');
}

// ── Toast Notification ───────────────────────────────
function showToast(msg, type = '') {
  let t = document.querySelector('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.className = 'toast ' + type;
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => t.classList.remove('show'), 2800);
}

// ── Navbar Scroll Effect ──────────────────────────────
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  nav.classList.toggle('scrolled', window.scrollY > 40);
});

// ── Init ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  renderCart();

  // Search bar interaction
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('keypress', e => {
      if (e.key === 'Enter' && searchInput.value.trim()) {
        window.location.href = `groceries.html?q=${encodeURIComponent(searchInput.value.trim())}`;
      }
    });
  }

  // Newsletter
  const newsletterSubmit = document.getElementById('newsletter-submit');
  if (newsletterSubmit) {
    newsletterSubmit.addEventListener('click', () => {
      const email = document.getElementById('newsletter-email');
      if (email && email.value.includes('@')) {
        showToast('🎉 Subscribed! Welcome to InstaGopher.', 'success');
        email.value = '';
      } else {
        showToast('Please enter a valid email.');
      }
    });
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
});
