/* =========================================================
   app.js – ShopEase application logic (vanilla ES6+)
   Modules: helpers · Cart · templates · views · router · UI
   ========================================================= */
(function () {
  'use strict';

  const { CATEGORIES, BANNERS, PRODUCTS } = window.SHOP_DATA;

  /* ---------------------------------------------------------
     Helpers
     --------------------------------------------------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const app = $('#app');

  const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const finalPrice = p => p.price * (1 - (p.discount || 0) / 100);
  const getProduct = id => PRODUCTS.find(p => p.id === Number(id));
  const getCategory = id => CATEGORIES.find(c => c.id === id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const FREE_SHIP_ABOVE = 999;
  const SHIP_FEE = 59;
  const MAX_QTY = 10;

  /* ---------------------------------------------------------
     Cart module (FR-17 … FR-24) – persisted in localStorage
     --------------------------------------------------------- */
  const CART_KEY = 'shopease_cart_v1';

  const Cart = {
    items: [], // [{ productId, size, qty }]

    load() {
      try {
        const data = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
        this.items = Array.isArray(data) ? data.filter(i => getProduct(i.productId)) : [];
      } catch (e) { this.items = []; }
    },
    save() {
      try { localStorage.setItem(CART_KEY, JSON.stringify(this.items)); } catch (e) { /* storage unavailable */ }
    },
    key: i => i.productId + '|' + i.size,
    find(key) { return this.items.find(i => this.key(i) === key); },

    add(productId, size, qty = 1) {
      const p = getProduct(productId);
      if (!p) return;
      size = size || p.sizes[0];
      const existing = this.find(productId + '|' + size);
      if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + qty);
      else this.items.push({ productId: p.id, size, qty: Math.min(MAX_QTY, qty) });
      this.changed();
    },
    setQty(key, qty) {
      const item = this.find(key);
      if (!item) return;
      item.qty = Math.max(1, Math.min(MAX_QTY, qty));
      this.changed();
    },
    remove(key) {
      this.items = this.items.filter(i => this.key(i) !== key);
      this.changed();
    },
    clear() { this.items = []; this.changed(); },

    count() { return this.items.reduce((n, i) => n + i.qty, 0); },
    totals() {
      let mrp = 0, pay = 0;
      this.items.forEach(i => {
        const p = getProduct(i.productId);
        mrp += p.price * i.qty;
        pay += finalPrice(p) * i.qty;
      });
      const discount = mrp - pay;
      const delivery = pay === 0 || pay >= FREE_SHIP_ABOVE ? 0 : SHIP_FEE;
      return { mrp, discount, delivery, pay, grand: pay + delivery };
    },
    changed() {
      this.save();
      updateBadge(true);
      if (currentRoute.name === 'cart') viewCart();
    }
  };

  /* ---------------------------------------------------------
     Reusable templates
     --------------------------------------------------------- */
  function productCard(p) {
    const fp = finalPrice(p);
    const cat = getCategory(p.categoryId);
    return `
      <article class="card">
        <a class="card-img" href="#/product/${p.id}" aria-label="View ${esc(p.name)}">
          <img src="${p.image}" alt="${esc(p.name)}" loading="lazy">
          ${p.discount ? `<span class="tag">${p.discount}% OFF</span>` : ''}
          ${p.bestseller ? `<span class="tag best">★ Best Seller</span>` : ''}
        </a>
        <div class="card-body">
          <span class="card-cat">${cat.name}</span>
          <h3><a href="#/product/${p.id}">${esc(p.name)}</a></h3>
          <div class="price">
            <strong>${money(fp)}</strong>
            ${p.discount ? `<s>${money(p.price)}</s>` : ''}
          </div>
          <button class="btn btn-primary btn-block" data-action="add" data-id="${p.id}">Add to Cart</button>
        </div>
      </article>`;
  }

  function emptyState(icon, title, text, buttons = '') {
    return `<div class="empty"><div class="big">${icon}</div><h3>${title}</h3><p>${text}</p>${buttons}</div>`;
  }

  /* ---------------------------------------------------------
     Views
     --------------------------------------------------------- */
  let cleanup = null; // stops timers of the previous view

  /* ---- Home (FR-01, FR-04, FR-06) ---- */
  function viewHome() {
    const featured = PRODUCTS.filter(p => p.bestseller).slice(0, 8);
    const deals = [...PRODUCTS].sort((a, b) => b.discount - a.discount).slice(0, 4);

    app.innerHTML = `
      <section class="hero" id="hero" aria-roledescription="carousel" aria-label="Current offers">
        ${BANNERS.map((b, i) => `
          <div class="slide ${i === 0 ? 'active' : ''}" style="background:${b.gradient}">
            <div class="container slide-inner">
              <div class="slide-text">
                <span class="eyebrow">${esc(b.eyebrow)}</span>
                <h1>${esc(b.title)}</h1>
                <p>${esc(b.discountText)}</p>
                <a class="btn" href="${b.linkTo}">${esc(b.label)} →</a>
              </div>
              <img class="slide-art" src="${b.image}" alt="">
            </div>
          </div>`).join('')}
        <button class="hero-arrow prev" aria-label="Previous offer">‹</button>
        <button class="hero-arrow next" aria-label="Next offer">›</button>
        <div class="dots">${BANNERS.map((_, i) => `<button class="dot ${i === 0 ? 'active' : ''}" aria-label="Go to offer ${i + 1}"></button>`).join('')}</div>
      </section>

      <section class="container perks">
        <div class="perk"><span class="ico">🚚</span><div><strong>Free Delivery</strong><small>On orders above ₹${FREE_SHIP_ABOVE}</small></div></div>
        <div class="perk"><span class="ico">🔁</span><div><strong>Easy Returns</strong><small>7-day hassle-free</small></div></div>
        <div class="perk"><span class="ico">🔒</span><div><strong>Secure Shopping</strong><small>Safe &amp; trusted</small></div></div>
        <div class="perk"><span class="ico">🏷️</span><div><strong>Best Prices</strong><small>Up to 40% off</small></div></div>
      </section>

      <section class="container section">
        <div class="section-head"><div><h2>Shop by Category</h2><p>Find the perfect fit for everyone</p></div></div>
        <div class="cat-grid">
          ${CATEGORIES.map(c => `
            <a class="cat-card" href="#/category/${c.id}" style="background:${c.gradient}">
              <img src="${c.bannerImage}" alt="">
              <div class="cat-info"><h3>${c.icon} ${c.name}</h3><span>${PRODUCTS.filter(p => p.categoryId === c.id).length} styles →</span></div>
            </a>`).join('')}
        </div>
      </section>

      <section class="container section" style="padding-top:8px">
        <div class="section-head"><div><h2>Best Sellers</h2><p>Loved by our shoppers</p></div></div>
        <div class="grid">${featured.map(productCard).join('')}</div>
      </section>

      <section class="container section" style="padding-top:8px">
        <div class="section-head"><div><h2>🔥 Hot Deals</h2><p>Biggest discounts right now</p></div></div>
        <div class="grid">${deals.map(productCard).join('')}</div>
      </section>`;

    initCarousel();
    document.title = 'ShopEase – Online Fashion Store';
  }

  function initCarousel() {
    const hero = $('#hero');
    const slides = $$('.slide', hero);
    const dots = $$('.dot', hero);
    let i = 0, timer = null;

    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('active', k === i));
      dots.forEach((d, k) => d.classList.toggle('active', k === i));
    }
    function stop() { clearInterval(timer); }
    function start() { stop(); timer = setInterval(() => go(i + 1), 5000); }

    $('.prev', hero).addEventListener('click', () => { go(i - 1); start(); });
    $('.next', hero).addEventListener('click', () => { go(i + 1); start(); });
    dots.forEach((d, k) => d.addEventListener('click', () => { go(k); start(); }));
    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    start();
    cleanup = stop;
  }

  /* ---- Category listing (FR-07 … FR-10) ---- */
  function viewCategory(id) {
    const cat = getCategory(id);
    if (!cat) return view404();

    const state = { sort: 'default', price: 'all' };
    app.innerHTML = `
      <section class="page-banner" style="background:${cat.gradient}">
        <div class="container">
          <nav class="crumbs"><a href="#/">Home</a> › ${cat.name}</nav>
          <h1>${cat.icon} ${cat.title}</h1>
          <p id="count"></p>
        </div>
      </section>
      <section class="container section">
        <div class="toolbar">
          <div class="group">
            <label>Sort by
              <select id="sortSel">
                <option value="default">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="discount">Biggest Discount</option>
                <option value="name">Name: A – Z</option>
              </select>
            </label>
            <label>Price
              <select id="priceSel">
                <option value="all">All prices</option>
                <option value="0-999">Under ₹1,000</option>
                <option value="1000-1999">₹1,000 – ₹1,999</option>
                <option value="2000-99999">₹2,000 &amp; above</option>
              </select>
            </label>
          </div>
          <span class="result-count" id="resultCount"></span>
        </div>
        <div class="grid" id="grid"></div>
      </section>`;

    function draw() {
      let list = PRODUCTS.filter(p => p.categoryId === id);
      if (state.price !== 'all') {
        const [lo, hi] = state.price.split('-').map(Number);
        list = list.filter(p => { const f = finalPrice(p); return f >= lo && f <= hi + 0.99; });
      }
      const sorters = {
        'price-asc': (a, b) => finalPrice(a) - finalPrice(b),
        'price-desc': (a, b) => finalPrice(b) - finalPrice(a),
        discount: (a, b) => b.discount - a.discount,
        name: (a, b) => a.name.localeCompare(b.name)
      };
      if (sorters[state.sort]) list.sort(sorters[state.sort]);

      $('#grid').innerHTML = list.length
        ? list.map(productCard).join('')
        : emptyState('🔍', 'No products found', 'Nothing matches these filters. Try changing the price range.',
            '<button class="btn btn-primary" id="resetBtn">Reset filters</button>');
      $('#resultCount').textContent = `Showing ${list.length} product${list.length === 1 ? '' : 's'}`;
      $('#count').textContent = `${PRODUCTS.filter(p => p.categoryId === id).length} styles available`;
      const reset = $('#resetBtn');
      if (reset) reset.addEventListener('click', () => {
        state.sort = 'default'; state.price = 'all';
        $('#sortSel').value = 'default'; $('#priceSel').value = 'all';
        draw();
      });
    }
    $('#sortSel').addEventListener('change', e => { state.sort = e.target.value; draw(); });
    $('#priceSel').addEventListener('change', e => { state.price = e.target.value; draw(); });
    draw();
    document.title = `${cat.title} – ShopEase`;
  }

  /* ---- Product detail (FR-11 … FR-13) ---- */
  function viewProduct(id) {
    const p = getProduct(id);
    if (!p) return view404();
    const cat = getCategory(p.categoryId);
    const fp = finalPrice(p);
    const related = PRODUCTS.filter(x => x.categoryId === p.categoryId && x.id !== p.id).slice(0, 4);

    app.innerHTML = `
      <div class="container section">
        <nav class="crumbs dark"><a href="#/">Home</a> › <a href="#/category/${cat.id}">${cat.name}</a> › ${esc(p.name)}</nav>
        <div class="detail">
          <div class="detail-img">
            <img src="${p.image}" alt="${esc(p.name)}">
            ${p.discount ? `<span class="tag">${p.discount}% OFF</span>` : ''}
          </div>
          <div class="detail-info">
            <span class="card-cat">${cat.name} · ${p.type}</span>
            <h1>${esc(p.name)}</h1>
            <div class="detail-price">
              <strong>${money(fp)}</strong>
              ${p.discount ? `<s>${money(p.price)}</s><span class="off">${p.discount}% off</span>` : ''}
            </div>
            ${p.discount ? `<p class="save-note">You save ${money(p.price - fp)}</p>` : ''}
            <p class="desc">${esc(p.description)}</p>

            <div>
              <div class="opt-label">Select size</div>
              <div class="sizes" id="sizes" data-size="${p.sizes[0]}">
                ${p.sizes.map((s, i) => `<button class="size-btn ${i === 0 ? 'selected' : ''}" data-action="size" data-size="${s}">${s}</button>`).join('')}
              </div>
            </div>

            <div class="buy-row">
              <div class="stepper" aria-label="Quantity">
                <button data-action="pqty" data-delta="-1" aria-label="Decrease quantity" disabled>−</button>
                <span id="pQty">1</span>
                <button data-action="pqty" data-delta="1" aria-label="Increase quantity">+</button>
              </div>
              <button class="btn btn-primary" data-action="add-detail" data-id="${p.id}">🛒 Add to Cart</button>
              <a class="btn btn-outline" href="#/cart">Go to Cart</a>
            </div>

            <ul class="meta-list">
              <li>🚚 Free delivery on orders above ₹${FREE_SHIP_ABOVE}</li>
              <li>🔁 Easy 7-day returns</li>
              <li>✅ 100% genuine product</li>
            </ul>
          </div>
        </div>
      </div>

      <section class="container section" style="padding-top:0">
        <div class="section-head"><div><h2>You may also like</h2></div><a class="link-more" href="#/category/${cat.id}">View all ${cat.name} →</a></div>
        <div class="grid">${related.map(productCard).join('')}</div>
      </section>`;
    document.title = `${p.name} – ShopEase`;
  }

  /* ---- Search (FR-14 … FR-16) ---- */
  function searchProducts(q) {
    const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
    return PRODUCTS.filter(p => {
      const hay = [p.name, p.description, p.type, getCategory(p.categoryId).name, getCategory(p.categoryId).title].join(' ').toLowerCase();
      return tokens.every(t => hay.includes(t));
    });
  }

  function viewSearch(q) {
    q = (q || '').trim();
    if (!q) {
      app.innerHTML = `<div class="container section">${emptyState('🔎', 'Search ShopEase',
        'Type a product name such as “hoodie”, “jeans” or “dress” in the search bar.',
        CATEGORIES.map(c => `<a class="btn btn-outline" href="#/category/${c.id}">${c.name}</a>`).join(' '))}</div>`;
      document.title = 'Search – ShopEase';
      return;
    }
    const results = searchProducts(q);
    app.innerHTML = `
      <div class="container section">
        <div class="section-head">
          <div><h2>Results for “${esc(q)}”</h2><p>${results.length} product${results.length === 1 ? '' : 's'} found</p></div>
        </div>
        <div class="grid">
          ${results.length ? results.map(productCard).join('')
            : emptyState('😕', 'No matching products', `We couldn’t find anything for “${esc(q)}”. Check the spelling or try a broader word.`,
                '<a class="btn btn-primary" href="#/">Back to Home</a>')}
        </div>
      </div>`;
    document.title = `“${q}” – Search – ShopEase`;
  }

  /* ---- Cart (FR-18 … FR-24) ---- */
  function viewCart() {
    document.title = 'Your Cart – ShopEase';
    if (!Cart.items.length) {
      app.innerHTML = `<div class="container section"><div class="section-head"><h2>🛒 Shopping Cart</h2></div>
        ${emptyState('🛍️', 'Your cart is empty', 'Looks like you haven’t added anything yet. Let’s fix that!',
          '<a class="btn btn-primary" href="#/">Continue Shopping</a>')}</div>`;
      return;
    }
    const t = Cart.totals();
    const toFree = Math.max(0, FREE_SHIP_ABOVE - t.pay);
    const pct = Math.min(100, (t.pay / FREE_SHIP_ABOVE) * 100);

    app.innerHTML = `
      <div class="container section">
        <div class="section-head"><div><h2>🛒 Shopping Cart</h2><p>${Cart.count()} item${Cart.count() === 1 ? '' : 's'}</p></div>
          <a class="link-more" href="#/">← Continue shopping</a></div>
        <div class="cart-layout">
          <div class="cart-list">
            ${Cart.items.map(i => {
              const p = getProduct(i.productId), fp = finalPrice(p), k = Cart.key(i);
              return `
              <article class="cart-item">
                <a href="#/product/${p.id}"><img src="${p.image}" alt="${esc(p.name)}"></a>
                <div class="ci-info">
                  <h3><a href="#/product/${p.id}">${esc(p.name)}</a></h3>
                  <div class="ci-meta">Size: ${esc(i.size)} · ${getCategory(p.categoryId).name}</div>
                  <div class="ci-price"><strong>${money(fp)}</strong>${p.discount ? `<s>${money(p.price)}</s>` : ''}</div>
                </div>
                <div class="ci-side">
                  <div class="stepper">
                    <button data-action="dec" data-key="${k}" aria-label="Decrease quantity" ${i.qty <= 1 ? 'disabled' : ''}>−</button>
                    <span>${i.qty}</span>
                    <button data-action="inc" data-key="${k}" aria-label="Increase quantity" ${i.qty >= MAX_QTY ? 'disabled' : ''}>+</button>
                  </div>
                  <div class="ci-sub">${money(fp * i.qty)}</div>
                  <button class="remove-btn" data-action="remove" data-key="${k}">🗑 Remove</button>
                </div>
              </article>`;
            }).join('')}
          </div>

          <aside class="summary" aria-label="Order summary">
            <h3>Order Summary</h3>
            <div class="row"><span>Price (${Cart.count()} items)</span><span>${money(t.mrp)}</span></div>
            <div class="row discount"><span>Discount</span><span>− ${money(t.discount)}</span></div>
            <div class="row"><span>Delivery</span><span>${t.delivery ? money(t.delivery) : 'FREE'}</span></div>
            <div class="row total"><span>Total</span><span>${money(t.grand)}</span></div>
            <div class="ship-note ${toFree ? '' : 'ok'}">
              ${toFree ? `Add <strong>${money(toFree)}</strong> more for FREE delivery` : '🎉 You’ve unlocked FREE delivery!'}
              ${toFree ? `<div class="progress"><i style="width:${pct}%"></i></div>` : ''}
            </div>
            <button class="btn btn-accent btn-block" data-action="checkout">Proceed to Checkout</button>
            <button class="link-btn" data-action="clear">Clear cart</button>
          </aside>
        </div>
      </div>`;
  }

  function view404() {
    app.innerHTML = `<div class="container section">${emptyState('🧭', 'Page not found', 'The page you’re looking for doesn’t exist.',
      '<a class="btn btn-primary" href="#/">Go Home</a>')}</div>`;
    document.title = 'Not found – ShopEase';
  }

  /* ---------------------------------------------------------
     Router (hash based: #/, #/category/men, #/product/3, #/search/q, #/cart)
     --------------------------------------------------------- */
  let currentRoute = { name: 'home', arg: '' };

  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [name, ...rest] = raw.split('/');
    let arg = rest.join('/');
    try { arg = decodeURIComponent(arg); } catch (e) { /* keep raw */ }
    return { name: name || 'home', arg };
  }

  function router() {
    if (cleanup) { cleanup(); cleanup = null; }
    currentRoute = parseRoute();
    const { name, arg } = currentRoute;

    const routes = {
      home: viewHome,
      category: () => viewCategory(arg),
      product: () => viewProduct(arg),
      search: () => viewSearch(arg),
      cart: viewCart
    };
    (routes[name] || view404)();

    // UI sync
    closeMenus();
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    $$('.nav [data-nav]').forEach(el => el.classList.toggle('active', el.dataset.nav === name));
    const si = $('#searchInput');
    if (document.activeElement !== si) si.value = name === 'search' ? arg : '';
  }

  /* ---------------------------------------------------------
     UI: header, menus, search, toasts, global click handling
     --------------------------------------------------------- */
  function updateBadge(bump) {
    const b = $('#cartBadge');
    b.textContent = Cart.count();
    if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
  }

  function toast(msg, withCartLink) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<span>${msg}</span>${withCartLink ? '<a href="#/cart">View cart</a>' : ''}`;
    $('#toasts').appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 2600);
  }

  function closeMenus() {
    $('#nav').classList.remove('open');
    $('#hamburger').setAttribute('aria-expanded', 'false');
    $('#dropdown').classList.remove('open');
    $('#dropToggle').setAttribute('aria-expanded', 'false');
  }

  // Hamburger (FR-03)
  $('#hamburger').addEventListener('click', () => {
    const open = $('#nav').classList.toggle('open');
    $('#hamburger').setAttribute('aria-expanded', String(open));
  });
  // Categories dropdown
  $('#dropToggle').addEventListener('click', e => {
    e.stopPropagation();
    const open = $('#dropdown').classList.toggle('open');
    $('#dropToggle').setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('#dropdown')) { $('#dropdown').classList.remove('open'); $('#dropToggle').setAttribute('aria-expanded', 'false'); }
    if (!e.target.closest('#nav') && !e.target.closest('#hamburger')) {
      $('#nav').classList.remove('open'); $('#hamburger').setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenus(); });
  window.addEventListener('scroll', () => $('#header').classList.toggle('scrolled', window.scrollY > 8), { passive: true });

  // Live search (FR-15)
  const searchInput = $('#searchInput');
  let searchTimer;
  function goSearch() {
    const q = searchInput.value.trim();
    if (!q) { if (currentRoute.name === 'search') location.hash = '#/search/'; return; }
    const target = '#/search/' + encodeURIComponent(q);
    if (currentRoute.name === 'search') location.replace(target); // avoid history spam while typing
    else location.hash = target;
  }
  searchInput.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(goSearch, 200); });
  $('#searchForm').addEventListener('submit', e => { e.preventDefault(); clearTimeout(searchTimer); goSearch(); });

  // Footer info links
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-toast]');
    if (t) { e.preventDefault(); toast(t.dataset.toast); }
  });

  // Delegated click actions
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const { action, id, key } = el.dataset;

    switch (action) {
      case 'add': {
        Cart.add(Number(id), null, 1);
        const p = getProduct(id);
        toast(`✅ <strong>${esc(p.name)}</strong> added`, true);
        const old = el.textContent;
        el.textContent = '✓ Added'; el.classList.add('added');
        setTimeout(() => { el.textContent = old; el.classList.remove('added'); }, 1200);
        break;
      }
      case 'size': {
        const wrap = $('#sizes');
        $$('.size-btn', wrap).forEach(b => b.classList.toggle('selected', b === el));
        wrap.dataset.size = el.dataset.size;
        break;
      }
      case 'pqty': {
        const span = $('#pQty');
        const next = Math.max(1, Math.min(MAX_QTY, Number(span.textContent) + Number(el.dataset.delta)));
        span.textContent = next;
        $$('[data-action="pqty"]')[0].disabled = next <= 1;
        $$('[data-action="pqty"]')[1].disabled = next >= MAX_QTY;
        break;
      }
      case 'add-detail': {
        const qty = Number($('#pQty').textContent);
        Cart.add(Number(id), $('#sizes').dataset.size, qty);
        toast(`✅ Added ${qty} × <strong>${esc(getProduct(id).name)}</strong>`, true);
        break;
      }
      case 'inc': { const i = Cart.find(key); if (i) Cart.setQty(key, i.qty + 1); break; }
      case 'dec': { const i = Cart.find(key); if (i) Cart.setQty(key, i.qty - 1); break; }
      case 'remove': Cart.remove(key); toast('🗑 Item removed from cart'); break;
      case 'clear': if (confirm('Remove all items from your cart?')) { Cart.clear(); toast('Cart cleared'); } break;
      case 'checkout': toast('Checkout & payments are out of scope for this demo 🙂'); break;
    }
  });

  /* ---------------------------------------------------------
     Boot
     --------------------------------------------------------- */
  Cart.load();
  updateBadge(false);
  window.addEventListener('hashchange', router);
  window.addEventListener('storage', e => { if (e.key === CART_KEY) { Cart.load(); updateBadge(false); if (currentRoute.name === 'cart') viewCart(); } });
  router();
})();
