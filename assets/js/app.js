/* ==========================================================================
   Dinners Pizza — aplicação do cardápio (PWA)
   ========================================================================== */
(function () {
  'use strict';

  const CATEGORIES = window.MENU_CATEGORIES || [];
  const PRODUCTS = window.MENU_PRODUCTS || [];
  const HERO_SLIDES = window.HERO_SLIDES || [];
  const DEFAULT_PRODUCTS = JSON.parse(JSON.stringify(PRODUCTS));
  const STORAGE_KEY = 'dinners.cardapio.v1';
  const MENU_STORAGE_KEY = 'dinners.cardapio.menu.v1';
  const DEV_PASSWORD_SHA256 = 'c830962e51e901ecbc4620f1b1ba14081d2f14bd1056b5cd455ab516efcd91a2';
  const DEV_PASSWORD_FNV = '7b8fd597';
  const COUPON_CODE = 'DINNERS10';
  const FREE_DELIVERY_MIN = 120;
  const DELIVERY_FEE = 7.9;
  const MAX_EXTRAS = 3;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const ING_LABELS = {
    tomato: 'Tomate italiano', basil: 'Manjericão fresco', cheese: 'Queijo artesanal', lemon: 'Limão-siciliano',
    orange: 'Laranja doce', garlic: 'Alho dourado', chili: 'Pimenta calabresa', mushroom: 'Cogumelos',
    olive: 'Azeite e olivas', coffee: 'Café especial', strawberry: 'Frutas vermelhas', chocolate: 'Chocolate',
    wheat: 'Trigo'
  };

  const ICONS = {
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m0 0-5.5-5.5M19 12l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5c-4.8-3.3-8.2-6.2-8.2-10.1A4.6 4.6 0 0 1 12 7.4a4.6 4.6 0 0 1 8.2 3c0 3.9-3.4 6.8-8.2 10.1Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.3 4.3L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 7h15M9.5 7V5.6c0-.6.5-1.1 1.1-1.1h2.8c.6 0 1.1.5 1.1 1.1V7m3.2 0-.7 11.1a1.8 1.8 0 0 1-1.8 1.7H8.8A1.8 1.8 0 0 1 7 18.1L6.3 7M10 11v5M14 11v5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.5V12l3.2 1.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    users: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.5" r="3.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3.2 19c.5-3.4 2.7-5.3 5.8-5.3s5.3 1.9 5.8 5.3M15.5 5.7a3 3 0 0 1 0 5.7M17.4 13.9c2 .4 3.3 2 3.7 4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v5.2M12 7.6v.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 19 6v5.4c0 4.3-2.9 7.5-7 9.4-4.1-1.9-7-5.1-7-9.4V6l7-2.8Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m9 12 2.1 2.1 4-4.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8.5h13l-1 11.2a1.6 1.6 0 0 1-1.6 1.3H8.1a1.6 1.6 0 0 1-1.6-1.3L5.5 8.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    moped: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 15.5V8.2A1.7 1.7 0 0 1 5.2 6.5h8.1v8.4M13.3 9.5h3.8l3.4 3.3v2.7M5.5 18.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm11.5 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    store: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5 5.6 5h12.8L20 9.5M4 9.5c0 1.4 1.1 2.5 2.5 2.5S9 10.9 9 9.5c0 1.4 1.1 2.5 2.5 2.5S14 10.9 14 9.5c0 1.4 1.1 2.5 2.5 2.5S19 10.9 19 9.5M5.2 12v7.2h13.6V12M10 19.2v-4.5h4v4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="10" r="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20c-4-3-7-6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 4-3 7-7 10Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 20V10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
  };

  const CAT_ICONS = {
    sparkle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3.5c.7 4.6 2.7 6.6 7.3 7.3-4.6.7-6.6 2.7-7.3 7.3-.7-4.6-2.7-6.6-7.3-7.3 4.6-.7 6.6-2.7 7.3-7.3Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M18.5 15.5c.3 1.7.9 2.3 2.5 2.5-1.6.3-2.2.9-2.5 2.5-.3-1.6-.9-2.2-2.5-2.5 1.6-.2 2.2-.8 2.5-2.5Z" fill="currentColor"/></svg>',
    pizza: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c4.4 0 8.3 2.5 8.5 5.4L12 20.5 3.5 8.9C3.7 6 7.6 3.5 12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M4.5 8.7c4.6 1.8 10.4 1.8 15 0" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="10" cy="11.8" r="1.1" fill="currentColor"/><circle cx="14.2" cy="12.4" r="1.1" fill="currentColor"/><circle cx="12" cy="16" r="1.1" fill="currentColor"/></svg>',
    pasta: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16c0 4.4-3.6 8-8 8s-8-3.6-8-8ZM9 20h6M8 12c0-3 1-5 2.6-6.8M12 12c0-4 .8-6.4 2.3-8M16 12c0-2.6-.2-4.6-.9-6.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bread: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5C4 7.9 7.6 5 12 5s8 2.9 8 6.5c0 1-.7 1.7-1.7 1.7H5.7c-1 0-1.7-.7-1.7-1.7ZM6.5 13.2V18a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-4.8M8.4 8.6l1.7 1.9M12 7.6l1.7 1.9M15.4 8.6l1.6 1.9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19c0-8 4.8-13.2 14-14 .5 9.2-4.6 14-14 14Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M5 19c3.3-4.5 6.7-7.8 10.2-10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    cake: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20h14M6 20v-7.2c0-.9.7-1.6 1.6-1.6h8.8c.9 0 1.6.7 1.6 1.6V20M6 15.2c1.5 1 2.7 1 4.2 0s2.7-1 3.6 0 2.7 1 4.2 0M12 11.2V8.8M12 6.8V5.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="4" r="1.3" fill="currentColor"/></svg>',
    cup: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.2 7.5h11.6L16.7 20a1.4 1.4 0 0 1-1.4 1.2H8.7A1.4 1.4 0 0 1 7.3 20L6.2 7.5ZM8 4.5h8M12 4.5v3M8.2 13.4c2.4-1.7 5.2-1.7 7.6 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  const state = {
    cart: [],
    favorites: [],
    coupon: null,
    fulfillment: 'delivery',
    lastOrder: null,
    installed: false,
    category: 'destaques',
    query: '',
    favOnly: false,
    heroIndex: 0,
    modal: null,
    checkout: null
  };

  let couponMsg = null;
  let couponDraft = '';
  let toastTimer = null;
  let heroSwitchTimer = null;
  let heroAutoTimer = null;
  let deferredPrompt = null;
  let checkoutSending = false;
  let checkoutTimer = null;
  let emptyMode = 'default';
  let adminUnlocked = false;
  let adminView = 'gate';
  let adminDraft = null;
  let adminQuery = '';
  let adminConfirmDelete = null;
  let adminConfirmRestore = false;
  const focusReturn = { product: null, cart: null, install: null, checkout: null, admin: null };

  /* ───────── Utilidades ───────── */
  function money(value, opts = {}) {
    const n = Math.round((Number(value) + Number.EPSILON) * 100) / 100;
    const isInt = Math.abs(n - Math.round(n)) < 0.005;
    const digits = opts.alwaysCents ? 2 : (isInt ? 0 : 2);
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: digits, maximumFractionDigits: 2 }).format(n).replace(/\u00a0/g, ' ');
  }
  function round2(n) { return Math.round((Number(n) + Number.EPSILON) * 100) / 100; }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
  function normalize(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }
  function onlyDigits(value) { return String(value || '').replace(/\D+/g, ''); }
  function formatPhone(value) {
    const d = onlyDigits(value).slice(0, 11);
    if (d.length <= 2) return d.length ? `(${d}` : '';
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }
  function formatCEP(value) {
    const d = onlyDigits(value).slice(0, 8);
    return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
  }
  function prefersReducedMotion() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function productById(id) { return PRODUCTS.find((p) => p.id === id) || null; }
  function categoryById(id) { return CATEGORIES.find((c) => c.id === id) || CATEGORIES[0]; }
  function productTint(product) {
    const cat = categoryById(product.category);
    return { a: cat.tintA || '#F4C8B6', b: cat.tintB || '#FAE2D6', word: cat.cardWord || 'casa' };
  }
  function productImage(product) {
    if (product.image) return product.image;
    if (DEFAULT_PRODUCTS.some((p) => p.id === product.id)) return `assets/img/${product.id}.webp`;
    return 'assets/img/pizza-margherita.webp';
  }
  function basePrice(product) { return product.sizes && product.sizes.length ? product.sizes[0].price : product.price; }
  function hashCode(str) { let h = 0; for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0; return Math.abs(h); }
  function parseMoneyBR(value) {
    const cleaned = String(value || '').replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.');
    const n = Number(cleaned);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.cart)) {
        state.cart = saved.cart.filter((item) => item && item.key && Array.isArray(item.extras) && Number(item.qty) > 0 && productById(item.id)).map((item) => ({
          key: String(item.key), id: item.id, sizeId: item.sizeId || null, sizeLabel: item.sizeLabel || '',
          extras: item.extras.map((e) => ({ id: e.id, label: e.label, price: Number(e.price) || 0 })),
          note: typeof item.note === 'string' ? item.note : '', unitPrice: Number(item.unitPrice) || 0, qty: Math.max(1, Math.min(30, Math.round(Number(item.qty))))
        }));
      }
      if (Array.isArray(saved.favorites)) {
        state.favorites = saved.favorites.filter((id) => PRODUCTS.some((p) => p.id === id));
      }
      state.coupon = saved.coupon === COUPON_CODE ? COUPON_CODE : null;
      state.fulfillment = saved.fulfillment === 'pickup' ? 'pickup' : 'delivery';
      state.lastOrder = saved.lastOrder && saved.lastOrder.code ? saved.lastOrder : null;
      state.installed = Boolean(saved.installed);
    } catch (err) { /* armazenamento indisponível: segue com estado limpo */ }
  }
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        cart: state.cart, favorites: state.favorites, coupon: state.coupon,
        fulfillment: state.fulfillment, lastOrder: state.lastOrder, installed: state.installed
      }));
    } catch (err) { /* modo privado / cota: ignora */ }
  }

  /* ───────── Toast ───────── */
  function showToast(message, options = {}) {
    const toast = $('#toast');
    const text = $('#toast-text');
    const action = $('#toast-action');
    if (!toast || !text || !action) return;
    clearTimeout(toastTimer);
    text.textContent = message;
    if (options.actionLabel && typeof options.onAction === 'function') {
      action.hidden = false;
      action.textContent = options.actionLabel;
      action.onclick = () => { hideToast(); options.onAction(); };
    } else {
      action.hidden = true;
      action.onclick = null;
    }
    toast.classList.add('is-visible');
    toastTimer = setTimeout(hideToast, options.duration || 3600);
  }
  function hideToast() {
    clearTimeout(toastTimer);
    const toast = $('#toast');
    if (toast) toast.classList.remove('is-visible');
  }

  /* ───────── Camadas e foco ───────── */
  function isOpen(id) { const el = $('#' + id); return Boolean(el && el.classList.contains('is-open')); }
  function updateScrollLock() {
    const anyOpen = isOpen('product-modal') || isOpen('cart-layer') || isOpen('checkout-layer') || isOpen('install-modal') || isOpen('admin-layer');
    document.body.classList.toggle('no-scroll', anyOpen);
  }
  function getFocusable(root) {
    return $$('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])', root)
      .filter((el) => el.getClientRects().length > 0 && el.getAttribute('aria-hidden') !== 'true');
  }
  function focusFirst(root) {
    const first = getFocusable(root)[0];
    (first || root).focus({ preventScroll: true });
  }
  function restoreFocus(key) {
    const el = focusReturn[key];
    focusReturn[key] = null;
    if (el && document.contains(el) && typeof el.focus === 'function' && el.getClientRects().length > 0) {
      el.focus({ preventScroll: true });
    }
  }

  /* ───────── Categorias e cardápio ───────── */
  function categoryCount(id) {
    if (id === 'destaques') return PRODUCTS.filter((p) => p.featured).length;
    return PRODUCTS.filter((p) => p.category === id).length;
  }
  function renderCategories() {
    const rail = $('#category-list');
    const chips = $('#mobile-chips');
    const activeId = state.favOnly ? null : state.category;
    const railHtml = CATEGORIES.map((cat) => `
      <button class="cat-btn ${activeId === cat.id ? 'is-active' : ''}" type="button" data-category="${cat.id}" aria-pressed="${activeId === cat.id}">
        <span class="cat-icon">${CAT_ICONS[cat.icon] || CAT_ICONS.sparkle}</span>
        <span class="cat-label">${esc(cat.label)}</span>
        <span class="cat-count">${categoryCount(cat.id)}</span>
      </button>`).join('');
    if (rail) rail.innerHTML = railHtml;
    if (chips) chips.innerHTML = CATEGORIES.map((cat) => `
      <button class="chip ${activeId === cat.id ? 'is-active' : ''}" type="button" data-category="${cat.id}" aria-pressed="${activeId === cat.id}">
        ${CAT_ICONS[cat.icon] || CAT_ICONS.sparkle}
        ${esc(cat.label)}
      </button>`).join('');
  }
  function searchBlob(product) {
    const cat = categoryById(product.category);
    const ing = (product.ingredients || []).map((i) => ING_LABELS[i] || i).join(' ');
    return normalize([product.name, product.description, product.summary, product.itemLabel, cat.label, ing].join(' '));
  }
  function visibleProducts() {
    let list;
    const q = normalize(state.query);
    if (state.favOnly) {
      list = PRODUCTS.filter((p) => state.favorites.includes(p.id));
    } else if (q) {
      list = PRODUCTS.slice();
    } else if (state.category === 'destaques') {
      list = PRODUCTS.filter((p) => p.featured);
    } else {
      list = PRODUCTS.filter((p) => p.category === state.category);
    }
    if (q) {
      const terms = q.split(/\s+/).filter(Boolean);
      list = list.filter((p) => { const blob = searchBlob(p); return terms.every((t) => blob.includes(t)); });
    }
    return list;
  }
  function badgeMarkup(product) {
    if (!product.badge) return '';
    return `<span class="badge badge-${product.badgeTone || 'green'}">${esc(product.badge)}</span>`;
  }
  function cardMarkup(product, index) {
    const tint = productTint(product);
    const fav = state.favorites.includes(product.id);
    const ingMarkup = (product.ingredients || []).slice(0, 3).map((ing) => `<span class="ing-mini" aria-hidden="true"><svg viewBox="0 0 100 100"><use href="#ing-${ing}"></use></svg></span>`).join('');
    return `
      <article class="product-card" style="--tint-a:${tint.a};--tint-b:${tint.b};animation-delay:${Math.min(index * 55, 330)}ms" data-card="${product.id}">
        <div class="product-media">
          <span class="media-word" aria-hidden="true">${esc(tint.word)}</span>
          <img src="${productImage(product)}" alt="${esc(product.name)}" width="820" height="820" loading="${index < 2 ? 'eager' : 'lazy'}" decoding="async">
          ${badgeMarkup(product)}
          <button class="icon-btn fav-btn ${fav ? 'is-fav' : ''}" type="button" data-fav="${product.id}" aria-pressed="${fav}" aria-label="${fav ? 'Remover' : 'Adicionar'} ${esc(product.name)} ${fav ? 'dos' : 'aos'} favoritos">${ICONS.heart}</button>
          <button class="media-open" type="button" data-open-product="${product.id}" aria-label="Ver e personalizar ${esc(product.name)}"></button>
        </div>
        <div class="product-body">
          <span class="product-cat">${esc(product.itemLabel)}</span>
          <h3 class="product-title"><button class="title-btn" type="button" data-open-product="${product.id}">${esc(product.name)}</button></h3>
          <p class="product-desc">${esc(product.description)}</p>
          <div class="product-ings">
            <span class="ing-mini-row" aria-hidden="true">${ingMarkup}</span>
            <span class="ing-summary">${esc(product.summary)}</span>
          </div>
          <div class="card-footer">
            <div class="price"><small>${product.sizes && product.sizes.length > 1 ? 'a partir de' : 'por'}</small><strong>${money(basePrice(product))}</strong></div>
            <button class="quick-add" type="button" data-quick-add="${product.id}" aria-label="Adicionar ${esc(product.name)} à sacola">${ICONS.plus}</button>
          </div>
        </div>
      </article>`;
  }
  function renderMenu() {
    const list = visibleProducts();
    const grid = $('#product-grid');
    const empty = $('#empty-state');
    const query = state.query.trim();
    renderCategories();

    let heading;
    if (query) heading = state.favOnly ? 'Busca nos favoritos' : 'Resultados da busca';
    else if (state.favOnly) heading = 'Seus favoritos';
    else heading = categoryById(state.category).heading;
    $('#category-heading').textContent = heading;

    const count = list.length;
    let countText;
    if (query) countText = `${count} ${count === 1 ? 'resultado' : 'resultados'}`;
    else countText = `${count} ${count === 1 ? 'prato' : 'pratos'}`;
    if (!query && !state.favOnly) countText += ` · ${categoryById(state.category).caption}`;
    $('#result-count').textContent = countText;

    const searchInput = $('#menu-search');
    if (searchInput && searchInput.value !== state.query) searchInput.value = state.query;
    $('#clear-search').hidden = !state.query;
    const searchField = searchInput ? searchInput.closest('.search-field') : null;
    if (searchField) searchField.classList.toggle('has-value', Boolean(state.query));

    const favActive = state.favOnly;
    const favFilter = $('#fav-filter-btn');
    favFilter.setAttribute('aria-pressed', String(favActive));
    favFilter.setAttribute('aria-label', favActive ? 'Mostrar todas as categorias' : 'Mostrar apenas favoritos');
    const favBtn = $('#favorites-btn');
    if (favBtn) favBtn.setAttribute('aria-pressed', String(favActive));
    const mnavFav = $('[data-mnav="favorites"]');
    if (mnavFav) mnavFav.setAttribute('aria-pressed', String(favActive));

    grid.setAttribute('aria-busy', 'false');
    if (!count) {
      grid.innerHTML = '';
      grid.hidden = true;
      empty.hidden = false;
      if (favActive && !state.favorites.length) {
        emptyMode = 'favorites-empty';
        $('#empty-title').textContent = 'Você ainda não tem favoritos';
        $('#empty-text').textContent = 'Toque no coração dos pratos que você ama e eles ficam guardados aqui, prontinhos para pedir.';
        $('#empty-action').textContent = 'Ver o cardápio completo';
      } else if (query) {
        emptyMode = 'search-empty';
        $('#empty-title').textContent = `Nada encontrado por “${query}”`;
        $('#empty-text').textContent = state.favOnly ? 'Tente outro termo ou veja todos os seus favoritos.' : 'Tente buscar por outro prato ou ingrediente — ou dê uma olhada nos destaques da casa.';
        $('#empty-action').textContent = state.favOnly ? 'Ver todos os favoritos' : 'Limpar busca';
      } else {
        emptyMode = state.favOnly ? 'favorites-empty' : 'category-empty';
        $('#empty-title').textContent = 'Nada por aqui ainda';
        $('#empty-text').textContent = 'Explore o cardápio e toque no coração dos pratos que você mais ama.';
        $('#empty-action').textContent = 'Ver os destaques da casa';
      }
      return;
    }
    empty.hidden = true;
    grid.hidden = false;
    grid.innerHTML = list.map(cardMarkup).join('');
  }
  function resetToHighlights() {
    state.category = 'destaques';
    state.query = '';
    state.favOnly = false;
    if ($('#menu-search')) $('#menu-search').value = '';
    renderMenu();
  }
  function handleEmptyAction() {
    if (emptyMode === 'favorites-empty') {
      resetToHighlights();
    } else if (emptyMode === 'search-empty') {
      if (state.favOnly && state.favorites.length) {
        state.query = '';
        if ($('#menu-search')) $('#menu-search').value = '';
        renderMenu();
      } else {
        state.query = '';
        if ($('#menu-search')) $('#menu-search').value = '';
        renderMenu();
      }
    } else {
      resetToHighlights();
    }
  }
  function scrollToMenu(focusSearch = false) {
    const target = $('#cardapio');
    const top = target.getBoundingClientRect().top + window.scrollY - (window.innerWidth <= 900 ? 70 : 86);
    window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    if (focusSearch) {
      setTimeout(() => { const input = $('#menu-search'); if (input) input.focus({ preventScroll: true }); }, prefersReducedMotion() ? 0 : 420);
    }
  }
  function selectCategory(id) {
    if (!CATEGORIES.some((c) => c.id === id)) return;
    state.category = id;
    state.favOnly = false;
    state.query = '';
    if ($('#menu-search')) $('#menu-search').value = '';
    renderMenu();
    const chip = $(`.chip[data-category="${id}"]`);
    if (chip && window.innerWidth <= 1160) {
      const strip = $('#mobile-chips');
      if (strip) strip.scrollTo({ left: Math.max(0, chip.offsetLeft - 24), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  }
  function setFavOnly(value, scroll) {
    state.favOnly = Boolean(value);
    renderMenu();
    if (scroll) scrollToMenu(false);
  }

  /* ───────── Favoritos ───────── */
  function syncFavoriteUI() {
    const count = state.favorites.length;
    ['#fav-count', '#mnav-fav-count'].forEach((sel) => {
      const el = $(sel);
      if (!el) return;
      el.textContent = String(count);
      el.hidden = count === 0;
    });
    $$('[data-fav]').forEach((btn) => {
      const active = state.favorites.includes(btn.dataset.fav);
      const product = productById(btn.dataset.fav);
      if (!product) return;
      btn.classList.toggle('is-fav', active);
      btn.setAttribute('aria-pressed', String(active));
      btn.setAttribute('aria-label', `${active ? 'Remover' : 'Adicionar'} ${product.name} ${active ? 'dos' : 'aos'} favoritos`);
    });
  }
  function toggleFavorite(id) {
    const product = productById(id);
    if (!product) return;
    const idx = state.favorites.indexOf(id);
    const added = idx === -1;
    if (added) state.favorites.push(id); else state.favorites.splice(idx, 1);
    saveState();
    if (state.favOnly) renderMenu();
    syncFavoriteUI();
    if (state.modal && state.modal.productId === id) {
      const pmFav = $('.pm-fav');
      if (pmFav) {
        pmFav.classList.toggle('is-fav', added);
        pmFav.setAttribute('aria-pressed', String(added));
        pmFav.setAttribute('aria-label', `${added ? 'Remover' : 'Adicionar'} ${product.name} ${added ? 'dos' : 'aos'} favoritos`);
        pmFav.classList.remove('pop'); void pmFav.offsetWidth; pmFav.classList.add('pop');
      }
    } else {
      const btn = $(`.product-card [data-fav="${id}"]`);
      if (btn) { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); }
    }
    showToast(added ? `${product.name} salvo nos favoritos` : `${product.name} removido dos favoritos`);
  }

  /* ───────── Herói / carrossel ───────── */
  const HERO_MOBILE_WORD = { margherita: '4rem', ravioli: '4.9rem', spritz: '4.9rem' };
  function availableHeroSlides() {
    return HERO_SLIDES.filter((slide) => Boolean(productById(slide.productId)));
  }
  function renderHeroDots() {
    const pager = $('.hero-pager');
    if (!pager) return;
    const slides = availableHeroSlides();
    const activeIndex = Math.min(state.heroIndex, Math.max(0, slides.length - 1));
    pager.innerHTML = slides.map((slide, i) => {
      const product = productById(slide.productId);
      const label = product ? product.name : slide.word;
      return `<button class="hero-dot ${i === activeIndex ? 'is-active' : ''}" type="button" role="tab" aria-selected="${i === activeIndex}" aria-label="${esc(label)}" data-hero="${i}"></button>`;
    }).join('') + '<span class="hero-index" id="hero-index"></span>';
  }
  function applyHero(index) {
    const slides = availableHeroSlides();
    if (!slides.length) {
      const stage = $('#hero-stage');
      if (stage) stage.style.visibility = 'hidden';
      return;
    }
    const safeIndex = Math.max(0, Math.min(Number(index) || 0, slides.length - 1));
    const slide = slides[safeIndex];
    const product = productById(slide.productId);
    const stage = $('#hero-stage');
    stage.style.visibility = '';
    stage.style.setProperty('--stage-a', slide.tintA);
    stage.style.setProperty('--stage-b', slide.tintB);
    stage.style.setProperty('--word-color', slide.wordColor);
    stage.style.setProperty('--word-size-mobile', HERO_MOBILE_WORD[slide.word] || '4.4rem');
    $('#hero-word').textContent = slide.word;
    $('#hero-kicker').textContent = slide.kicker;
    $('#hero-tag').textContent = slide.tag;
    $('#hero-cat').textContent = slide.category;
    $('#hero-name').textContent = product ? product.name : '';
    $('#hero-note').textContent = slide.heroNote;
    $('#hero-price').textContent = money(basePrice(product) || slide.priceFrom);
    const img = $('#hero-img');
    img.src = product ? productImage(product) : slide.image;
    img.alt = slide.imgAlt;
    $('#hero-plate').setAttribute('aria-label', `Ver detalhes de ${product ? product.name : 'prato em destaque'}`);
    $('#hero-add').disabled = !product;
    $('#hero-ings').innerHTML = slide.ings.map((ing, i) => `
      <span class="hero-ing hero-ing-${i + 1}"><svg viewBox="0 0 100 100"><use href="#ing-${ing}"></use></svg></span>`).join('');
    $$('.hero-dot').forEach((dot, i) => {
      dot.classList.toggle('is-active', i === safeIndex);
      dot.setAttribute('aria-selected', String(i === safeIndex));
    });
    const indexEl = $('#hero-index');
    if (indexEl) indexEl.textContent = `${String(safeIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  }
  function setHero(index, animate = true) {
    const slides = availableHeroSlides();
    if (!slides.length) return;
    const next = (index + slides.length) % slides.length;
    if (next === state.heroIndex) { applyHero(next); return; }
    state.heroIndex = next;
    const stage = $('#hero-stage');
    clearTimeout(heroSwitchTimer);
    if (!animate || prefersReducedMotion()) {
      applyHero(next);
      return;
    }
    stage.classList.add('is-switching');
    heroSwitchTimer = setTimeout(() => {
      applyHero(next);
      stage.classList.remove('is-switching');
    }, 240);
  }
  function currentHeroProduct() {
    const slides = availableHeroSlides();
    const slide = slides[state.heroIndex];
    return slide ? productById(slide.productId) : null;
  }

  /* ───────── Sacola ───────── */
  function computeTotals(cart = state.cart) {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = round2(cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0));
    const discount = state.coupon === COUPON_CODE ? round2(subtotal * 0.1) : 0;
    const deliveryFee = state.fulfillment === 'delivery' && subtotal > 0 && subtotal < FREE_DELIVERY_MIN ? DELIVERY_FEE : 0;
    const total = round2(Math.max(0, subtotal - discount + deliveryFee));
    return {
      count, subtotal, discount, deliveryFee, total,
      freeMissing: Math.max(0, round2(FREE_DELIVERY_MIN - subtotal)),
      freeProgress: Math.min(100, Math.round((subtotal / FREE_DELIVERY_MIN) * 100))
    };
  }
  function bumpBag() {
    const btn = $('#open-cart-btn');
    if (!btn) return;
    btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
  }
  function addToCart(product, selection = {}) {
    if (!product) return;
    const qty = Math.max(1, Math.min(20, Math.round(Number(selection.qty) || 1)));
    const size = product.sizes && product.sizes.length
      ? (product.sizes.find((s) => s.id === selection.sizeId) || product.sizes[0])
      : null;
    const wanted = Array.isArray(selection.extraIds) ? selection.extraIds : [];
    const extras = (product.extras || []).filter((e) => wanted.includes(e.id)).slice(0, product.maxExtras || MAX_EXTRAS);
    const note = String(selection.note || '').trim().replace(/\s+/g, ' ').slice(0, 140);
    const key = [product.id, size ? size.id : '-', extras.map((e) => e.id).sort().join('+') || '-', normalize(note) || '-'].join('|');
    const unitPrice = round2((size ? size.price : product.price) + extras.reduce((sum, e) => sum + e.price, 0));
    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.qty = Math.min(30, existing.qty + qty);
    } else {
      state.cart.push({
        key, id: product.id, sizeId: size ? size.id : null, sizeLabel: size ? size.label : '', sizeDetail: size ? size.detail : '',
        extras: extras.map((e) => ({ id: e.id, label: e.label, price: e.price })), note, unitPrice, qty
      });
    }
    saveState();
    syncCartUI();
    bumpBag();
    const label = qty > 1 ? `${qty}× ${product.name}` : product.name;
    showToast(`${label} ${qty > 1 ? 'adicionados' : 'adicionado'} à sacola`, { actionLabel: 'Ver sacola', onAction: openCart });
  }
  function quickAdd(productId) {
    const product = productById(productId);
    if (product) addToCart(product, { qty: 1 });
  }
  function changeCartQty(index, delta) {
    const item = state.cart[index];
    if (!item) return;
    const next = item.qty + delta;
    if (next <= 0) { removeCartItem(index); return; }
    item.qty = Math.min(30, next);
    saveState();
    syncCartUI();
    if (isOpen('cart-layer')) renderCart();
  }
  function removeCartItem(index, announce = true) {
    const item = state.cart[index];
    if (!item) return;
    const product = productById(item.id);
    state.cart.splice(index, 1);
    if (!state.cart.length) { state.coupon = null; couponMsg = null; couponDraft = ''; }
    saveState();
    syncCartUI();
    if (isOpen('cart-layer')) renderCart();
    if (announce && product) showToast(`${product.name} removido da sacola`);
  }
  function syncCartUI() {
    const t = computeTotals();
    const bag = $('#open-cart-btn');
    if (bag) {
      bag.setAttribute('aria-label', t.count ? `Abrir sacola, ${t.count} ${t.count === 1 ? 'item' : 'itens'}, ${money(t.subtotal)}` : 'Abrir sacola, vazia');
    }
    [
      ['#bag-count', t.count], ['#mnav-bag-count', t.count]
    ].forEach(([sel, value]) => {
      const el = $(sel);
      if (!el) return;
      el.textContent = String(value);
      el.hidden = value === 0;
    });
    const bagTotal = $('#bag-total');
    if (bagTotal) bagTotal.textContent = money(t.subtotal);
    if (isOpen('cart-layer')) renderCart();
  }
  function fulfillmentToggleMarkup() {
    return `
      <div class="fulfil-toggle" role="group" aria-label="Como você quer receber seu pedido">
        <button type="button" class="${state.fulfillment === 'delivery' ? 'is-active' : ''}" data-fulfil="delivery" aria-pressed="${state.fulfillment === 'delivery'}">${ICONS.moped} Entrega</button>
        <button type="button" class="${state.fulfillment === 'pickup' ? 'is-active' : ''}" data-fulfil="pickup" aria-pressed="${state.fulfillment === 'pickup'}">${ICONS.store} Retirada</button>
      </div>`;
  }
  function renderCart() {
    const body = $('#cart-body');
    const foot = $('#cart-foot');
    if (!body || !foot) return;
    if (!state.cart.length) {
      body.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-art" aria-hidden="true">
            <svg viewBox="0 0 40 40"><path d="M20 35c-.5-9.5 1.6-18.2 13-26.2C34.8 19.2 31 28 20 35Z" fill="#345133"/><path d="M20 35c-1-9-5.4-17.4-14.3-23.4C5.4 21.6 9.6 30 20 35Z" fill="#75843F"/><path d="M20 35V17.5M20 24.5l5.6-5.2M20 28l-4.6-4" fill="none" stroke="#F8F0E1" stroke-width="1.7" stroke-linecap="round"/></svg>
          </div>
          <h3>Sua sacola está vazia</h3>
          <p>Escolha seus pratos preferidos no cardápio e monte um pedido digno de domingo em família.</p>
          <button class="btn btn-primary" type="button" id="cart-empty-cta">Explorar o cardápio ${ICONS.arrow}</button>
        </div>`;
      foot.hidden = true;
      foot.innerHTML = '';
      return;
    }
    const t = computeTotals();
    const isDelivery = state.fulfillment === 'delivery';
    let fulfilNote = isDelivery
      ? 'Entrega em 35–45 min · taxa de R$ 7,90 (grátis acima de R$ 120).'
      : 'Retirada em ~15–25 min · Rua das Palmeiras, 128 — Centro.';
    const freeShip = isDelivery ? `
      <div class="free-ship ${t.subtotal >= FREE_DELIVERY_MIN ? 'is-unlocked' : ''}" role="progressbar" aria-label="Progresso para entrega grátis" aria-valuemin="0" aria-valuemax="${FREE_DELIVERY_MIN}" aria-valuenow="${Math.min(t.subtotal, FREE_DELIVERY_MIN)}">
        <div class="free-ship-row">
          <span>${t.subtotal >= FREE_DELIVERY_MIN ? 'Você ganhou entrega grátis!' : `Faltam ${money(t.freeMissing)} para a entrega grátis`}</span>
          <span>${t.subtotal >= FREE_DELIVERY_MIN ? 'Aproveite' : `${t.freeProgress}%`}</span>
        </div>
        <div class="free-ship-bar"><i style="width:${t.freeProgress}%"></i></div>
      </div>` : '';
    const itemsHtml = state.cart.map((item, index) => {
      const product = productById(item.id);
      if (!product) return '';
      const showSize = product.sizes && product.sizes.length > 1 && item.sizeLabel;
      const options = [showSize ? item.sizeLabel : '', ...item.extras.map((e) => e.label)].filter(Boolean).join(' · ');
      return `
        <div class="cart-item" data-cart-index="${index}">
          <div class="cart-thumb"><img src="${productImage(product)}" alt="" width="64" height="64" loading="lazy"></div>
          <div class="cart-item-main">
            <div class="cart-item-top">
              <h4>${esc(product.name)}</h4>
              <button class="remove-btn" type="button" data-cart-remove="${index}" aria-label="Remover ${esc(product.name)} da sacola">${ICONS.trash}</button>
            </div>
            ${options ? `<p class="cart-item-opts">${esc(options)}</p>` : ''}
            ${item.note ? `<p class="cart-item-note">Obs.: ${esc(item.note)}</p>` : ''}
            <div class="cart-item-bottom">
              <span class="cart-item-price">${money(item.unitPrice * item.qty)}</span>
              <div class="stepper-sm" role="group" aria-label="Quantidade de ${esc(product.name)}">
                <button type="button" data-cart-dec="${index}" aria-label="Diminuir quantidade de ${esc(product.name)}">−</button>
                <output aria-label="Quantidade">${item.qty}</output>
                <button type="button" data-cart-inc="${index}" aria-label="Aumentar quantidade de ${esc(product.name)}">+</button>
              </div>
            </div>
          </div>
        </div>`;
    }).join('');
    const couponHtml = state.coupon === COUPON_CODE ? `
      <div class="coupon-applied">
        <span class="coupon-applied-info">${ICONS.check}<span><strong>${COUPON_CODE}</strong> aplicado · 10% de desconto</span></span>
        <button class="coupon-remove" type="button" data-remove-coupon>Remover</button>
      </div>` : `
      <form class="coupon-form" id="coupon-form" novalidate autocomplete="off">
        <input type="text" id="coupon-input" name="coupon" placeholder="Cupom de desconto" aria-label="Cupom de desconto" value="${esc(couponDraft)}" maxlength="24" autocapitalize="characters" spellcheck="false">
        <button type="submit">Aplicar</button>
      </form>
      ${couponMsg ? `<p class="coupon-msg ${couponMsg.type === 'error' ? 'is-error' : 'is-success'}" role="status">${esc(couponMsg.text)}</p>` : ''}`;

    body.innerHTML = `
      ${fulfillmentToggleMarkup()}
      <p class="fulfil-note">${esc(fulfilNote)}</p>
      ${freeShip}
      <div class="cart-items">${itemsHtml}</div>
      <div class="coupon-area">${couponHtml}</div>`;

    foot.hidden = false;
    foot.innerHTML = `
      <div class="cart-summary">
        <div class="sum-row"><span>Subtotal</span><strong>${money(t.subtotal)}</strong></div>
        ${t.discount > 0 ? `<div class="sum-row is-discount"><span>Desconto (${COUPON_CODE})</span><strong>− ${money(t.discount)}</strong></div>` : ''}
        <div class="sum-row ${isDelivery && t.deliveryFee === 0 ? 'is-free' : ''}"><span>${isDelivery ? 'Entrega' : 'Retirada na casa'}</span><strong>${isDelivery ? (t.deliveryFee === 0 ? 'Grátis' : money(t.deliveryFee)) : 'Grátis'}</strong></div>
      </div>
      <div class="total-row"><span>Total</span><strong>${money(t.total)}</strong></div>
      <button class="btn btn-primary btn-block" type="button" id="go-checkout" style="margin-top:12px">Continuar para o pagamento ${ICONS.arrow}</button>
      <p class="cart-secure">${ICONS.shield} Pedido enviado direto para a cozinha · sem taxas escondidas</p>`;
    if (couponMsg && couponMsg.type === 'success' && state.coupon !== COUPON_CODE) {
      // mensagem de sucesso só aparece junto ao cupom aplicado; nada a fazer aqui
    }
  }
  function openCart() {
    if (isOpen('cart-layer')) return;
    if (isOpen('product-modal')) closeProduct({ restore: false });
    if (isOpen('install-modal')) closeInstall({ restore: false });
    focusReturn.cart = document.activeElement;
    renderCart();
    const layer = $('#cart-layer');
    layer.classList.add('is-open');
    layer.setAttribute('aria-hidden', 'false');
    updateScrollLock();
    setTimeout(() => { const drawer = $('.cart-drawer'); if (drawer) drawer.focus({ preventScroll: true }); }, 80);
  }
  function closeCart(options = {}) {
    const layer = $('#cart-layer');
    if (!layer || !layer.classList.contains('is-open')) return;
    layer.classList.remove('is-open');
    layer.setAttribute('aria-hidden', 'true');
    updateScrollLock();
    if (options.restore !== false) restoreFocus('cart');
  }

  /* ───────── Modal de produto ───────── */
  function badgeMarkupForModal(product) {
    return product.badge ? `<span class="badge badge-${product.badgeTone || 'green'}">${esc(product.badge)}</span>` : '';
  }
  function renderProductModal(product) {
    const tint = productTint(product);
    const modal = state.modal;
    const selectedExtras = modal.extraIds;
    const maxExtras = product.maxExtras || MAX_EXTRAS;
    const ingIcons = (product.ingredients || []).slice(0, 3);
    const ingsStage = ingIcons.map((ing, i) => `<span class="hero-ing hero-ing-${i + 1}"><svg viewBox="0 0 100 100"><use href="#ing-${ing}"></use></svg></span>`).join('');
    const ingPills = (product.ingredients || []).map((ing) => `<span class="pm-ing-pill"><span><svg viewBox="0 0 100 100"><use href="#ing-${ing}"></use></svg></span>${esc(ING_LABELS[ing] || ing)}</span>`).join('');
    const sizesHtml = product.sizes && product.sizes.length ? `
      <div class="pm-section">
        <div class="pm-section-head"><h3>Escolha o tamanho</h3><span>Obrigatório</span></div>
        <div class="size-grid" role="radiogroup" aria-label="Tamanho">
          ${product.sizes.map((s) => `
            <label class="size-option">
              <input type="radio" name="pm-size" value="${s.id}" ${modal.sizeId === s.id ? 'checked' : ''}>
              <span class="size-box"><strong>${esc(s.label)}</strong><small>${esc(s.detail)}</small><span class="size-price">${money(s.price)}</span></span>
            </label>`).join('')}
        </div>
      </div>` : '';
    const extrasHtml = product.extras && product.extras.length ? `
      <div class="pm-section">
        <div class="pm-section-head"><h3>Quer incrementar?</h3><span>Opcional · até ${maxExtras}</span></div>
        <div class="extra-list">
          ${product.extras.map((e) => {
            const checked = selectedExtras.includes(e.id);
            return `
            <label class="extra-option">
              <input type="checkbox" data-extra value="${e.id}" ${checked ? 'checked' : ''}>
              <span class="extra-box">
                <span class="extra-check">${ICONS.check}</span>
                <span class="extra-info"><strong>${esc(e.label)}</strong><small>${esc(e.desc)}</small></span>
                <span class="extra-price">${e.price === 0 ? 'Grátis' : `+ ${money(e.price)}`}</span>
              </span>
            </label>`;
          }).join('')}
        </div>
      </div>` : '';
    const noticeHtml = product.note ? `<p class="pm-notice">${ICONS.info}<span>${esc(product.note)}</span></p>` : '';
    const fav = state.favorites.includes(product.id);

    $('#pm-content').innerHTML = `
      <div class="pm-stage" style="--tint-a:${tint.a};--tint-b:${tint.b}">
        <span class="pm-word" aria-hidden="true">${esc(product.word || tint.word)}</span>
        <div class="pm-badges">${badgeMarkupForModal(product)}</div>
        <div class="pm-ings" aria-hidden="true">${ingsStage}</div>
        <img class="pm-plate" src="${productImage(product)}" alt="${esc(product.name)}" width="820" height="820">
        <span class="pm-stagenote"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.6Z" fill="currentColor"/></svg> Feito na hora do seu pedido</span>
      </div>
      <div class="pm-panel">
        <div class="pm-scroll" id="pm-scroll">
          <div class="pm-head">
            <div>
              <span class="eyebrow">${esc(product.itemLabel)}</span>
              <h2 class="pm-title" id="pm-title">${esc(product.name)}</h2>
            </div>
            <button class="icon-btn fav-btn pm-fav ${fav ? 'is-fav' : ''}" type="button" data-pm-fav aria-pressed="${fav}" aria-label="${fav ? 'Remover' : 'Adicionar'} ${esc(product.name)} ${fav ? 'dos' : 'aos'} favoritos">${ICONS.heart}</button>
          </div>
          <div class="pm-meta">
            <span>${ICONS.users} ${esc(product.serves)}</span>
            <span>${ICONS.clock} ${esc(product.prep)}</span>
          </div>
          <p class="pm-desc">${esc(product.description)}</p>
          <div class="pm-ing-pills" aria-label="Ingredientes principais">${ingPills}</div>
          ${noticeHtml}
          ${sizesHtml}
          ${extrasHtml}
          <div class="pm-section">
            <div class="pm-section-head"><h3>Algum detalhe?</h3><span>Opcional</span></div>
            <input class="pm-note" id="pm-note" type="text" maxlength="120" placeholder="Ex.: sem cebola, embalagem separada…" value="${esc(modal.note)}" aria-label="Observações para a cozinha">
          </div>
        </div>
        <div class="pm-foot">
          <div class="qty-stepper" role="group" aria-label="Quantidade">
            <button type="button" data-pm-qty="-1" aria-label="Diminuir quantidade">−</button>
            <output id="pm-qty" aria-live="polite">${modal.qty}</output>
            <button type="button" data-pm-qty="1" aria-label="Aumentar quantidade">+</button>
          </div>
          <button class="btn btn-primary pm-add" id="pm-add" type="button">
            <span>Adicionar</span><span class="pm-add-sep">·</span><span class="pm-add-price" id="pm-add-price">${money(0)}</span>
          </button>
        </div>
      </div>`;
    updateModalPrice();
  }
  function modalUnitPrice() {
    if (!state.modal) return 0;
    const product = productById(state.modal.productId);
    if (!product) return 0;
    let price = product.price || 0;
    if (product.sizes && product.sizes.length) {
      const size = product.sizes.find((s) => s.id === state.modal.sizeId) || product.sizes[0];
      price = size.price;
    }
    (product.extras || []).forEach((e) => { if (state.modal.extraIds.includes(e.id)) price += e.price; });
    return round2(price);
  }
  function updateModalPrice() {
    if (!state.modal) return;
    const product = productById(state.modal.productId);
    if (!product) return;
    const maxExtras = product.maxExtras || MAX_EXTRAS;
    const total = round2(modalUnitPrice() * state.modal.qty);
    const priceEl = $('#pm-add-price');
    if (priceEl) priceEl.textContent = money(total);
    const qtyEl = $('#pm-qty');
    if (qtyEl) qtyEl.textContent = String(state.modal.qty);
    const minus = $('[data-pm-qty="-1"]');
    if (minus) minus.disabled = state.modal.qty <= 1;
    const addBtn = $('#pm-add');
    if (addBtn) addBtn.setAttribute('aria-label', `Adicionar ${state.modal.qty} ${product.name} à sacola por ${money(total)}`);
    const plus = $('[data-pm-qty="1"]');
    if (plus) plus.disabled = state.modal.qty >= 20;
    const reached = state.modal.extraIds.length >= maxExtras;
    $$('.extra-option', $('#pm-content')).forEach((label) => {
      const input = $('input[data-extra]', label);
      if (!input) return;
      const disabled = reached && !input.checked;
      input.disabled = disabled;
      label.classList.toggle('is-disabled', disabled);
    });
  }
  function openProduct(id, opener) {
    const product = productById(id);
    if (!product) return;
    if (isOpen('cart-layer')) closeCart({ restore: false });
    focusReturn.product = opener instanceof HTMLElement ? opener : document.activeElement;
    state.modal = { productId: id, sizeId: product.sizes && product.sizes.length ? product.sizes[0].id : null, extraIds: [], note: '', qty: 1 };
    renderProductModal(product);
    const layer = $('#product-modal');
    const modal = $('.product-modal');
    layer.classList.add('is-open');
    layer.setAttribute('aria-hidden', 'false');
    const scroll = $('#pm-scroll');
    if (scroll) scroll.scrollTop = 0;
    updateScrollLock();
    setTimeout(() => { if (modal) modal.focus({ preventScroll: true }); }, 60);
  }
  function closeProduct(options = {}) {
    const layer = $('#product-modal');
    if (!layer || !layer.classList.contains('is-open')) return;
    layer.classList.remove('is-open');
    layer.setAttribute('aria-hidden', 'true');
    state.modal = null;
    updateScrollLock();
    if (options.restore !== false) restoreFocus('product');
  }
  function submitProductModal() {
    if (!state.modal) return;
    const product = productById(state.modal.productId);
    if (!product) return;
    const selection = {
      sizeId: state.modal.sizeId,
      extraIds: state.modal.extraIds.slice(),
      note: state.modal.note,
      qty: state.modal.qty
    };
    closeProduct();
    addToCart(product, selection);
  }

  /* ───────── Checkout ───────── */
  const PAYMENT_LABELS = { pix: 'Pix', card: 'Cartão na entrega', cash: 'Dinheiro' };
  function checkoutSummaryHTML() {
    const t = computeTotals();
    const isDelivery = state.fulfillment === 'delivery';
    const items = state.cart.map((item) => {
      const product = productById(item.id);
      if (!product) return '';
      const opts = [product.sizes && product.sizes.length > 1 ? item.sizeLabel : '', ...item.extras.map((e) => e.label)].filter(Boolean).join(' · ');
      return `
        <div class="summary-item">
          <span class="summary-qty">${item.qty}</span>
          <div class="summary-item-info"><strong>${esc(product.name)}</strong>${opts ? `<small>${esc(opts)}</small>` : ''}${item.note ? `<small>Obs.: ${esc(item.note)}</small>` : ''}</div>
          <span class="summary-item-price">${money(item.unitPrice * item.qty)}</span>
        </div>`;
    }).join('');
    return `
      <div class="summary-card">
        <div class="summary-head">
          <div><span>Resumo do pedido</span><h3>${t.count} ${t.count === 1 ? 'item' : 'itens'} na sacola</h3></div>
          <span class="summary-eta">${ICONS.clock} ${isDelivery ? '35–45 min' : '15–25 min'}</span>
        </div>
        <div class="summary-items">${items}</div>
        <div class="summary-totals">
          <div class="summary-line"><span>Subtotal</span><strong>${money(t.subtotal)}</strong></div>
          ${t.discount > 0 ? `<div class="summary-line is-discount"><span>Desconto (${COUPON_CODE})</span><strong>− ${money(t.discount)}</strong></div>` : ''}
          <div class="summary-line"><span>${isDelivery ? 'Entrega' : 'Retirada na casa'}</span><strong>${isDelivery ? (t.deliveryFee === 0 ? 'Grátis' : money(t.deliveryFee)) : 'Grátis'}</strong></div>
        </div>
        <div class="summary-total"><span>Total</span><strong>${money(t.total)}</strong></div>
        <button class="btn btn-primary" id="checkout-submit" type="submit" form="checkout-form" style="margin-top:16px">
          <span>Confirmar pedido</span><span class="btn-total">· ${money(t.total)}</span>${ICONS.arrow}
        </button>
        <p class="summary-secure">${ICONS.shield} Pagamento combinado direto com a casa. Sem taxas escondidas.</p>
      </div>`;
  }
  function renderCheckoutSummary() {
    const wrap = $('#checkout-summary-wrap');
    if (wrap) wrap.innerHTML = checkoutSummaryHTML();
  }
  function checkoutField(opts) {
    const { name, label, placeholder = '', optional = false, value = '', type = 'text', inputmode = '', maxlength = '', autocomplete = '', rowClass = '' } = opts;
    const attrs = [
      `type="${type}"`, `id="checkout-${name}"`, `name="${name}"`, `placeholder="${esc(placeholder)}"`,
      `value="${esc(value)}"`, inputmode ? `inputmode="${inputmode}"` : '', maxlength ? `maxlength="${maxlength}"` : '',
      autocomplete ? `autocomplete="${autocomplete}"` : '', `aria-describedby="checkout-err-${name}"`
    ].filter(Boolean).join(' ');
    return `
      <div class="field ${rowClass}">
        <label for="checkout-${name}">${esc(label)}${optional ? ' <small>Opcional</small>' : ''}</label>
        <input ${attrs}>
        <span class="field-error" id="checkout-err-${name}"></span>
      </div>`;
  }
  function renderCheckout() {
    if (!state.cart.length) { closeCheckout(); return; }
    const isDelivery = state.fulfillment === 'delivery';
    const payment = (state.checkout && state.checkout.payment) || 'pix';
    const content = $('#checkout-content');
    if (!content) return;
    const payOptions = [
      { id: 'pix', label: 'Pix', desc: 'Chave enviada na hora', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.2 8.8 8.8L12 20.8 3.2 12 12 3.2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.8 12 12 8.8l3.2 3.2-3.2 3.2L8.8 12Z" fill="currentColor"/></svg>' },
      { id: 'card', label: 'Cartão', desc: 'Crédito ou débito na entrega', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="5.8" width="17.6" height="12.4" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M6.8 14.7h3.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' },
      { id: 'cash', label: 'Dinheiro', desc: 'Leve troco, se precisar', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6.5" width="18" height="11" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6.2 9.2v.2M17.8 14.6v.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' }
    ];
    content.innerHTML = `
      <div class="checkout-body">
        <form class="checkout-form-card" id="checkout-form" novalidate autocomplete="on">
          <span class="eyebrow">Falta pouco</span>
          <h2 id="checkout-title">Finalizar <em>pedido</em></h2>
          <p class="checkout-intro">Confira os dados abaixo. O pedido vai direto para a cozinha e a gente combina o pagamento com você na confirmação.</p>

          <section class="form-section">
            <div class="form-section-title"><span class="step-num">1</span><h3>Como você quer receber?</h3></div>
            <div class="segmented" role="radiogroup" aria-label="Forma de recebimento">
              <label class="segment">
                <input type="radio" name="fulfillment" value="delivery" ${isDelivery ? 'checked' : ''}>
                <span class="segment-box"><span class="segment-icon">${ICONS.moped}</span><span class="segment-text"><strong>Entrega</strong><small>35–45 min em casa</small></span></span>
              </label>
              <label class="segment">
                <input type="radio" name="fulfillment" value="pickup" ${isDelivery ? '' : 'checked'}>
                <span class="segment-box"><span class="segment-icon">${ICONS.store}</span><span class="segment-text"><strong>Retirada</strong><small>15–25 min no balcão</small></span></span>
              </label>
            </div>
          </section>

          <section class="form-section">
            <div class="form-section-title"><span class="step-num">2</span><h3>Seus dados</h3></div>
            <div class="field-row">
              ${checkoutField({ name: 'nome', label: 'Nome completo', placeholder: 'Como podemos te chamar?', autocomplete: 'name', maxlength: 80 })}
              ${checkoutField({ name: 'phone', label: 'WhatsApp', placeholder: '(11) 99999-9999', type: 'tel', inputmode: 'tel', autocomplete: 'tel', maxlength: 16 })}
            </div>
          </section>

          <section class="form-section" id="delivery-fields" ${isDelivery ? '' : 'hidden'}>
            <div class="form-section-title"><span class="step-num">3</span><h3>Endereço de entrega</h3><span>Entrega em 35–45 min</span></div>
            <div class="field-row cep-row">
              ${checkoutField({ name: 'cep', label: 'CEP', placeholder: '00000-000', inputmode: 'numeric', autocomplete: 'postal-code', maxlength: 9 })}
              ${checkoutField({ name: 'rua', label: 'Rua ou avenida', placeholder: 'Rua das Palmeiras…', autocomplete: 'address-line1', maxlength: 100 })}
            </div>
            <div class="field-row addr-row">
              ${checkoutField({ name: 'bairro', label: 'Bairro', placeholder: 'Centro…', autocomplete: 'address-line2', maxlength: 60 })}
              ${checkoutField({ name: 'numero', label: 'Número', placeholder: '128', inputmode: 'numeric', maxlength: 12 })}
            </div>
            ${checkoutField({ name: 'complemento', label: 'Complemento ou ponto de referência', placeholder: 'Apto 42, bloco B, portaria azul…', optional: true, autocomplete: 'address-line3', maxlength: 90 })}
            <span class="form-group-error" id="checkout-err-address">Confira o endereço para a entrega.</span>
          </section>

          <section class="form-section" id="pickup-box" ${isDelivery ? 'hidden' : ''}>
            <div class="form-section-title"><span class="step-num">3</span><h3>Retirada na casa</h3><span>Pronto em 15–25 min</span></div>
            <div class="pickup-box">
              <span class="info-icon">${ICONS.pin}</span>
              <div><strong>Rua das Palmeiras, 128 — Centro</strong><small>É só chegar no balcão e dizer seu nome. Seu pedido fica guardado quentinho por até 20 minutos após ficar pronto.</small></div>
            </div>
          </section>

          <section class="form-section">
            <div class="form-section-title"><span class="step-num">4</span><h3>Como prefere pagar?</h3><span>Na entrega ou retirada</span></div>
            <div class="pay-grid" role="radiogroup" aria-label="Forma de pagamento">
              ${payOptions.map((p) => `
                <label class="pay-option">
                  <input type="radio" name="payment" value="${p.id}" ${payment === p.id ? 'checked' : ''}>
                  <span class="pay-box"><span class="pay-icon">${p.icon}</span><strong>${p.label}</strong><small>${p.desc}</small></span>
                </label>`).join('')}
            </div>
            <span class="form-group-error" id="checkout-err-payment">Escolha uma forma de pagamento.</span>
            <div class="field" id="cash-change-field" ${payment === 'cash' ? '' : 'hidden'}>
              <label for="checkout-change">Troco para quanto? <small>Opcional</small></label>
              <input type="text" id="checkout-change" name="changeFor" inputmode="decimal" placeholder="Ex.: R$ 100,00" maxlength="14" autocomplete="off">
              <span class="field-error" id="checkout-err-changeFor"></span>
            </div>
          </section>

          <section class="form-section">
            <div class="form-section-title"><span class="step-num">5</span><h3>Algum recado para a cozinha?</h3><span>Opcional</span></div>
            <div class="field">
              <label for="checkout-orderNote" class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Recado para a cozinha</label>
              <textarea id="checkout-orderNote" name="orderNote" maxlength="300" placeholder="Ex.: tocar a campainha 2 vezes, embalagem separada, alguma alergia…"></textarea>
            </div>
          </section>

          <div class="form-banner" id="form-banner" role="alert">${ICONS.info}<span>Confira os campos destacados para continuar.</span></div>
        </form>

        <aside class="checkout-aside" aria-label="Resumo e confirmação">
          <div id="checkout-summary-wrap">${checkoutSummaryHTML()}</div>
          <div class="summary-help">
            <span class="summary-help-icon">${ICONS.leaf}</span>
            <div><strong>Tudo feito na hora</strong><small>Se precisar mudar algo, fale com a gente pelo WhatsApp antes de confirmar. Será um prazer ajudar.</small></div>
          </div>
        </aside>
      </div>`;
  }
  function setCheckoutBackLabel(success) {
    const back = $('#checkout-back');
    if (!back) return;
    back.innerHTML = `${ICONS.arrow.replace('M4 12h15m0 0-5.5-5.5M19 12l-5.5 5.5', 'M19 12H5m0 0 5.5-5.5M5 12l5.5 5.5')} ${success ? 'Voltar ao cardápio' : 'Voltar à sacola'}`;
  }
  function openCheckout() {
    if (!state.cart.length) return;
    focusReturn.checkout = document.activeElement;
    closeCart({ restore: false });
    state.checkout = { payment: 'pix' };
    checkoutSending = false;
    renderCheckout();
    const layer = $('#checkout-layer');
    const shell = $('.checkout-shell');
    shell.setAttribute('aria-labelledby', 'checkout-title');
    layer.classList.add('is-open');
    layer.setAttribute('aria-hidden', 'false');
    layer.scrollTop = 0;
    updateScrollLock();
    setCheckoutBackLabel(false);
    setTimeout(() => { if (shell) shell.focus({ preventScroll: true }); }, 60);
  }
  function closeCheckout(options = {}) {
    const layer = $('#checkout-layer');
    if (!layer || !layer.classList.contains('is-open')) return;
    if (checkoutTimer) { clearTimeout(checkoutTimer); checkoutTimer = null; }
    layer.classList.remove('is-open');
    layer.setAttribute('aria-hidden', 'true');
    state.checkout = null;
    checkoutSending = false;
    updateScrollLock();
    if (options.toCart && state.cart.length) {
      openCart();
    } else if (options.restore !== false) {
      restoreFocus('checkout');
    }
  }
  function updateCheckoutFulfillmentUI(fulfillment) {
    const delivery = $('#delivery-fields');
    const pickup = $('#pickup-box');
    if (delivery) delivery.hidden = fulfillment !== 'delivery';
    if (pickup) pickup.hidden = fulfillment === 'delivery';
    const hiddenBox = fulfillment === 'delivery' ? pickup : delivery;
    if (hiddenBox) {
      $$('.field.has-error', hiddenBox).forEach((f) => f.classList.remove('has-error'));
    }
    const banner = $('#form-banner');
    if (banner) banner.classList.remove('is-visible');
  }
  function clearFieldError(input) {
    if (!input) return;
    const field = input.closest('.field');
    if (field) field.classList.remove('has-error');
    input.removeAttribute('aria-invalid');
  }
  function setFieldError(form, name, message) {
    const input = form.elements[name];
    if (!input) return null;
    const field = input.closest('.field');
    if (field) {
      field.classList.add('has-error');
      input.setAttribute('aria-invalid', 'true');
      const err = $('.field-error', field);
      if (err) err.textContent = message;
    }
    return input;
  }
  function validateCheckout(form) {
    $$('.field.has-error', form).forEach((f) => f.classList.remove('has-error'));
    $$('.field-error', form).forEach((e) => { e.textContent = ''; });
    $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
    $$('.form-group-error', form).forEach((el) => el.classList.remove('is-visible'));
    const banner = $('#form-banner');
    if (banner) banner.classList.remove('is-visible');

    const raw = {};
    new FormData(form).forEach((value, key) => { raw[key] = typeof value === 'string' ? value.trim() : value; });
    const fulfillment = state.fulfillment === 'pickup' ? 'pickup' : 'delivery';
    const payment = ['pix', 'card', 'cash'].includes(raw.payment) ? raw.payment : 'pix';
    const firstInvalid = [];
    const fail = (name, msg) => { const input = setFieldError(form, name, msg); if (input) firstInvalid.push(input); };

    if ((raw.nome || '').length < 2) fail('nome', 'Digite seu nome para o pedido.');
    const digitsPhone = onlyDigits(raw.phone || '');
    if (digitsPhone.length < 10 || digitsPhone.length > 11) fail('phone', 'Informe um WhatsApp com DDD.');

    const address = { cep: onlyDigits(raw.cep || ''), rua: raw.rua || '', bairro: raw.bairro || '', numero: raw.numero || '', complemento: raw.complemento || '' };
    if (fulfillment === 'delivery') {
      if (address.cep.length !== 8) fail('cep', 'Informe um CEP válido com 8 dígitos.');
      if (address.rua.length < 3) fail('rua', 'Informe a rua ou avenida.');
      if (address.bairro.length < 2) fail('bairro', 'Informe o bairro.');
      if (!address.numero) fail('numero', 'Informe o número.');
    }
    if (!raw.payment || !['pix', 'card', 'cash'].includes(raw.payment)) {
      const err = $('#checkout-err-payment');
      if (err) err.classList.add('is-visible');
      const payInput = $('input[name="payment"]', form);
      if (payInput) firstInvalid.push(payInput);
    }
    let changeFor = (raw.changeFor || '').trim();
    if (payment === 'cash') {
      // campo opcional: só valida se algo foi digitado
      if (changeFor && parseMoneyBR(changeFor) <= 0) {
        fail('changeFor', 'Digite um valor válido, como 100,00.');
      }
    } else {
      changeFor = '';
    }

    if (firstInvalid.length) {
      if (banner) banner.classList.add('is-visible');
      firstInvalid[0].focus({ preventScroll: true });
      firstInvalid[0].scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
      return { ok: false };
    }
    const addressText = fulfillment === 'delivery'
      ? `${address.rua}, ${address.numero}${address.complemento ? ` — ${address.complemento}` : ''} · ${address.bairro}, São Paulo/SP · CEP ${formatCEP(address.cep)}`
      : 'Retirada na casa · Rua das Palmeiras, 128 — Centro, São Paulo/SP';
    return {
      ok: true,
      data: {
        nome: raw.nome, phone: formatPhone(raw.phone), fulfillment, payment, changeFor,
        address: fulfillment === 'delivery' ? address : null, addressText, orderNote: (raw.orderNote || '').trim()
      }
    };
  }
  function handleCheckoutSubmit(event) {
    const form = event.target;
    if (!form || form.id !== 'checkout-form') return;
    event.preventDefault();
    if (checkoutSending) return;
    const result = validateCheckout(form);
    if (!result.ok) return;
    checkoutSending = true;
    const btn = $('#checkout-submit');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span>Enviando para a cozinha…</span>';
    }
    checkoutTimer = setTimeout(() => {
      checkoutTimer = null;
      finalizeOrder(result.data);
    }, 950);
  }
  function formatClock(date) {
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }
  function finalizeOrder(data) {
    const totals = computeTotals();
    const pickup = data.fulfillment === 'pickup';
    const now = new Date();
    const from = new Date(now.getTime() + (pickup ? 15 : 35) * 60000);
    const to = new Date(now.getTime() + (pickup ? 25 : 45) * 60000);
    const code = `DP-${Math.floor(1000 + Math.random() * 9000)}`;
    const order = {
      code,
      createdAt: now.toISOString(),
      name: data.nome,
      firstName: data.nome.split(/\s+/)[0],
      phone: data.phone,
      fulfillment: data.fulfillment,
      payment: data.payment,
      paymentLabel: `${PAYMENT_LABELS[data.payment] || 'Pagamento'}${data.payment === 'cash' ? (data.changeFor ? ` · troco para ${data.changeFor}` : ' · sem troco') : ''}`,
      addressText: data.addressText,
      orderNote: data.orderNote,
      etaText: `${formatClock(from)} – ${formatClock(to)}`,
      etaShort: pickup ? '15–25 min' : '35–45 min',
      items: state.cart.map((item) => {
        const product = productById(item.id);
        return {
          name: product ? product.name : 'Item', qty: item.qty, unitPrice: item.unitPrice, total: round2(item.unitPrice * item.qty),
          options: [product && product.sizes && product.sizes.length > 1 ? item.sizeLabel : '', ...item.extras.map((e) => e.label)].filter(Boolean).join(' · '),
          note: item.note
        };
      }),
      totals
    };
    state.lastOrder = order;
    state.cart = [];
    state.coupon = null;
    couponMsg = null;
    couponDraft = '';
    state.checkout = { success: true, payment: data.payment };
    checkoutSending = false;
    saveState();
    syncCartUI();
    renderCheckoutSuccess(order);
    const layer = $('#checkout-layer');
    if (layer) layer.scrollTop = 0;
    setCheckoutBackLabel(true);
    const shell = $('.checkout-shell');
    if (shell) shell.setAttribute('aria-labelledby', 'success-title');
    setTimeout(() => { const title = $('#success-title'); if (title) title.focus({ preventScroll: true }); }, 80);
  }
  function renderCheckoutSuccess(order) {
    const content = $('#checkout-content');
    if (!content) return;
    const pickup = order.fulfillment === 'pickup';
    const steps = pickup
      ? [
          ['Recebido', 'agora', 'done'], ['Na cozinha', 'preparando', 'active'], ['Pronto para retirada', 'avisamos você', 'todo'], ['Retirado', 'bom apetite', 'todo']
        ]
      : [
          ['Recebido', 'agora', 'done'], ['Na cozinha', 'preparando', 'active'], ['Saiu para entrega', 'em breve', 'todo'], ['Na sua porta', 'bom apetite', 'todo']
        ];
    const items = order.items.map((item) => `
      <div class="success-item"><span>${item.qty}× ${esc(item.name)}${item.options ? ` · ${esc(item.options)}` : ''}</span><strong>${money(item.total)}</strong></div>`).join('');
    content.innerHTML = `
      <div class="success">
        <div class="success-badge" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m4.5 12.5 4.8 4.8L19.5 6.8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        <span class="eyebrow" style="justify-content:center">Pedido confirmado</span>
        <h2 id="success-title" tabindex="-1">Tudo certo, <em>${esc(order.firstName)}</em>!</h2>
        <p class="success-lead">Seu pedido <strong>#${esc(order.code)}</strong> já foi para a cozinha. ${pickup ? 'Pode vir buscar em alguns minutinhos — vamos te avisar por aqui.' : 'Agora é só relaxar e abrir a porta quando a gente chegar.'}</p>
        <div class="success-card">
          <div class="success-top">
            <div class="success-code"><span>Seu pedido</span><strong>#${esc(order.code)}</strong></div>
            <span class="success-eta">${ICONS.clock} Previsão: ${esc(order.etaText)}</span>
          </div>
          <div class="success-track">
            ${steps.map(([label, hint, status], index) => `
              <div class="track-step ${status === 'done' ? 'is-done' : status === 'active' ? 'is-active' : ''}">
                <span class="track-dot">${status === 'done' ? ICONS.check : index + 1}</span>
                <strong>${esc(label)}</strong><small>${esc(hint)}</small>
              </div>`).join('')}
          </div>
          <div class="success-details">
            <div class="success-block">
              <h4>Itens do pedido</h4>
              ${items}
              ${order.totals.discount > 0 ? `<div class="success-item"><span>Desconto (${COUPON_CODE})</span><strong>− ${money(order.totals.discount)}</strong></div>` : ''}
              <div class="success-item"><span>${pickup ? 'Retirada' : 'Entrega'}</span><strong>${order.totals.deliveryFee === 0 ? 'Grátis' : money(order.totals.deliveryFee)}</strong></div>
              <div class="success-total"><span>Total</span><strong>${money(order.totals.total)}</strong></div>
            </div>
            <div class="success-block">
              <h4>${pickup ? 'Retirada' : 'Entrega'}</h4>
              <p class="success-info-line">${ICONS.pin}<span>${pickup ? '<strong>Rua das Palmeiras, 128 — Centro</strong><br>Diga seu nome no balcão. Guardamos por 20 min após ficar pronto.' : esc(order.addressText)}</span></p>
              <h4 style="margin-top:14px">Pagamento</h4>
              <p class="success-info-line">${ICONS.shield}<span>${esc(order.paymentLabel)}${order.fulfillment === 'delivery' ? ' · na entrega' : ' · na retirada'}</span></p>
              ${order.orderNote ? `<p class="success-info-line">${ICONS.info}<span><strong>Recado:</strong> ${esc(order.orderNote)}</span></p>` : ''}
            </div>
          </div>
        </div>
        <div class="success-actions">
          <button class="btn btn-primary" type="button" data-success-menu>Voltar ao cardápio ${ICONS.arrow}</button>
          <button class="btn btn-ghost" type="button" data-install>${ICONS.arrow.replace('M4 12h15m0 0-5.5-5.5M19 12l-5.5 5.5', 'M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M5 19h14')} Instalar o app</button>
        </div>
      </div>`;
  }

  /* ───────── Cupom e utilidades da sacola ───────── */
  function focusCouponInput() {
    setTimeout(() => {
      if (!isOpen('cart-layer')) return;
      const input = $('#coupon-input');
      if (input) { input.focus({ preventScroll: true }); if (typeof input.select === 'function') input.select(); }
    }, 40);
  }
  function applyCoupon(rawValue) {
    const code = String(rawValue == null ? '' : rawValue).trim().toUpperCase();
    if (!code) {
      couponMsg = { type: 'error', text: 'Digite o código do cupom.' };
      renderCart();
      focusCouponInput();
      return;
    }
    if (code !== COUPON_CODE) {
      couponDraft = code;
      couponMsg = { type: 'error', text: 'Cupom não encontrado. Confira as letras e tente de novo.' };
      renderCart();
      focusCouponInput();
      return;
    }
    state.coupon = COUPON_CODE;
    couponDraft = '';
    couponMsg = null;
    saveState();
    renderCart();
    syncCartUI();
    showToast(state.cart.length
      ? `Cupom ${COUPON_CODE} aplicado · 10% de desconto`
      : 'Cupom aplicado! Adicione um prato para aproveitar o desconto.');
  }
  function removeCoupon() {
    if (state.coupon !== COUPON_CODE) return;
    state.coupon = null;
    couponMsg = null;
    couponDraft = '';
    saveState();
    renderCart();
    syncCartUI();
    showToast('Cupom removido da sacola');
    focusCouponInput();
  }
  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) { /* tenta o método alternativo */ }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '0';
      area.style.left = '-9999px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.focus();
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch (err) {
      return false;
    }
  }
  function handleCopyCoupon() {
    copyToClipboard(COUPON_CODE).then((ok) => {
      showToast(
        ok ? `Cupom ${COUPON_CODE} copiado` : `Use o cupom ${COUPON_CODE} na sacola`,
        {
          actionLabel: 'Usar cupom',
          duration: 5200,
          onAction: () => {
            applyCoupon(COUPON_CODE);
            openCart();
          }
        }
      );
    });
  }

  /* ───────── Busca e favoritos ───────── */
  function clearSearch(focusInput = true) {
    state.query = '';
    const input = $('#menu-search');
    if (input) {
      input.value = '';
      if (focusInput) input.focus({ preventScroll: true });
    }
    renderMenu();
  }

  /* ───────── Instalação (PWA) ───────── */
  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }
  function refreshInstallModal() {
    const modal = $('.install-modal');
    if (!modal) return;
    const installed = isStandalone() || state.installed;
    modal.classList.toggle('installed', installed);
    const title = $('#install-title');
    const lead = $('#install-lead');
    const steps = $('#install-steps');
    const now = $('#install-now');
    const done = $('#install-done');
    if (title) title.innerHTML = installed ? 'A Dinners Pizza já está <em>com você</em>.' : 'Leve a Dinners Pizza <em>com você</em>.';
    if (lead) {
      lead.textContent = installed
        ? 'O cardápio está instalado neste dispositivo. Abra pelo ícone na sua tela inicial e peça mesmo sem internet.'
        : 'Instale o cardápio como aplicativo: abre em tela cheia, fica no seu celular e funciona até sem internet.';
    }
    if (steps) steps.hidden = installed;
    if (now) {
      now.hidden = installed || !deferredPrompt;
      now.disabled = false;
    }
    if (done) done.textContent = installed ? 'Fechar' : 'Entendi';
  }
  function openInstall() {
    const layer = $('#install-modal');
    const modal = $('.install-modal');
    if (!layer || !modal) return;
    focusReturn.install = document.activeElement;
    refreshInstallModal();
    layer.classList.add('is-open');
    layer.setAttribute('aria-hidden', 'false');
    updateScrollLock();
    setTimeout(() => { if (isOpen('install-modal')) modal.focus({ preventScroll: true }); }, 60);
  }
  function closeInstall(options = {}) {
    const layer = $('#install-modal');
    if (!layer || !layer.classList.contains('is-open')) return;
    layer.classList.remove('is-open');
    layer.setAttribute('aria-hidden', 'true');
    updateScrollLock();
    if (options.restore !== false) restoreFocus('install');
  }
  function markInstalled(announce) {
    const wasInstalled = state.installed;
    state.installed = true;
    deferredPrompt = null;
    saveState();
    const headerBtn = $('.header-actions .install-btn');
    if (headerBtn) headerBtn.classList.add('is-hidden');
    refreshInstallModal();
    if (announce && !wasInstalled) showToast('Dinners Pizza instalado no seu dispositivo');
  }
  async function handleInstallNow() {
    if (!deferredPrompt) { refreshInstallModal(); return; }
    const promptEvent = deferredPrompt;
    deferredPrompt = null;
    const now = $('#install-now');
    if (now) now.disabled = true;
    let accepted = false;
    try {
      promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      accepted = Boolean(choice && choice.outcome === 'accepted');
    } catch (err) {
      accepted = false;
    }
    if (now) now.disabled = false;
    if (accepted) {
      markInstalled(false);
      showToast('Dinners Pizza instalado! Agora é só abrir pelo ícone.');
      closeInstall({ restore: false });
    } else {
      refreshInstallModal();
      showToast('Sem problema — você pode instalar quando quiser.');
    }
  }
  function initInstall() {
    if (isStandalone()) state.installed = true;
    const headerBtn = $('.header-actions .install-btn');
    if (headerBtn && (state.installed || isStandalone())) headerBtn.classList.add('is-hidden');
    refreshInstallModal();
    const mq = window.matchMedia('(display-mode: standalone)');
    const onChange = () => {
      if (isStandalone()) markInstalled(true);
      refreshInstallModal();
    };
    if (mq) {
      if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange);
      else if (typeof mq.addListener === 'function') mq.addListener(onChange);
    }
  }

  /* ───────── Status online/offline ───────── */
  function updateOnlineUI(announce = true) {
    const offline = navigator.onLine === false;
    const bar = $('#offline-bar');
    if (bar) bar.hidden = !offline;
    if (!offline && announce) showToast('Você está online de novo.');
  }

  /* ───────── Foco preso nas camadas ───────── */
  function activeLayerId() {
    if (isOpen('admin-layer')) return 'admin-layer';
    if (isOpen('install-modal')) return 'install-modal';
    if (isOpen('checkout-layer')) return 'checkout-layer';
    if (isOpen('cart-layer')) return 'cart-layer';
    if (isOpen('product-modal')) return 'product-modal';
    return null;
  }
  function trapFocus(event) {
    const id = activeLayerId();
    if (!id) return;
    const layer = $('#' + id);
    if (!layer) return;
    let scope = layer;
    if (id === 'admin-layer') scope = $('.admin-shell', layer) || layer;
    else if (id === 'install-modal') scope = $('.install-modal', layer) || layer;
    else if (id === 'checkout-layer') scope = $('.checkout-shell', layer) || layer;
    else if (id === 'cart-layer') scope = $('.cart-drawer', layer) || layer;
    else if (id === 'product-modal') scope = $('.product-modal', layer) || layer;
    const items = getFocusable(scope);
    if (!items.length) {
      event.preventDefault();
      scope.focus({ preventScroll: true });
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (!scope.contains(active)) {
      event.preventDefault();
      first.focus({ preventScroll: true });
      return;
    }
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  }
  function closeCheckoutToMenu() {
    closeCheckout({ restore: false });
    scrollToMenu(false);
  }
  function handleKeydown(event) {
    if (event.key === 'Escape') {
      if (isOpen('admin-layer')) { event.preventDefault(); closeAdmin(); return; }
      if (isOpen('install-modal')) { event.preventDefault(); closeInstall(); return; }
      if (isOpen('checkout-layer')) {
        event.preventDefault();
        if (state.checkout && state.checkout.success) closeCheckoutToMenu();
        else closeCheckout({ toCart: true });
        return;
      }
      if (isOpen('cart-layer')) { event.preventDefault(); closeCart(); return; }
      if (isOpen('product-modal')) { event.preventDefault(); closeProduct(); return; }
    }
    if (event.key === 'Tab') trapFocus(event);
  }

  /* ───────── Eventos: cabeçalho, herói e cardápio ───────── */
  function handleDocumentClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (target.closest('[data-open-admin], #admin-btn, [data-mnav="admin"]')) {
      event.preventDefault();
      openAdmin();
      return;
    }
    if (target.closest('#product-modal, #cart-layer, #checkout-layer, #install-modal, #admin-layer')) return;

    if (target.closest('[data-install]')) {
      event.preventDefault();
      openInstall();
      return;
    }

    const openTrigger = target.closest('[data-open-product]');
    if (openTrigger) {
      event.preventDefault();
      openProduct(openTrigger.dataset.openProduct, openTrigger);
      return;
    }
    const quickTrigger = target.closest('[data-quick-add]');
    if (quickTrigger) {
      event.preventDefault();
      quickAdd(quickTrigger.dataset.quickAdd);
      return;
    }
    const favTrigger = target.closest('[data-fav]');
    if (favTrigger) {
      event.preventDefault();
      toggleFavorite(favTrigger.dataset.fav);
      return;
    }
    const catTrigger = target.closest('[data-category]');
    if (catTrigger) {
      event.preventDefault();
      selectCategory(catTrigger.dataset.category);
      return;
    }
    const heroDot = target.closest('[data-hero]');
    if (heroDot) {
      event.preventDefault();
      setHero(Number(heroDot.dataset.hero));
      scheduleHero();
      return;
    }
    if (target.closest('#hero-plate')) {
      const product = currentHeroProduct();
      if (product) openProduct(product.id, $('#hero-plate'));
      return;
    }
    if (target.closest('#hero-add')) {
      const product = currentHeroProduct();
      if (product) quickAdd(product.id);
      return;
    }
    if (target.closest('#open-cart-btn') || target.closest('[data-mnav="cart"]')) {
      event.preventDefault();
      openCart();
      return;
    }
    if (target.closest('#favorites-btn') || target.closest('[data-mnav="favorites"]')) {
      event.preventDefault();
      const next = !state.favOnly;
      if (next) {
        state.query = '';
        const input = $('#menu-search');
        if (input) input.value = '';
      }
      setFavOnly(next, true);
      return;
    }
    if (target.closest('#fav-filter-btn')) {
      event.preventDefault();
      setFavOnly(!state.favOnly, false);
      return;
    }
    if (target.closest('#search-btn') || target.closest('[data-mnav="search"]')) {
      event.preventDefault();
      scrollToMenu(true);
      return;
    }
    if (target.closest('[data-mnav="menu"]')) {
      return;
    }
    if (target.closest('#clear-search')) {
      event.preventDefault();
      clearSearch(true);
      return;
    }
    if (target.closest('#empty-action')) {
      event.preventDefault();
      handleEmptyAction();
      return;
    }
    if (target.closest('#copy-coupon')) {
      event.preventDefault();
      handleCopyCoupon();
    }
  }

  function handleProductClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('#pm-close') || target.closest('[data-close-product]')) {
      event.preventDefault();
      closeProduct();
      return;
    }
    if (!state.modal) return;
    if (target.closest('[data-pm-fav]')) {
      event.preventDefault();
      toggleFavorite(state.modal.productId);
      return;
    }
    const qtyBtn = target.closest('[data-pm-qty]');
    if (qtyBtn) {
      event.preventDefault();
      const delta = Number(qtyBtn.dataset.pmQty) || 0;
      state.modal.qty = Math.max(1, Math.min(20, state.modal.qty + delta));
      updateModalPrice();
      return;
    }
    if (target.closest('#pm-add')) {
      event.preventDefault();
      submitProductModal();
    }
  }
  function handleProductChange(event) {
    const target = event.target;
    if (!state.modal || !(target instanceof HTMLElement)) return;
    if (target.name === 'pm-size' && target.type === 'radio') {
      state.modal.sizeId = target.value;
      updateModalPrice();
      return;
    }
    if (target.matches('input[data-extra]')) {
      const product = productById(state.modal.productId);
      if (!product) return;
      const maxExtras = product.maxExtras || MAX_EXTRAS;
      const id = target.value;
      const idx = state.modal.extraIds.indexOf(id);
      if (target.checked) {
        if (idx === -1) {
          if (state.modal.extraIds.length >= maxExtras) {
            target.checked = false;
            showToast(`Escolha até ${maxExtras} adicionais por prato.`);
            return;
          }
          state.modal.extraIds.push(id);
        }
      } else if (idx !== -1) {
        state.modal.extraIds.splice(idx, 1);
      }
      updateModalPrice();
    }
  }
  function handleProductInput(event) {
    const target = event.target;
    if (state.modal && target instanceof HTMLElement && target.id === 'pm-note') {
      state.modal.note = target.value.slice(0, 140);
    }
  }

  function refocusCartControl(selector, index) {
    requestAnimationFrame(() => {
      if (!isOpen('cart-layer')) return;
      const el = $(`#cart-body ${selector}="${index}"]`);
      if (el) { el.focus({ preventScroll: true }); return; }
      const drawer = $('.cart-drawer');
      if (drawer) drawer.focus({ preventScroll: true });
    });
  }
  function handleCartClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('[data-close-cart]') || target.closest('#cart-close')) {
      event.preventDefault();
      closeCart();
      return;
    }
    if (target.closest('#cart-empty-cta')) {
      event.preventDefault();
      closeCart({ restore: false });
      resetToHighlights();
      scrollToMenu(false);
      return;
    }
    const fulfilBtn = target.closest('[data-fulfil]');
    if (fulfilBtn) {
      event.preventDefault();
      const next = fulfilBtn.dataset.fulfil === 'pickup' ? 'pickup' : 'delivery';
      if (state.fulfillment !== next) {
        state.fulfillment = next;
        saveState();
        renderCart();
        const active = $(`#cart-body [data-fulfil="${next}"]`);
        if (active) active.focus({ preventScroll: true });
      }
      return;
    }
    const removeBtn = target.closest('[data-cart-remove]');
    if (removeBtn) {
      event.preventDefault();
      const index = Number(removeBtn.dataset.cartRemove);
      removeCartItem(index);
      refocusCartControl('[data-cart-remove]', index);
      return;
    }
    const decBtn = target.closest('[data-cart-dec]');
    if (decBtn) {
      event.preventDefault();
      const index = Number(decBtn.dataset.cartDec);
      changeCartQty(index, -1);
      refocusCartControl('[data-cart-dec]', index);
      return;
    }
    const incBtn = target.closest('[data-cart-inc]');
    if (incBtn) {
      event.preventDefault();
      const index = Number(incBtn.dataset.cartInc);
      changeCartQty(index, 1);
      refocusCartControl('[data-cart-inc]', index);
      return;
    }
    if (target.closest('[data-remove-coupon]')) {
      event.preventDefault();
      removeCoupon();
      return;
    }
    if (target.closest('#go-checkout')) {
      event.preventDefault();
      openCheckout();
    }
  }
  function handleCartSubmit(event) {
    const form = event.target;
    if (!form || form.id !== 'coupon-form') return;
    event.preventDefault();
    const input = $('#coupon-input');
    applyCoupon(input ? input.value : '');
  }
  function handleCartInput(event) {
    const target = event.target;
    if (target instanceof HTMLElement && target.id === 'coupon-input') couponDraft = target.value;
  }

  /* ───────── Eventos do checkout ───────── */
  function refreshFormBanner() {
    const form = $('#checkout-form');
    if (!form) return;
    const hasErrors = Boolean($('.field.has-error', form) || $('.form-group-error.is-visible', form));
    const banner = $('#form-banner');
    if (banner && !hasErrors) banner.classList.remove('is-visible');
  }
  function handleCheckoutClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('#checkout-close')) {
      event.preventDefault();
      if (state.checkout && state.checkout.success) closeCheckoutToMenu();
      else closeCheckout({ toCart: true });
      return;
    }
    if (target.closest('#checkout-back')) {
      event.preventDefault();
      if (state.checkout && state.checkout.success) closeCheckoutToMenu();
      else closeCheckout({ toCart: true });
      return;
    }
    if (target.closest('[data-success-menu]')) {
      event.preventDefault();
      closeCheckout({ restore: false });
      resetToHighlights();
      scrollToMenu(false);
    }
  }
  function handleCheckoutChange(event) {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.name === 'fulfillment') {
      const next = target.value === 'pickup' ? 'pickup' : 'delivery';
      if (state.fulfillment !== next) {
        state.fulfillment = next;
        saveState();
        updateCheckoutFulfillmentUI(next);
        renderCheckoutSummary();
      }
      refreshFormBanner();
      return;
    }
    if (target.name === 'payment') {
      if (state.checkout) state.checkout.payment = target.value;
      const cashField = $('#cash-change-field');
      if (cashField) cashField.hidden = target.value !== 'cash';
      const err = $('#checkout-err-payment');
      if (err) err.classList.remove('is-visible');
      refreshFormBanner();
      return;
    }
    if (target.name === 'phone') {
      const formatted = formatPhone(target.value);
      if (formatted !== target.value) target.value = formatted;
      clearFieldError(target);
      refreshFormBanner();
      return;
    }
    if (target.name === 'cep') {
      const formatted = formatCEP(target.value);
      if (formatted !== target.value) target.value = formatted;
      clearFieldError(target);
      refreshFormBanner();
    }
  }
  function handleCheckoutInput(event) {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (!target.matches('input, textarea')) return;
    clearFieldError(target);
    if (target.name === 'phone') {
      if (onlyDigits(target.value).length >= 11) {
        const formatted = formatPhone(target.value);
        if (formatted !== target.value) target.value = formatted;
      }
    } else if (target.name === 'cep') {
      if (onlyDigits(target.value).length === 8) {
        const formatted = formatCEP(target.value);
        if (formatted !== target.value) target.value = formatted;
      }
    }
    refreshFormBanner();
  }

  /* ───────── Instalação: eventos ───────── */
  function handleInstallClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('#install-now')) {
      event.preventDefault();
      handleInstallNow();
      return;
    }
    if (target.closest('#install-close') || target.closest('#install-done') || target.closest('[data-close-install]')) {
      event.preventDefault();
      closeInstall();
    }
  }

  /* ───────── Cabeçalho, rolagem e herói ───────── */
  let scrollTicking = false;
  function updateMnavSpy() {
    const menu = $('#cardapio');
    const menuBtn = $('[data-mnav="menu"]');
    if (!menu || !menuBtn) return;
    const rect = menu.getBoundingClientRect();
    const inMenu = rect.top <= window.innerHeight * 0.45 && rect.bottom > window.innerHeight * 0.2;
    menuBtn.classList.toggle('is-active', inMenu);
  }
  function updateHeaderState() {
    const header = $('#site-header');
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 6);
    updateMnavSpy();
  }
  function handleScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      scrollTicking = false;
      updateHeaderState();
    });
  }

  const HERO_INTERVAL = 7600;
  let heroPaused = false;
  function heroCanAutoplay() {
    if (prefersReducedMotion() || document.hidden || heroPaused || availableHeroSlides().length < 2) return false;
    if (activeLayerId()) return false;
    const stage = $('#hero-stage');
    if (!stage) return false;
    const rect = stage.getBoundingClientRect();
    return rect.bottom > 90 && rect.top < window.innerHeight - 60;
  }
  function scheduleHero() {
    clearTimeout(heroAutoTimer);
    if (prefersReducedMotion() || availableHeroSlides().length < 2) return;
    heroAutoTimer = setTimeout(() => {
      if (heroCanAutoplay()) setHero(state.heroIndex + 1, true);
      scheduleHero();
    }, HERO_INTERVAL);
  }

  function initSearch() {
    const input = $('#menu-search');
    if (!input) return;
    input.addEventListener('input', () => {
      state.query = input.value;
      renderMenu();
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && (input.value || state.query)) {
        event.preventDefault();
        event.stopPropagation();
        clearSearch(true);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        input.blur();
      }
    });
  }

  /* ───────── Área DEV: edição do cardápio ───────── */
  const ADMIN_ICONS = {
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4.8 19.2.9-3.7L16.4 4.8a1.8 1.8 0 0 1 2.6 0l.2.2a1.8 1.8 0 0 1 0 2.6L8.5 18.3l-3.7.9ZM14.6 6.6l2.8 2.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5m0 0 5.5-5.5M5 12l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    upload: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 15v3.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 19 6v5.4c0 4.3-2.9 7.5-7 9.4-4.1-1.9-7-5.1-7-9.4V6l7-2.8Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m9 12 2.1 2.1 4-4.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function realCategories() {
    const list = CATEGORIES.filter((c) => c.id !== 'destaques');
    return list.length ? list : CATEGORIES.slice();
  }
  function adminSlug(value) {
    return normalize(value).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/-{2,}/g, '-').slice(0, 56);
  }
  function parseAdminPrice(raw) {
    const text = String(raw == null ? '' : raw).replace(/[^\d.,-]/g, '').trim();
    if (!text) return NaN;
    const normalized = text.includes(',') ? text.replace(/\./g, '').replace(',', '.') : text;
    const n = Number(normalized);
    return Number.isFinite(n) ? n : NaN;
  }
  function adminPriceValue(value) {
    if (value === '' || value == null) return '';
    const n = Number(value);
    if (!Number.isFinite(n)) return '';
    return Number.isInteger(n) ? String(n) : String(round2(n)).replace('.', ',');
  }
  function normalizeStoredProduct(raw) {
    const cats = realCategories();
    const cat = CATEGORIES.find((c) => c.id === raw.category && c.id !== 'destaques') || cats[0];
    if (!cat) return null;
    const sizes = Array.isArray(raw.sizes) && raw.sizes.length
      ? raw.sizes.filter((s) => s && s.label).map((s, i) => ({
          id: String(s.id || `tamanho-${i + 1}`), label: String(s.label || '').slice(0, 60),
          detail: String(s.detail || '').slice(0, 100), price: Number(s.price) || 0
        }))
      : null;
    const product = {
      id: String(raw.id), name: String(raw.name || '').slice(0, 100), category: cat.id,
      word: String(raw.word || cat.cardWord || 'casa').toLowerCase(),
      itemLabel: String(raw.itemLabel || cat.label || 'Prato').slice(0, 40),
      badge: raw.badge ? String(raw.badge).slice(0, 24) : null,
      badgeTone: raw.badgeTone === 'green' || raw.badgeTone === 'butter' || raw.badgeTone === 'terracotta' ? raw.badgeTone : (raw.badge ? 'terracotta' : null),
      featured: Boolean(raw.featured),
      description: String(raw.description || ''),
      ingredients: Array.isArray(raw.ingredients) ? raw.ingredients.filter((k) => ING_LABELS[k]) : [],
      summary: String(raw.summary || ''),
      serves: String(raw.serves || ''), prep: String(raw.prep || ''),
      sizes: sizes && sizes.length ? sizes : null,
      extras: Array.isArray(raw.extras) ? raw.extras.filter((e) => e && e.label).map((e, i) => ({
        id: String(e.id || `extra-${i + 1}`), label: String(e.label || '').slice(0, 60),
        desc: String(e.desc || '').slice(0, 120), price: Number(e.price) || 0
      })) : [],
      note: raw.note ? String(raw.note) : null
    };
    if (Array.isArray(raw.sizes) && raw.sizes.length && !product.sizes) {
      product.price = Number(raw.price) || 0;
    } else if (!product.sizes) {
      product.price = Number(raw.price) || 0;
    }
    if (raw.image) product.image = String(raw.image);
    return product;
  }
  function loadMenuData() {
    try {
      const raw = localStorage.getItem(MENU_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || !Array.isArray(saved.products)) return;
      const products = saved.products.map(normalizeStoredProduct).filter(Boolean);
      PRODUCTS.splice(0, PRODUCTS.length, ...products);
    } catch (err) { /* dados locais inválidos: mantém o cardápio padrão */ }
  }
  function saveMenuData() {
    try {
      localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify({ version: 1, savedAt: Date.now(), products: PRODUCTS }));
      return true;
    } catch (err) {
      return false;
    }
  }
  async function adminPasswordDigest(value) {
    if (window.crypto && window.crypto.subtle && typeof TextEncoder === 'function') {
      try {
        const bytes = new TextEncoder().encode(String(value));
        const buffer = await window.crypto.subtle.digest('SHA-256', bytes);
        const hex = Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, '0')).join('');
        return { algo: 'sha256', hex };
      } catch (err) { /* usa o resumo alternativo */ }
    }
    let hash = 2166136261;
    const text = String(value);
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    return { algo: 'fnv', hex: (hash >>> 0).toString(16).padStart(8, '0') };
  }

  function adminGateMarkup() {
    return `
      <div class="admin-gate">
        <div class="admin-gate-icon" aria-hidden="true">${ADMIN_ICONS.lock}</div>
        <span class="eyebrow">Acesso restrito</span>
        <h1 id="admin-title">Área <em class="admin-title-em">DEV</em></h1>
        <p>Digite a senha DEV para adicionar, alterar ou remover itens do cardápio da Dinners Pizza.</p>
        <form id="admin-login-form" novalidate>
          <div class="admin-password-field">
            <input id="admin-login-password" name="password" type="password" autocomplete="current-password" placeholder="Senha DEV" aria-label="Senha DEV" aria-describedby="admin-login-error" required>
            <span class="admin-input-icon" aria-hidden="true">${ADMIN_ICONS.lock}</span>
          </div>
          <div class="admin-gate-error" id="admin-login-error" role="alert"></div>
          <div class="admin-gate-actions">
            <button class="btn btn-primary" type="submit">Entrar no modo DEV ${ICONS.arrow}</button>
          </div>
        </form>
        <div class="admin-gate-foot">${ADMIN_ICONS.shield}<span>Proteção local do navegador · alterações ficam neste dispositivo</span></div>
      </div>`;
  }

  function adminProductSearchBlob(product) {
    const cat = CATEGORIES.find((c) => c.id === product.category);
    return normalize([product.name, product.description, product.summary, product.itemLabel, cat ? cat.label : ''].join(' '));
  }
  function adminListMarkup() {
    const realCats = realCategories();
    const featured = PRODUCTS.filter((p) => p.featured).length;
    const cards = PRODUCTS.map((product) => {
      const cat = CATEGORIES.find((c) => c.id === product.category);
      const confirming = adminConfirmDelete === product.id;
      const badge = product.badge ? `<span class="badge badge-${product.badgeTone || 'green'}">${esc(product.badge)}</span>` : '';
      const featuredBadge = product.featured ? '<span class="badge badge-butter">Destaque</span>' : '';
      return `
        <article class="admin-item" data-admin-id="${esc(product.id)}" data-admin-search="${esc(adminProductSearchBlob(product))}">
          <div class="admin-item-thumb"><img src="${esc(productImage(product))}" alt="${esc(product.name)}" width="64" height="64" loading="lazy"></div>
          <div class="admin-item-info">
            <div class="admin-item-top">
              <span class="admin-item-cat">${esc(cat ? cat.label : product.category)}</span>
              ${badge}${featuredBadge}
            </div>
            <h3>${esc(product.name)}</h3>
            <p>${esc(product.summary || product.description)}</p>
          </div>
          <div class="admin-item-price">
            <small>${product.sizes && product.sizes.length > 1 ? 'a partir de' : 'preço'}</small>
            <strong>${money(basePrice(product))}</strong>
          </div>
          <div class="admin-item-actions">
            <button class="admin-action-btn" type="button" data-admin-edit="${esc(product.id)}" aria-label="Editar ${esc(product.name)}">${ADMIN_ICONS.edit}<span>Editar</span></button>
            <button class="admin-action-btn danger ${confirming ? 'is-confirming' : ''}" type="button" data-admin-delete="${esc(product.id)}" aria-label="${confirming ? 'Confirmar remoção de' : 'Remover'} ${esc(product.name)}">${ICONS.trash}<span>${confirming ? 'Confirmar?' : 'Remover'}</span></button>
          </div>
        </article>`;
    }).join('');
    return `
      <div class="admin-head">
        <div>
          <span class="eyebrow">Dinners Pizza · edição do cardápio</span>
          <h1 id="admin-title">Editar <em>cardápio</em></h1>
          <p class="admin-lead">Adicione pratos novos, ajuste preços, descrições e fotos ou remova itens. O que você salvar aqui aparece na hora para quem abre o cardápio neste dispositivo.</p>
        </div>
        <div class="admin-stats" aria-label="Resumo do cardápio">
          <span class="admin-stat"><b>${PRODUCTS.length}</b> ${PRODUCTS.length === 1 ? 'prato' : 'pratos'}</span>
          <span class="admin-stat"><b>${realCats.length}</b> categorias</span>
          <span class="admin-stat"><b>${featured}</b> ${featured === 1 ? 'destaque' : 'destaques'}</span>
        </div>
      </div>
      <div class="admin-toolbar">
        <label class="admin-search" for="admin-search-input">
          ${ADMIN_ICONS.search}
          <input id="admin-search-input" type="search" placeholder="Buscar prato, categoria ou ingrediente" value="${esc(adminQuery)}" autocomplete="off">
        </label>
        <div class="admin-toolbar-actions">
          <button class="btn btn-ghost admin-restore ${adminConfirmRestore ? 'is-confirming' : ''}" type="button" data-admin-restore>
            ${adminConfirmRestore ? 'Confirmar restauração' : 'Restaurar padrão'}
          </button>
          <button class="btn btn-primary" id="admin-new-btn" type="button" data-admin-new>
            ${ADMIN_ICONS.plus} Novo prato
          </button>
        </div>
      </div>
      ${adminConfirmRestore ? '<p class="admin-foot-note" style="justify-content:flex-start;margin:-6px 0 14px">Clique de novo para descartar as alterações locais e voltar ao cardápio original.</p>' : ''}
      <div class="admin-list" id="admin-list">${cards}</div>
      <div class="admin-empty" id="admin-empty" ${PRODUCTS.length ? 'hidden' : ''}>O cardápio está vazio. Toque em “Novo prato” para adicionar o primeiro item ou restaure o cardápio padrão.</div>
      <div class="admin-empty" id="admin-no-results" hidden>Nenhum prato encontrado para essa busca. Tente outro termo.</div>
      <div class="admin-foot-note">${ADMIN_ICONS.shield}<span>As edições são salvas automaticamente neste navegador (armazenamento local).</span></div>`;
  }

  function adminSizeRowMarkup(size = {}) {
    return `
      <div class="admin-repeater-row" data-size-row data-size-id="${esc(size.id || '')}">
        <input data-size-field="label" type="text" placeholder="Nome (ex.: Média)" aria-label="Nome do tamanho" value="${esc(size.label || '')}">
        <input data-size-field="detail" type="text" placeholder="Detalhe (ex.: 6 fatias · 30 cm)" aria-label="Detalhe do tamanho" value="${esc(size.detail || '')}">
        <input data-size-field="price" type="text" inputmode="decimal" placeholder="Preço (R$)" aria-label="Preço do tamanho" value="${esc(adminPriceValue(size.price))}">
        <button class="admin-remove-row" type="button" data-remove-size aria-label="Remover tamanho">×</button>
      </div>`;
  }
  function adminExtraRowMarkup(extra = {}) {
    return `
      <div class="admin-repeater-row admin-extra-row" data-extra-row data-extra-id="${esc(extra.id || '')}">
        <input data-extra-field="label" type="text" placeholder="Nome (ex.: Borda de catupiry)" aria-label="Nome do adicional" value="${esc(extra.label || '')}">
        <input data-extra-field="desc" type="text" placeholder="Descrição curta (opcional)" aria-label="Descrição do adicional" value="${esc(extra.desc || '')}">
        <input data-extra-field="price" type="text" inputmode="decimal" placeholder="Preço (R$)" aria-label="Preço do adicional" value="${esc(adminPriceValue(extra.price))}">
        <button class="admin-remove-row" type="button" data-remove-extra aria-label="Remover adicional">×</button>
      </div>`;
  }

  function adminFormMarkup() {
    const d = adminDraft;
    const cats = realCategories();
    const selectedCategory = cats.some((c) => c.id === d.category) ? d.category : cats[0].id;
    const catOptions = cats.map((c) => `<option value="${esc(c.id)}" ${c.id === selectedCategory ? 'selected' : ''}>${esc(c.label)}</option>`).join('');
    const toneOptions = [['terracotta', 'Vermelho'], ['green', 'Verde'], ['butter', 'Dourado']].map(([value, label]) =>
      `<option value="${value}" ${d.badgeTone === value ? 'selected' : ''}>${label}</option>`).join('');
    const ingredients = Object.keys(ING_LABELS).map((key) => `
      <label class="admin-check">
        <input type="checkbox" name="ingredients" value="${esc(key)}" ${d.ingredients.includes(key) ? 'checked' : ''}>
        <span>${esc(ING_LABELS[key])}</span>
      </label>`).join('');
    const sizeRows = d.sizes.length ? d.sizes.map(adminSizeRowMarkup).join('') : '';
    const extraRows = d.extras.length ? d.extras.map(adminExtraRowMarkup).join('') : '';
    const errors = Array.isArray(d.errors) ? d.errors : [];
    const errorsHtml = errors.length
      ? `<div class="admin-error-box" id="admin-form-error" role="alert" tabindex="-1"><strong>Revise os campos abaixo</strong><ul>${errors.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>`
      : '<div class="admin-error-box" id="admin-form-error" role="alert" tabindex="-1" hidden></div>';

    return `
      <div class="admin-form-head">
        <button class="admin-back-btn" type="button" data-admin-back>${ADMIN_ICONS.back}<span>Voltar à lista</span></button>
        <span class="eyebrow">${d.isNew ? 'Novo item do cardápio' : `Editando · ${esc(d.id)}`}</span>
        <h1 id="admin-title">${d.isNew ? 'Novo <em>prato</em>' : 'Editar <em>prato</em>'}</h1>
      </div>
      <form class="admin-form" id="admin-form" novalidate>
        ${errorsHtml}
        <div class="admin-form-card">
          <div class="admin-form-section">
            <h2>Identificação</h2>
            <div class="admin-form-grid">
              <div class="field span-2">
                <label for="admin-name">Nome do prato <small>obrigatório</small></label>
                <input id="admin-name" name="name" type="text" maxlength="100" placeholder="Ex.: Pizza Quatro Queijos" value="${esc(d.name)}" required>
              </div>
              <div class="field">
                <label for="admin-category">Categoria <small>obrigatório</small></label>
                <select id="admin-category" name="category">${catOptions}</select>
              </div>
              <div class="field">
                <label for="admin-item-label">Rótulo do item <small>opcional</small></label>
                <input id="admin-item-label" name="itemLabel" type="text" maxlength="40" placeholder="Ex.: Pizza artesanal" value="${esc(d.itemLabel)}">
              </div>
              <div class="field">
                <label for="admin-word">Palavra decorativa <small>opcional</small></label>
                <input id="admin-word" name="word" type="text" maxlength="20" placeholder="Ex.: margherita" value="${esc(d.word)}">
                <span class="admin-hint">Aparece em letras grandes atrás da foto.</span>
              </div>
              <div class="field">
                <label for="admin-badge">Selo <small>opcional</small></label>
                <input id="admin-badge" name="badge" type="text" maxlength="24" placeholder="Ex.: Mais pedido" value="${esc(d.badge)}">
              </div>
              <div class="field">
                <label for="admin-badge-tone">Cor do selo</label>
                <select id="admin-badge-tone" name="badgeTone">${toneOptions}</select>
              </div>
              <div class="field span-2">
                <label class="admin-check" style="margin-bottom:0">
                  <input type="checkbox" name="featured" ${d.featured ? 'checked' : ''}>
                  <span><strong>Mostrar em Destaques</strong><small>O prato aparece na aba “Destaques” e pode ilustrar o carrossel da home.</small></span>
                </label>
              </div>
            </div>
          </div>

          <div class="admin-form-section">
            <h2>Descrição e detalhes</h2>
            <div class="admin-form-grid">
              <div class="field span-2">
                <label for="admin-description">Descrição <small>obrigatório</small></label>
                <textarea id="admin-description" name="description" maxlength="420" placeholder="Conte o que vai no prato, como é preparado e o que o torna especial." required>${esc(d.description)}</textarea>
              </div>
              <div class="field span-2">
                <label for="admin-summary">Resumo de ingredientes <small>opcional</small></label>
                <input id="admin-summary" name="summary" type="text" maxlength="100" placeholder="Ex.: Tomate · Búfala · Manjericão" value="${esc(d.summary)}">
                <span class="admin-hint">Linha curta exibida nos cards. Se ficar vazia, usamos os ingredientes marcados abaixo.</span>
              </div>
              <div class="field">
                <label for="admin-serves">Porção <small>opcional</small></label>
                <input id="admin-serves" name="serves" type="text" maxlength="60" placeholder="Ex.: Serve 2 a 3 pessoas" value="${esc(d.serves)}">
              </div>
              <div class="field">
                <label for="admin-prep">Tempo de preparo <small>opcional</small></label>
                <input id="admin-prep" name="prep" type="text" maxlength="40" placeholder="Ex.: 25–35 min" value="${esc(d.prep)}">
              </div>
              <div class="field span-2">
                <label>Ingredientes em destaque <small>ícones e filtro de busca</small></label>
                <div class="admin-ings-grid">${ingredients}</div>
              </div>
              <div class="field span-2">
                <label for="admin-note">Observação / alergênicos <small>opcional</small></label>
                <input id="admin-note" name="note" type="text" maxlength="160" placeholder="Ex.: Contém glúten e derivados de leite." value="${esc(d.note)}">
              </div>
            </div>
          </div>

          <div class="admin-form-section">
            <h2>Preço e porções</h2>
            <label class="admin-check">
              <input type="checkbox" name="hasSizes" ${d.hasSizes ? 'checked' : ''}>
              <span><strong>Vender em tamanhos diferentes</strong><small>Ative para cadastrar opções como Pequena, Média e Grande. Desative para um preço único.</small></span>
            </label>
            <div class="admin-single-wrap" ${d.hasSizes ? 'hidden' : ''}>
              <div class="admin-price-grid">
                <div class="field">
                  <label for="admin-price">Preço <small>obrigatório</small></label>
                  <input id="admin-price" name="price" type="text" inputmode="decimal" placeholder="Ex.: 48,00" value="${esc(adminPriceValue(d.price))}">
                  <span class="admin-hint">Valor único do prato em reais.</span>
                </div>
              </div>
            </div>
            <div class="admin-sizes-wrap" ${d.hasSizes ? '' : 'hidden'}>
              <div class="admin-repeater-head">
                <span>Tamanhos</span>
                <button class="admin-add-row" type="button" data-add-size>${ADMIN_ICONS.plus} Adicionar tamanho</button>
              </div>
              <div class="admin-repeater" id="admin-sizes-repeater">${sizeRows}</div>
              <span class="admin-hint">O menor preço aparece como “a partir de” no cardápio.</span>
            </div>
          </div>

          <div class="admin-form-section">
            <h2>Adicionais</h2>
            <div class="admin-repeater-head">
              <span>Opções extras que o cliente pode marcar</span>
              <button class="admin-add-row" type="button" data-add-extra>${ADMIN_ICONS.plus} Adicionar adicional</button>
            </div>
            <div class="admin-repeater" id="admin-extras-repeater">${extraRows}</div>
            <span class="admin-hint">Deixe vazio se o prato não tiver adicionais. O preço pode ser zero.</span>
          </div>

          <div class="admin-form-section">
            <h2>Imagem</h2>
            <div class="admin-image-row">
              <div class="admin-image-preview"><img id="admin-image-preview" src="${esc(d.imagePreview || d.defaultImage)}" alt="Prévia da imagem do prato"></div>
              <div>
                <div class="admin-repeater-head" style="margin-bottom:6px"><span>Foto do prato</span></div>
                <button class="admin-upload-btn" type="button" data-admin-pick-image>${ADMIN_ICONS.upload} Escolher imagem</button>
                <button class="admin-upload-btn" type="button" data-admin-image-default style="margin-left:6px">Usar imagem padrão</button>
                <input class="admin-upload-input" id="admin-image-input" type="file" accept="image/png,image/jpeg,image/webp,image/gif" tabindex="-1" aria-hidden="true">
                <span class="admin-upload-hint">A imagem é redimensionada e guardada neste dispositivo. Prefira fotos quadradas.</span>
              </div>
            </div>
          </div>

          <div class="admin-form-actions">
            <button class="btn btn-ghost" type="button" data-admin-back>Cancelar</button>
            <button class="btn btn-primary" type="submit">${d.isNew ? 'Adicionar ao cardápio' : 'Salvar alterações'}</button>
          </div>
        </div>
      </form>`;
  }

  function renderAdmin() {
    const layer = $('#admin-layer');
    const content = $('#admin-content');
    if (!layer || !content) return;
    const lock = $('#admin-lock');
    if (lock) lock.hidden = !adminUnlocked || adminView === 'gate';
    if (!adminUnlocked || adminView === 'gate') {
      content.innerHTML = adminGateMarkup();
      return;
    }
    if (adminView === 'form' && adminDraft) {
      content.innerHTML = adminFormMarkup();
      return;
    }
    adminView = 'list';
    content.innerHTML = adminListMarkup();
    applyAdminFilter();
  }

  function applyAdminFilter() {
    const list = $('#admin-list');
    if (!list) return;
    const q = normalize(adminQuery);
    const items = $$('.admin-item', list);
    let visible = 0;
    items.forEach((item) => {
      const match = !q || (item.dataset.adminSearch || '').includes(q);
      item.hidden = !match;
      if (match) visible += 1;
    });
    const empty = $('#admin-empty');
    const noResults = $('#admin-no-results');
    if (empty) empty.hidden = items.length > 0;
    if (noResults) noResults.hidden = !(items.length > 0 && visible === 0);
  }

  function openAdmin() {
    const layer = $('#admin-layer');
    const shell = $('.admin-shell', layer || document);
    if (!layer || !shell) return;
    if (isOpen('admin-layer')) return;
    focusReturn.admin = document.activeElement;
    adminUnlocked = false;
    adminView = 'gate';
    adminDraft = null;
    adminConfirmDelete = null;
    adminConfirmRestore = false;
    adminQuery = '';
    renderAdmin();
    layer.classList.add('is-open');
    layer.setAttribute('aria-hidden', 'false');
    layer.scrollTop = 0;
    const menuToggle = $('#menu-toggle');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
    updateScrollLock();
    setTimeout(() => {
      if (!isOpen('admin-layer')) return;
      const gateInput = $('#admin-login-password');
      if (gateInput) gateInput.focus({ preventScroll: true });
      else shell.focus({ preventScroll: true });
    }, 80);
  }
  function closeAdmin(options = {}) {
    const layer = $('#admin-layer');
    if (!layer || !layer.classList.contains('is-open')) return;
    layer.classList.remove('is-open');
    layer.setAttribute('aria-hidden', 'true');
    adminUnlocked = false;
    adminView = 'gate';
    adminDraft = null;
    adminConfirmDelete = null;
    adminConfirmRestore = false;
    adminQuery = '';
    const menuToggle = $('#menu-toggle');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    updateScrollLock();
    if (options.restore !== false) restoreFocus('admin');
  }
  function lockAdmin() {
    adminUnlocked = false;
    adminView = 'gate';
    adminDraft = null;
    adminConfirmDelete = null;
    adminConfirmRestore = false;
    adminQuery = '';
    renderAdmin();
    const layer = $('#admin-layer');
    if (layer) layer.scrollTop = 0;
    setTimeout(() => {
      const gateInput = $('#admin-login-password');
      if (gateInput) gateInput.focus({ preventScroll: true });
    }, 40);
    showToast('Painel DEV bloqueado');
  }
  function adminShowLoginError(message) {
    const error = $('#admin-login-error');
    if (error) {
      error.textContent = message;
      error.classList.remove('is-shake');
      void error.offsetWidth;
      error.classList.add('is-shake');
    }
    const input = $('#admin-login-password');
    if (input) {
      input.focus({ preventScroll: true });
      if (message) input.select();
    }
  }
  async function attemptAdminLogin(form) {
    const input = $('#admin-login-password');
    const submit = form.querySelector('button[type="submit"]');
    const value = input ? input.value : '';
    if (!value) {
      adminShowLoginError('Digite a senha DEV para continuar.');
      return;
    }
    if (submit) submit.disabled = true;
    const digest = await adminPasswordDigest(value);
    const ok = (digest.algo === 'sha256' && digest.hex === DEV_PASSWORD_SHA256)
      || (digest.algo === 'fnv' && digest.hex === DEV_PASSWORD_FNV);
    if (!isOpen('admin-layer')) return;
    if (submit) submit.disabled = false;
    if (!ok) {
      if (input) input.value = '';
      adminShowLoginError('Senha DEV incorreta. Confira e tente novamente.');
      return;
    }
    adminUnlocked = true;
    adminView = 'list';
    adminQuery = '';
    adminConfirmDelete = null;
    adminConfirmRestore = false;
    renderAdmin();
    const layer = $('#admin-layer');
    if (layer) layer.scrollTop = 0;
    const shell = $('.admin-shell');
    if (shell) shell.focus({ preventScroll: true });
    showToast('Modo DEV desbloqueado');
  }

  function draftFromProduct(product) {
    const isDefault = DEFAULT_PRODUCTS.some((p) => p.id === product.id);
    return {
      id: product.id, isNew: false,
      name: product.name || '',
      category: product.category,
      itemLabel: product.itemLabel || '',
      badge: product.badge || '',
      badgeTone: product.badgeTone || 'terracotta',
      featured: Boolean(product.featured),
      word: product.word || '',
      description: product.description || '',
      summary: product.summary || '',
      ingredients: Array.isArray(product.ingredients) ? product.ingredients.slice() : [],
      serves: product.serves || '',
      prep: product.prep || '',
      hasSizes: Boolean(product.sizes && product.sizes.length),
      price: product.sizes && product.sizes.length ? '' : (product.price != null ? product.price : ''),
      sizes: product.sizes && product.sizes.length ? product.sizes.map((s) => ({ id: s.id || '', label: s.label || '', detail: s.detail || '', price: s.price })) : [],
      extras: Array.isArray(product.extras) ? product.extras.map((e) => ({ id: e.id || '', label: e.label || '', desc: e.desc || '', price: e.price })) : [],
      note: product.note || '',
      image: product.image || '',
      imagePreview: productImage(product),
      defaultImage: isDefault ? `assets/img/${product.id}.webp` : 'assets/img/pizza-margherita.webp',
      errors: []
    };
  }
  function newProductDraft() {
    const cat = realCategories()[0];
    return {
      id: null, isNew: true,
      name: '', category: cat ? cat.id : 'pizzas', itemLabel: '', badge: '', badgeTone: 'terracotta',
      featured: false, word: '', description: '', summary: '', ingredients: [],
      serves: '', prep: '', hasSizes: false, price: '', sizes: [], extras: [], note: '',
      image: 'assets/img/pizza-margherita.webp', imagePreview: 'assets/img/pizza-margherita.webp',
      defaultImage: 'assets/img/pizza-margherita.webp', errors: []
    };
  }
  function openAdminForm(id) {
    if (id) {
      const product = productById(id);
      if (!product) { showToast('Prato não encontrado.'); return; }
      adminDraft = draftFromProduct(product);
    } else {
      adminDraft = newProductDraft();
    }
    adminView = 'form';
    adminConfirmDelete = null;
    adminConfirmRestore = false;
    renderAdmin();
    const layer = $('#admin-layer');
    if (layer) layer.scrollTop = 0;
    setTimeout(() => {
      const nameInput = $('#admin-name');
      if (nameInput) nameInput.focus({ preventScroll: true });
      else { const shell = $('.admin-shell'); if (shell) shell.focus({ preventScroll: true }); }
    }, 40);
  }
  function backToAdminList() {
    adminView = 'list';
    adminDraft = null;
    renderAdmin();
    const layer = $('#admin-layer');
    if (layer) layer.scrollTop = 0;
    setTimeout(() => {
      const newBtn = $('#admin-new-btn');
      if (newBtn) newBtn.focus({ preventScroll: true });
    }, 40);
  }

  function readAdminForm() {
    const form = $('#admin-form');
    if (!form || !adminDraft) return adminDraft;
    const get = (name) => {
      const field = form.elements[name];
      return field && typeof field.value === 'string' ? field.value : '';
    };
    const hasSizes = Boolean(form.elements.hasSizes && form.elements.hasSizes.checked);
    const sizes = hasSizes ? $$('[data-size-row]', form).map((row) => ({
      id: row.dataset.sizeId || '',
      label: (row.querySelector('[data-size-field="label"]') || {}).value || '',
      detail: (row.querySelector('[data-size-field="detail"]') || {}).value || '',
      price: ((row.querySelector('[data-size-field="price"]') || {}).value || '').trim()
    })) : [];
    const extras = $$('[data-extra-row]', form).map((row) => ({
      id: row.dataset.extraId || '',
      label: (row.querySelector('[data-extra-field="label"]') || {}).value || '',
      desc: (row.querySelector('[data-extra-field="desc"]') || {}).value || '',
      price: ((row.querySelector('[data-extra-field="price"]') || {}).value || '').trim()
    }));
    return Object.assign({}, adminDraft, {
      name: get('name').trim(), category: get('category'), itemLabel: get('itemLabel').trim(),
      badge: get('badge').trim(), badgeTone: get('badgeTone') || 'terracotta',
      featured: Boolean(form.elements.featured && form.elements.featured.checked),
      word: get('word').trim(), description: get('description').trim(), summary: get('summary').trim(),
      ingredients: $$('input[name="ingredients"]:checked', form).map((el) => el.value),
      serves: get('serves').trim(), prep: get('prep').trim(), note: get('note').trim(),
      hasSizes, price: get('price').trim(), sizes, extras, errors: []
    });
  }
  function uniqueIdFrom(base, used) {
    const safe = base || 'item';
    let id = safe;
    let n = 2;
    while (used.has(id)) { id = `${safe}-${n}`; n += 1; }
    used.add(id);
    return id;
  }
  function submitAdminForm() {
    const draft = readAdminForm();
    const errors = [];
    const cats = realCategories();
    const cat = cats.find((c) => c.id === draft.category);
    if (!draft.name) errors.push('Dê um nome ao prato.');
    if (!draft.description) errors.push('Escreva uma descrição para o prato.');
    if (!cat) errors.push('Escolha uma categoria válida.');
    let singlePrice = NaN;
    if (draft.hasSizes) {
      if (!draft.sizes.length) errors.push('Adicione pelo menos um tamanho ou desative a venda em tamanhos.');
      draft.sizes.forEach((size, i) => {
        if (!String(size.label || '').trim()) errors.push(`Tamanho ${i + 1}: informe o nome.`);
        const price = parseAdminPrice(size.price);
        if (!Number.isFinite(price) || price <= 0) errors.push(`Tamanho ${i + 1}: informe um preço maior que zero.`);
      });
    } else {
      singlePrice = parseAdminPrice(draft.price);
      if (!Number.isFinite(singlePrice) || singlePrice <= 0) errors.push('Informe um preço maior que zero.');
    }
    const usedExtras = new Set(draft.extras.map((e) => e.id).filter(Boolean));
    const cleanedExtras = [];
    draft.extras.forEach((extra, i) => {
      const label = String(extra.label || '').trim();
      const desc = String(extra.desc || '').trim();
      const priceText = String(extra.price == null ? '' : extra.price).trim();
      if (!label && !desc && !priceText) return;
      if (!label) errors.push(`Adicional ${i + 1}: informe o nome.`);
      const price = parseAdminPrice(priceText);
      if (priceText === '' || !Number.isFinite(price) || price < 0) errors.push(`Adicional ${i + 1}: informe um preço válido (pode ser zero).`);
      if (label) cleanedExtras.push({ id: extra.id || uniqueIdFrom(adminSlug(label) || `extra-${i + 1}`, usedExtras), label, desc, price });
    });
    draft.errors = errors;
    adminDraft = draft;
    if (errors.length) {
      if (draft.extras.length && cleanedExtras.length) { /* mantém o rascunho com os valores digitados */ }
      renderAdmin();
      const box = $('#admin-form-error');
      if (box) box.focus({ preventScroll: true });
      const layer = $('#admin-layer');
      if (layer) layer.scrollTop = 0;
      return;
    }

    const catInfo = cat || cats[0];
    const ingredients = draft.ingredients.filter((k) => ING_LABELS[k]);
    const usedSizes = new Set(draft.sizes.map((s) => s.id).filter(Boolean));
    const sizes = draft.hasSizes ? draft.sizes.map((size, i) => ({
      id: size.id || uniqueIdFrom(adminSlug(size.label) || `tamanho-${i + 1}`, usedSizes),
      label: String(size.label).trim().slice(0, 60),
      detail: String(size.detail || '').trim().slice(0, 100),
      price: round2(parseAdminPrice(size.price))
    })).sort((a, b) => a.price - b.price) : null;
    const extras = cleanedExtras.map((extra) => ({
      id: extra.id, label: extra.label.slice(0, 60), desc: extra.desc.slice(0, 120), price: round2(extra.price)
    }));
    const summary = draft.summary
      || ingredients.slice(0, 3).map((key) => ING_LABELS[key]).join(' · ')
      || (catInfo && catInfo.caption) || 'Feito na casa';
    const wordBase = draft.word ? adminSlug(draft.word).replace(/-/g, '') : '';
    const word = (wordBase || (adminSlug(draft.name).split('-')[0] || '') || (catInfo && catInfo.cardWord) || 'casa').slice(0, 18);
    let id = draft.id;
    if (draft.isNew || !id) {
      const used = new Set(PRODUCTS.map((p) => p.id));
      id = uniqueIdFrom(adminSlug(draft.name) || `prato-${Date.now()}`, used);
    }
    const product = {
      id,
      name: draft.name.slice(0, 100),
      category: catInfo.id,
      word,
      itemLabel: (draft.itemLabel || catInfo.label || 'Prato').slice(0, 40),
      badge: draft.badge ? draft.badge.slice(0, 24) : null,
      badgeTone: draft.badge ? (['terracotta', 'green', 'butter'].includes(draft.badgeTone) ? draft.badgeTone : 'terracotta') : null,
      featured: Boolean(draft.featured),
      description: draft.description,
      ingredients,
      summary,
      serves: (draft.serves || (catInfo.id === 'pizzas' ? 'Serve 2 a 3 pessoas' : 'Serve 1 pessoa')).slice(0, 60),
      prep: (draft.prep || '20–30 min').slice(0, 40),
      sizes,
      extras,
      note: draft.note ? draft.note.slice(0, 160) : null
    };
    if (!sizes) product.price = round2(singlePrice);
    if (draft.image) product.image = draft.image;
    else if (draft.isNew) product.image = 'assets/img/pizza-margherita.webp';

    const wasNew = draft.isNew || !PRODUCTS.some((p) => p.id === product.id);
    if (wasNew) PRODUCTS.push(product);
    else {
      const index = PRODUCTS.findIndex((p) => p.id === product.id);
      if (index !== -1) PRODUCTS[index] = product;
      else PRODUCTS.push(product);
    }
    const persisted = saveMenuData();
    refreshStorefrontAfterMenuChange();
    adminView = 'list';
    adminDraft = null;
    adminConfirmDelete = null;
    adminConfirmRestore = false;
    renderAdmin();
    const layer = $('#admin-layer');
    if (layer) layer.scrollTop = 0;
    const shell = $('.admin-shell');
    if (shell) shell.focus({ preventScroll: true });
    if (!persisted) showToast('Prato aplicado, mas o armazenamento local está cheio — reduza o tamanho das imagens.');
    else showToast(wasNew ? 'Prato adicionado ao cardápio' : 'Alterações salvas no cardápio');
  }

  function deleteAdminProduct(id) {
    const index = PRODUCTS.findIndex((p) => p.id === id);
    if (index === -1) return;
    const name = PRODUCTS[index].name;
    PRODUCTS.splice(index, 1);
    const persisted = saveMenuData();
    refreshStorefrontAfterMenuChange();
    adminConfirmDelete = null;
    renderAdmin();
    const layer = $('#admin-layer');
    if (layer) layer.scrollTop = 0;
    showToast(persisted ? `${name} removido do cardápio` : `${name} removido desta sessão (armazenamento cheio)`);
  }
  function restoreDefaultMenu() {
    PRODUCTS.splice(0, PRODUCTS.length, ...JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)));
    try { localStorage.removeItem(MENU_STORAGE_KEY); } catch (err) { /* sem armazenamento local */ }
    refreshStorefrontAfterMenuChange();
    adminView = 'list';
    adminDraft = null;
    adminConfirmDelete = null;
    adminConfirmRestore = false;
    adminQuery = '';
    renderAdmin();
    const layer = $('#admin-layer');
    if (layer) layer.scrollTop = 0;
    showToast('Cardápio original restaurado');
  }
  function refreshStorefrontAfterMenuChange() {
    state.favorites = state.favorites.filter((id) => PRODUCTS.some((p) => p.id === id));
    state.cart = state.cart.filter((item) => Boolean(productById(item.id)));
    if (state.modal && !productById(state.modal.productId)) closeProduct({ restore: false });
    saveState();
    if (state.category !== 'destaques' && !CATEGORIES.some((c) => c.id === state.category)) state.category = 'destaques';
    renderMenu();
    syncFavoriteUI();
    syncCartUI();
    if (isOpen('cart-layer')) renderCart();
    const slides = availableHeroSlides();
    if (state.heroIndex >= slides.length) state.heroIndex = 0;
    renderHeroDots();
    applyHero(state.heroIndex);
  }

  function applyAdminImageData(dataUrl) {
    if (!adminDraft) return;
    adminDraft.image = dataUrl;
    adminDraft.imagePreview = dataUrl;
    const preview = $('#admin-image-preview');
    if (preview) preview.src = dataUrl;
  }
  function handleAdminImageUpload(file) {
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp|gif)$/i.test(file.type || '')) { showToast('Use uma imagem PNG, JPG, WEBP ou GIF.'); return; }
    if (file.size > 15 * 1024 * 1024) { showToast('Imagem muito grande (máximo de 15 MB).'); return; }
    const reader = new FileReader();
    reader.onerror = () => showToast('Não foi possível ler a imagem.');
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => showToast('Não foi possível abrir a imagem.');
      image.onload = () => {
        const maxSide = 560;
        const sourceW = image.naturalWidth || image.width || maxSide;
        const sourceH = image.naturalHeight || image.height || maxSide;
        const scale = Math.min(1, maxSide / Math.max(sourceW, sourceH));
        const width = Math.max(1, Math.round(sourceW * scale));
        const height = Math.max(1, Math.round(sourceH * scale));
        try {
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) { applyAdminImageData(String(reader.result)); return; }
          ctx.fillStyle = '#171020';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(image, 0, 0, width, height);
          applyAdminImageData(canvas.toDataURL('image/jpeg', 0.82));
        } catch (err) {
          applyAdminImageData(String(reader.result));
        }
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function handleAdminClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('#admin-close')) {
      event.preventDefault();
      closeAdmin();
      return;
    }
    if (target.closest('#admin-lock')) {
      event.preventDefault();
      lockAdmin();
      return;
    }
    if (target.closest('[data-admin-back]')) {
      event.preventDefault();
      backToAdminList();
      return;
    }
    if (target.closest('[data-admin-new]')) {
      event.preventDefault();
      openAdminForm(null);
      return;
    }
    const editBtn = target.closest('[data-admin-edit]');
    if (editBtn) {
      event.preventDefault();
      openAdminForm(editBtn.dataset.adminEdit);
      return;
    }
    const deleteBtn = target.closest('[data-admin-delete]');
    if (deleteBtn) {
      event.preventDefault();
      const id = deleteBtn.dataset.adminDelete;
      if (adminConfirmDelete === id) deleteAdminProduct(id);
      else {
        adminConfirmDelete = id;
        adminConfirmRestore = false;
        renderAdmin();
        const again = $(`.admin-item[data-admin-id="${id}"] [data-admin-delete]`);
        if (again) again.focus({ preventScroll: true });
      }
      return;
    }
    if (target.closest('[data-admin-restore]')) {
      event.preventDefault();
      if (adminConfirmRestore) restoreDefaultMenu();
      else {
        adminConfirmRestore = true;
        adminConfirmDelete = null;
        renderAdmin();
        const restoreBtn = $('[data-admin-restore]');
        if (restoreBtn) restoreBtn.focus({ preventScroll: true });
      }
      return;
    }
    if (target.closest('[data-add-size]')) {
      event.preventDefault();
      const form = $('#admin-form');
      if (!form) return;
      const hasSizes = form.elements.hasSizes;
      if (hasSizes) hasSizes.checked = true;
      const single = $('.admin-single-wrap', form);
      const wrap = $('.admin-sizes-wrap', form);
      if (single) single.hidden = true;
      if (wrap) wrap.hidden = false;
      const repeater = $('#admin-sizes-repeater');
      if (repeater) {
        repeater.insertAdjacentHTML('beforeend', adminSizeRowMarkup({}));
        const row = repeater.lastElementChild;
        const label = row ? row.querySelector('[data-size-field="label"]') : null;
        if (label) label.focus({ preventScroll: true });
      }
      return;
    }
    const removeSize = target.closest('[data-remove-size]');
    if (removeSize) {
      event.preventDefault();
      const row = removeSize.closest('[data-size-row]');
      if (row) row.remove();
      const addSize = $('[data-add-size]');
      if (addSize) addSize.focus({ preventScroll: true });
      return;
    }
    if (target.closest('[data-add-extra]')) {
      event.preventDefault();
      const repeater = $('#admin-extras-repeater');
      if (repeater) {
        repeater.insertAdjacentHTML('beforeend', adminExtraRowMarkup({}));
        const row = repeater.lastElementChild;
        const label = row ? row.querySelector('[data-extra-field="label"]') : null;
        if (label) label.focus({ preventScroll: true });
      }
      return;
    }
    const removeExtra = target.closest('[data-remove-extra]');
    if (removeExtra) {
      event.preventDefault();
      const row = removeExtra.closest('[data-extra-row]');
      if (row) row.remove();
      const addExtra = $('[data-add-extra]');
      if (addExtra) addExtra.focus({ preventScroll: true });
      return;
    }
    if (target.closest('[data-admin-pick-image]')) {
      event.preventDefault();
      const input = $('#admin-image-input');
      if (input) input.click();
      return;
    }
    if (target.closest('[data-admin-image-default]')) {
      event.preventDefault();
      if (!adminDraft) return;
      adminDraft.image = adminDraft.defaultImage;
      adminDraft.imagePreview = adminDraft.defaultImage;
      const preview = $('#admin-image-preview');
      if (preview) preview.src = adminDraft.defaultImage;
      showToast('Imagem padrão aplicada');
    }
  }
  function handleAdminSubmit(event) {
    const form = event.target;
    if (!form) return;
    if (form.id === 'admin-login-form') {
      event.preventDefault();
      attemptAdminLogin(form);
      return;
    }
    if (form.id === 'admin-form') {
      event.preventDefault();
      submitAdminForm();
    }
  }
  function handleAdminChange(event) {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.id === 'admin-image-input') {
      const file = target.files && target.files[0];
      handleAdminImageUpload(file);
      target.value = '';
      return;
    }
    if (target.name === 'hasSizes' && target.type === 'checkbox') {
      const form = target.form;
      if (!form) return;
      const single = $('.admin-single-wrap', form);
      const wrap = $('.admin-sizes-wrap', form);
      if (single) single.hidden = target.checked;
      if (wrap) wrap.hidden = !target.checked;
      if (target.checked) {
        const repeater = $('#admin-sizes-repeater');
        if (repeater && !repeater.querySelector('[data-size-row]')) {
          repeater.insertAdjacentHTML('beforeend', adminSizeRowMarkup({}));
        }
        const label = $('#admin-sizes-repeater [data-size-field="label"]');
        if (label) label.focus({ preventScroll: true });
      } else {
        const price = $('#admin-price');
        if (price) { price.focus({ preventScroll: true }); price.select(); }
      }
    }
  }
  function handleAdminInput(event) {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.id === 'admin-search-input') {
      adminQuery = target.value;
      applyAdminFilter();
      return;
    }
    const errorBox = $('#admin-form-error');
    if (errorBox && !errorBox.hidden) errorBox.hidden = true;
  }
  function initAdmin() {
    const layer = $('#admin-layer');
    if (!layer) return;
    layer.addEventListener('click', handleAdminClick);
    layer.addEventListener('submit', handleAdminSubmit);
    layer.addEventListener('change', handleAdminChange);
    layer.addEventListener('input', handleAdminInput);
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    const start = () => {
      navigator.serviceWorker.register('sw.js').catch(() => { /* sem service worker: app segue funcionando */ });
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
  }

  function applyLaunchParams() {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('cat');
    const openBag = params.get('sacola') === '1';
    if (cat && CATEGORIES.some((c) => c.id === cat)) {
      state.category = cat;
      state.favOnly = false;
      state.query = '';
    }
    if (params.has('cat') || params.has('sacola')) {
      params.delete('cat');
      params.delete('sacola');
      const qs = params.toString();
      const clean = window.location.pathname + (qs ? `?${qs}` : '') + window.location.hash;
      try { window.history.replaceState(null, '', clean); } catch (err) { /* URL não alterada */ }
    }
    renderMenu();
    if (cat && CATEGORIES.some((c) => c.id === cat)) {
      setTimeout(() => scrollToMenu(false), 80);
    }
    if (openBag) {
      setTimeout(() => openCart(), 140);
    }
  }

  function initEvents() {
    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('keydown', handleKeydown);

    const productLayer = $('#product-modal');
    if (productLayer) {
      productLayer.addEventListener('click', handleProductClick);
      productLayer.addEventListener('change', handleProductChange);
      productLayer.addEventListener('input', handleProductInput);
    }
    const cartLayer = $('#cart-layer');
    if (cartLayer) {
      cartLayer.addEventListener('click', handleCartClick);
      cartLayer.addEventListener('submit', handleCartSubmit);
      cartLayer.addEventListener('input', handleCartInput);
    }
    const checkoutLayer = $('#checkout-layer');
    if (checkoutLayer) {
      checkoutLayer.addEventListener('click', handleCheckoutClick);
      checkoutLayer.addEventListener('submit', handleCheckoutSubmit);
      checkoutLayer.addEventListener('change', handleCheckoutChange);
      checkoutLayer.addEventListener('input', handleCheckoutInput);
    }
    const installLayer = $('#install-modal');
    if (installLayer) installLayer.addEventListener('click', handleInstallClick);
    initAdmin();

    window.addEventListener('online', () => updateOnlineUI(true));
    window.addEventListener('offline', () => updateOnlineUI(false));
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredPrompt = event;
      if (isOpen('install-modal')) refreshInstallModal();
    });
    window.addEventListener('appinstalled', () => { markInstalled(true); });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateMnavSpy, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearTimeout(heroAutoTimer);
      else scheduleHero();
    });

    const heroStage = $('#hero-stage');
    if (heroStage) {
      heroStage.addEventListener('pointerenter', () => { heroPaused = true; clearTimeout(heroAutoTimer); });
      heroStage.addEventListener('pointerleave', () => { heroPaused = false; scheduleHero(); });
    }
    initSearch();
  }

  function init() {
    loadMenuData();
    loadState();
    renderMenu();
    renderHeroDots();
    applyHero(state.heroIndex);
    syncCartUI();
    initInstall();
    initEvents();
    updateOnlineUI(false);
    updateHeaderState();
    applyLaunchParams();
    const yearEl = $('#footer-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
    registerServiceWorker();
    scheduleHero();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
