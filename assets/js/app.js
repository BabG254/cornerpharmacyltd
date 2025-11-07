// Corner Pharmacy — Frontend interactions

const STATE = {
  products: [
    { id: 1, name: 'Paracetamol 500mg (Panadol)', price: 120, category: 'Pain Relief' },
    { id: 2, name: 'Ibuprofen 200mg', price: 180, category: 'Pain Relief' },
    { id: 3, name: 'Amoxicillin 500mg', price: 650, category: 'Antibiotics', rx: true },
    { id: 4, name: 'Cough Syrup (Adult)', price: 420, category: 'Pain Relief' },
    { id: 5, name: 'Vitamin C 1000mg', price: 350, category: 'Supplements' },
    { id: 6, name: 'Zinc Supplements', price: 320, category: 'Supplements' },
    { id: 7, name: 'ORS Sachets', price: 260, category: 'Baby Care' },
    { id: 8, name: 'Baby Diapers (S)', price: 950, category: 'Baby Care' },
    { id: 9, name: 'Cetirizine 10mg', price: 220, category: 'Pain Relief' },
    { id: 10, name: 'Azithromycin 500mg', price: 820, category: 'Antibiotics', rx: true },
    { id: 11, name: 'Multivitamin', price: 480, category: 'Supplements' },
    { id: 12, name: 'Baby Wipes', price: 300, category: 'Baby Care' },
    { id: 13, name: 'Amoxiclav 625mg', price: 980, category: 'Antibiotics', rx: true },
    { id: 14, name: 'Diclofenac Gel', price: 260, category: 'Pain Relief' },
    { id: 15, name: 'Omeprazole 20mg', price: 300, category: 'Pain Relief' },
    { id: 16, name: 'ORS Zinc Pack', price: 520, category: 'Baby Care' },
    { id: 17, name: 'Vitamin D3 1000IU', price: 400, category: 'Supplements' },
    { id: 18, name: 'Ferrous Sulphate', price: 290, category: 'Supplements' },
    { id: 19, name: 'Amoxicillin Syrup', price: 560, category: 'Antibiotics', rx: true },
    { id: 20, name: 'Paracetamol Syrup (Baby)', price: 330, category: 'Baby Care' },
  ],
};

const phoneWa = '254721868932';

function waLink(message) {
  const text = encodeURIComponent(message);
  return `https://wa.me/${phoneWa}?text=${text}`;
}

function renderProducts(list) {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  grid.innerHTML = '';
  if (!list.length) {
    grid.innerHTML = `<p style="grid-column:1/-1;color:#5b6b8b">No products match your search.</p>`;
    return;
  }
  for (const p of list) {
    const card = document.createElement('article');
    card.className = 'product';
    const rxBadge = p.rx ? ' • Rx' : '';
    card.innerHTML = `
      <div class="product-thumb">${p.category}</div>
      <div class="name">${p.name}${rxBadge}</div>
      <div class="price">KES ${p.price.toLocaleString()}</div>
      <div class="actions">
        <button class="btn btn-outline" data-action="order" data-id="${p.id}">Order on WhatsApp</button>
        <button class="btn btn-ghost" data-action="qty" data-id="${p.id}">Qty</button>
      </div>
    `;
    grid.appendChild(card);
  }
}

function filterProducts() {
  const q = document.getElementById('search').value.toLowerCase();
  const cat = document.getElementById('category').value;
  const list = STATE.products.filter(p => {
    const matchQ = !q || p.name.toLowerCase().includes(q);
    const matchC = cat === 'all' || p.category === cat;
    return matchQ && matchC;
  });
  renderProducts(list);
}

function initFilters() {
  const search = document.getElementById('search');
  const category = document.getElementById('category');
  const clear = document.getElementById('clearFilters');
  search.addEventListener('input', filterProducts);
  category.addEventListener('change', filterProducts);
  clear.addEventListener('click', () => {
    search.value = '';
    category.value = 'all';
    filterProducts();
  });
}

function initOrderHandlers() {
  const grid = document.getElementById('productGrid');
  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const product = STATE.products.find(p => p.id === id);
    if (!product) return;
    if (btn.dataset.action === 'order') {
      const url = waLink(`I'd like to order: ${product.name} (KES ${product.price}).` + (product.rx ? '%20I%20have%20a%20prescription.' : ''));
      window.open(url, '_blank');
    } else if (btn.dataset.action === 'qty') {
      const qty = prompt('Enter quantity:', '1');
      if (!qty) return;
      const url = waLink(`I'd like to order: ${product.name} x${qty} (KES ${product.price}).` + (product.rx ? '%20I%20have%20a%20prescription.' : ''));
      window.open(url, '_blank');
    }
  });
}

function initPopular() {
  const scroller = document.getElementById('popularScroller');
  if (!scroller) return;
  const picks = STATE.products.slice(0, 8);
  for (const p of picks) {
    const card = document.createElement('article');
    card.className = 'pop-card';
    const rx = p.rx ? '<span class="pill">Rx</span>' : `<span class="pill">${p.category}</span>`;
    card.innerHTML = `
      <div class="pop-thumb">${p.category}</div>
      <div class="pop-name">${p.name}</div>
      <div class="pop-meta">
        <div class="pop-price">KES ${p.price.toLocaleString()}</div>
        ${rx}
      </div>
      <a class="btn btn-outline" target="_blank" rel="noopener" href="${waLink(`I'd like to order: ${p.name} (KES ${p.price}).`) }">Order</a>
    `;
    scroller.appendChild(card);
  }
  const prev = document.getElementById('popPrev');
  const next = document.getElementById('popNext');
  const step = 240;
  prev && prev.addEventListener('click', () => scroller.scrollBy({ left: -step, behavior: 'smooth' }));
  next && next.addEventListener('click', () => scroller.scrollBy({ left: step, behavior: 'smooth' }));
}

// Upload Prescription
function initUpload() {
  const dz = document.getElementById('dropzone');
  const input = document.getElementById('fileInput');
  const resultEl = document.getElementById('uploadResult');
  const waRef = document.getElementById('whatsappWithRef');
  if (!dz || !input || !resultEl || !waRef) return;

  function onFiles(files) {
    const file = files && files[0];
    if (!file) return;
    const okTypes = ['application/pdf','image/jpeg','image/png'];
    if (!okTypes.includes(file.type)) {
      resultEl.textContent = 'Unsupported file type. Please upload PDF, JPG, or PNG.';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      resultEl.textContent = 'File too large. Please keep under 5MB.';
      return;
    }
    const ref = `RX-${Date.now().toString().slice(-7)}`;
    resultEl.textContent = `Prescription ready (not sent yet). Reference: ${ref}. Please attach the file in WhatsApp after clicking chat.`;
    waRef.href = waLink(`I have a prescription (Ref ${ref}). Please assist.`);
  }

  dz.addEventListener('click', () => input.click());
  dz.addEventListener('keydown', (e) => {(e.key === 'Enter' || e.key === ' ') && input.click();});
  input.addEventListener('change', (e) => onFiles(e.target.files));

  dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('drag'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('drag'));
  dz.addEventListener('drop', (e) => { e.preventDefault(); dz.classList.remove('drag'); onFiles(e.dataTransfer.files); });
}

function initAnimateOnScroll() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('in');
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.card, .product, .hours-row, .staff-img, .staff-photo').forEach(el => {
    el.classList.add('reveal');
    obs.observe(el);
  });
}

// reveal animation CSS injection (tiny)
const style = document.createElement('style');
style.textContent = `.reveal{opacity:.0;transform:translateY(8px);transition:opacity .5s ease,transform .5s ease}.reveal.in{opacity:1;transform:none}`;
document.head.appendChild(style);

// Init
document.addEventListener('DOMContentLoaded', () => {
  renderProducts(STATE.products);
  initFilters();
  initOrderHandlers();
  initPopular();
  initUpload();
  initAnimateOnScroll();
  initMobileMenu();
});

// Mobile Menu
function initMobileMenu() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('mobileMenu');
  const panel = menu ? menu.querySelector('.mobile-menu-inner') : null;
  const main = document.querySelector('main');
  const footer = document.querySelector('footer.site-footer');
  if (!toggle || !menu) return;
  let lastFocused;
  function open() {
    menu.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    lastFocused = document.activeElement;
    panel && panel.focus();
    trapFocus();
    // Inert the background for screen readers and clicks
    if (main) { main.setAttribute('aria-hidden', 'true'); main.setAttribute('inert', ''); }
    if (footer) { footer.setAttribute('aria-hidden', 'true'); footer.setAttribute('inert', ''); }
  }
  function close() {
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    releaseTrap();
    lastFocused && lastFocused.focus();
    if (main) { main.removeAttribute('aria-hidden'); main.removeAttribute('inert'); }
    if (footer) { footer.removeAttribute('aria-hidden'); footer.removeAttribute('inert'); }
  }
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    expanded ? close() : open();
  });
  menu.addEventListener('click', (e) => {
    if (e.target === menu) close();
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  // Close menu if resizing to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 981 && toggle.getAttribute('aria-expanded') === 'true') {
      close();
    }
  });

  // Simple focus trap inside mobile menu
  function trapFocus() {
    const focusables = panel.querySelectorAll('a, button');
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    function handler(e) {
      if (e.key !== 'Tab') return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    panel.addEventListener('keydown', handler);
    panel._trapHandler = handler;
  }
  function releaseTrap() {
    if (panel && panel._trapHandler) {
      panel.removeEventListener('keydown', panel._trapHandler);
      delete panel._trapHandler;
    }
  }
}
