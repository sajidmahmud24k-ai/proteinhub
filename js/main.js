/* ============ PROTEIN HUB — main.js ============ */
const WA_NUMBER = '8801600361233'; // WhatsApp number (country code + number, no + or spaces)

/* ---- Product data — edit here. Add a number to "price" to show prices and totals. ---- */
const PRODUCTS = [
  { id:'beef',         name:'Premium Beef',        bn:'গরুর মাংস',          cat:'Beef',    img:'assets/gallery-beef.jpg',         price:null, unit:'kg', desc:'Halal-prepared beef, selected with care for everyday cooking.' },
  { id:'beef-cuts',    name:'Ready-to-Cook Beef',  bn:'রেডি টু কুক গরুর মাংস', cat:'Beef',    img:'assets/gallery-beef-cuts.jpg',    price:null, unit:'kg', desc:'Neatly cut beef, ready for your pot.' },
  { id:'mutton',       name:'Fresh Mutton',        bn:'খাসির মাংস',         cat:'Mutton',  img:'assets/gallery-mutton.jpg',       price:null, unit:'kg', desc:'Quality mutton cuts for special meals.' },
  { id:'chicken',      name:'Ready-to-Cook Chicken', bn:'রেডি টু কুক মুরগি',   cat:'Chicken', img:'assets/gallery-chicken.jpg',      price:null, unit:'pc', desc:'Whole chicken, cleaned and ready to cook.' },
  { id:'chicken-cuts', name:'Chicken Cuts',        bn:'মুরগির মাংস',        cat:'Chicken', img:'assets/gallery-chicken-cuts.jpg', price:null, unit:'kg', desc:'Convenient chicken pieces for quick, healthy meals.' },
  { id:'seafood',      name:'Seafood Selection',   bn:'সামুদ্রিক মাছ',      cat:'Seafood', img:'assets/gallery-seafood.jpg',      price:null, unit:'kg', desc:'A variety of sea fish and prawns to explore.' },
  { id:'eggs',         name:'Farm Fresh Eggs',     bn:'স্বাস্থ্যকর ডিম',     cat:'Eggs',    img:'assets/gallery-eggs.jpg',         price:null, unit:'dozen', desc:'Start your morning with protein-rich eggs.' }
];
const CATS = ['All','Beef','Mutton','Chicken','Seafood','Eggs'];

const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d){ try{ return JSON.parse(localStorage.getItem(k)) ?? d }catch(e){ return d } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)) }catch(e){} }
};
const getCart = () => store.get('ph_cart', []);
const getWish = () => store.get('ph_wish', []);
const money = n => '৳' + n.toLocaleString('en-US');

/* ---- Toast ---- */
function toast(msg, icon='bi-check-circle-fill'){
  let t = $('.toast-msg');
  if(!t){ t = document.createElement('div'); t.className = 'toast-msg'; document.body.appendChild(t) }
  t.innerHTML = `<i class="bi ${icon}"></i><span>${msg}</span>`;
  t.classList.add('show'); clearTimeout(window._t); window._t = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---- Badges ---- */
function updateBadges(bump){
  const c = getCart().reduce((a,x) => a + x.qty, 0), w = getWish().length;
  [['.cart-count', c], ['.wish-count', w]].forEach(([sel, n]) => $$(sel).forEach(e => {
    e.textContent = n; e.hidden = !n;
    if(bump){ e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump') }
  }));
}

/* ---- Cart / wishlist actions ---- */
function addToCart(id, qty=1){
  const p = PRODUCTS.find(x => x.id === id); if(!p) return;
  const c = getCart(), it = c.find(x => x.id === id);
  it ? it.qty += qty : c.push({ id, qty });
  store.set('ph_cart', c); updateBadges(true); toast(`${p.name} added to your cart`, 'bi-bag-check-fill');
}
function toggleWish(id){
  let w = getWish(); const p = PRODUCTS.find(x => x.id === id);
  if(w.includes(id)){ w = w.filter(x => x !== id); toast(`${p.name} removed from wishlist`, 'bi-heartbreak') }
  else { w.push(id); toast(`${p.name} saved to wishlist`, 'bi-heart-fill') }
  store.set('ph_wish', w); updateBadges(true);
  $$(`[data-wish="${id}"]`).forEach(b => b.classList.toggle('on', w.includes(id)));
  if(document.body.dataset.page === 'wishlist') renderWishlist();
}

/* ---- Product card ---- */
function card(p){
  const on = getWish().includes(p.id);
  const price = p.price ? `<span class="price">${money(p.price)}<small> / ${p.unit}</small></span>` : `<span class="price"><small>Ask for price</small></span>`;
  return `<div class="col-6 col-lg-4 col-xl-3 rv z" style="--d:${(Math.random()*160)|0}ms"><article class="pcard">
    <div class="pimg" data-view="${p.id}"><img src="${p.img}" alt="${p.name}" loading="lazy"><span class="pcat">${p.cat}</span></div>
    <button class="wish ${on ? 'on' : ''}" data-wish="${p.id}" aria-label="Save ${p.name} to wishlist"><i class="bi bi-heart"></i></button>
    <div class="pbody"><span class="bn">${p.bn}</span><h3>${p.name}</h3><p>${p.desc}</p>
    <div class="pfoot">${price}</div><div class="p-actions"><button class="add" data-add="${p.id}"><i class="bi bi-bag-plus"></i><span>Add</span></button><button class="buy-now" data-buy="${p.id}"><i class="bi bi-lightning-charge-fill"></i><span>Buy now</span></button></div></div></article></div>`;
}
function renderGrid(list, el, emptyMsg='No matching products'){
  el.innerHTML = list.length ? list.map(card).join('') : `<div class="col-12"><div class="empty"><i class="bi bi-search-heart"></i><h3 class="mt-3">${emptyMsg}</h3><p>Try another keyword or pick a different category.</p></div></div>`;
  observeReveal(el);
}

/* ---- Quick view modal ---- */
function quickView(id){
  const p = PRODUCTS.find(x => x.id === id); if(!p) return;
  let m = $('#qvModal');
  if(!m){
    m = document.createElement('div'); m.className = 'modal fade'; m.id = 'qvModal'; m.tabIndex = -1;
    m.innerHTML = '<div class="modal-dialog modal-dialog-centered modal-lg"><div class="modal-content"><div class="row g-0"><div class="col-md-6"><img class="modal-img" alt=""></div><div class="col-md-6 p-4 d-flex flex-column"><button type="button" class="btn-close ms-auto" data-bs-dismiss="modal" aria-label="Close"></button><span class="kicker mt-2 qv-cat"></span><h2 class="qv-name my-2" style="font-size:2rem"></h2><p class="qv-bn fw-bold text-success mb-1"></p><p class="qv-desc"></p><p class="small">Fresh stock and available cuts can change — message us for today\'s price and availability.</p><div class="mt-auto d-flex gap-2 flex-wrap"><button class="btn-ph qv-add"><i class="bi bi-bag-plus"></i> Add to cart</button><button class="icon-btn qv-wish" aria-label="Wishlist"><i class="bi bi-heart"></i></button></div></div></div></div></div>';
    document.body.appendChild(m);
  }
  $('.modal-img', m).src = p.img; $('.modal-img', m).alt = p.name;
  $('.qv-cat', m).textContent = p.cat; $('.qv-name', m).textContent = p.name; $('.qv-bn', m).textContent = p.bn; $('.qv-desc', m).textContent = p.desc;
  $('.qv-add', m).onclick = () => { addToCart(id); bootstrap.Modal.getInstance(m).hide() };
  $('.qv-wish', m).onclick = () => toggleWish(id);
  bootstrap.Modal.getOrCreateInstance(m).show();
}

/* ---- Global delegated clicks ---- */
document.addEventListener('click', e => {
  const buy = e.target.closest('[data-buy]'); if(buy){ const p = PRODUCTS.find(x => x.id === buy.dataset.buy); if(p){ const msg = `Hello Protein Hub, I would like to order:\n• ${p.name} (${p.bn}) × 1\n\nPlease confirm availability and price.`; window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener'); } return }
  const a = e.target.closest('[data-add]'); if(a){ addToCart(a.dataset.add); return }
  const w = e.target.closest('[data-wish]'); if(w){ toggleWish(w.dataset.wish); return }
  const v = e.target.closest('[data-view]'); if(v){ quickView(v.dataset.view) }
});

/* ---- Scroll reveal ---- */
let io;
function observeReveal(root=document){
  /* extra elements that should settle in on scroll */
  $$('.footer .foot-cta,.footer .row>div,.mvv', root).forEach(e => { const t = e.classList.contains('mvv') ? e : e; if(!t.classList.contains('rv') && !(t.parentElement && t.parentElement.classList.contains('rv'))) t.classList.add('rv') });
  if(!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion:reduce)').matches){ $$('.rv,.steps', root).forEach(e => e.classList.add('in')); return }
  /* two-way: cards settle in when they enter and re-play when you scroll back */
  io = io || new IntersectionObserver(es => es.forEach(en => {
    const t = en.target;
    if(en.isIntersecting){ t.classList.add('in'); t.classList.remove('from-top') }
    else { t.classList.toggle('from-top', en.boundingClientRect.top < 0); t.classList.remove('in') }
  }), { threshold:.1, rootMargin:'0px 0px -6% 0px' });
  $$('.rv,.steps', root).forEach(e => { if(!e.dataset.obs){ e.dataset.obs = 1; io.observe(e) } });
}

/* ---- Hero headline word reveal ---- */
function splitWords(){
  $$('[data-split]').forEach(h => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if(n.nodeType === 3){
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if(!t.trim()){ frag.append(t); return }
          const w = document.createElement('span'); w.className = 'w'; w.innerHTML = `<span style="--i:${i++}">${t}</span>`; frag.append(w);
        });
        n.replaceWith(frag);
      } else if(n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
    walk(h);
  });
}

/* ---- Search ---- */
function initSearch(){
  const form = $('#sbForm'), input = $('#sbInput'), list = $('#sbList'); if(!form) return;
  const hints = ['Search beef, mutton, chicken…', 'Try “fresh eggs”…', 'Looking for seafood?', 'গরুর মাংস, খাসি, মুরগি…'];
  let hi = 0, ci = 0, del = false, timer;
  const type = () => {
    if(document.activeElement === input || input.value){ timer = setTimeout(type, 600); return }
    const h = hints[hi];
    input.placeholder = h.slice(0, ci) + (ci % 2 ? '' : '');
    if(!del && ci < h.length){ ci++ } else if(!del){ del = true; timer = setTimeout(type, 1400); return }
    else if(ci > 0){ ci-- } else { del = false; hi = (hi + 1) % hints.length }
    timer = setTimeout(type, del ? 28 : 70);
  };
  type();

  let sel = -1;
  const match = q => { q = q.trim().toLowerCase(); return q ? PRODUCTS.filter(p => (p.name + ' ' + p.bn + ' ' + p.cat + ' ' + p.desc).toLowerCase().includes(q)) : [] };
  const open = html => { list.innerHTML = html; list.classList.add('open') };
  const close = () => { list.classList.remove('open'); sel = -1 };
  const popular = () => open('<div class="sb-tags">' + ['Beef', 'Mutton', 'Chicken', 'Seafood', 'Eggs'].map(c => `<a href="shop.html?cat=${c}">${c}</a>`).join('') + '</div><div class="sb-empty">Type to search our products</div>');
  const render = () => {
    const q = input.value, r = match(q);
    if(!q.trim()) return popular();
    open(r.length ? r.slice(0, 6).map(p => `<a class="sb-item" href="shop.html?q=${encodeURIComponent(p.name)}"><img src="${p.img}" alt=""><span><b>${p.name}</b><small>${p.bn} · ${p.cat}</small></span></a>`).join('')
                  : `<div class="sb-empty"><i class="bi bi-emoji-neutral"></i> Nothing found for “${q.replace(/[<>&]/g, '')}”</div>`);
    sel = -1;
  };
  input.addEventListener('focus', () => { input.placeholder = 'Search products…'; render() });
  input.addEventListener('input', render);
  input.addEventListener('keydown', e => {
    const items = $$('.sb-item', list);
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){
      if(!items.length) return; e.preventDefault();
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((it, i) => it.classList.toggle('active', i === sel));
    } else if(e.key === 'Enter' && sel > -1){ e.preventDefault(); items[sel].click() }
    else if(e.key === 'Escape'){ close(); input.blur() }
  });
  document.addEventListener('click', e => { if(!e.target.closest('.sb-wrap')) close() });
  form.addEventListener('submit', e => {
    e.preventDefault(); const q = input.value.trim(); close();
    if(document.body.dataset.page === 'shop'){ window.shopFilter && window.shopFilter({ q }) }
    else location.href = 'shop.html' + (q ? '?q=' + encodeURIComponent(q) : '');
  });
}

/* ---- Page: shop ---- */
function initShop(){
  const grid = $('#shopGrid'), pills = $('#shopPills'), count = $('#shopCount'); if(!grid) return;
  const params = new URLSearchParams(location.search);
  let state = { q: params.get('q') || '', cat: CATS.includes(params.get('cat')) ? params.get('cat') : 'All' };
  pills.innerHTML = CATS.map(c => `<button class="pill" data-cat="${c}">${c}</button>`).join('');
  const apply = () => {
    const q = state.q.trim().toLowerCase();
    const list = PRODUCTS.filter(p => (state.cat === 'All' || p.cat === state.cat) && (!q || (p.name + ' ' + p.bn + ' ' + p.cat + ' ' + p.desc).toLowerCase().includes(q)));
    $$('.pill', pills).forEach(b => b.classList.toggle('active', b.dataset.cat === state.cat));
    count.innerHTML = `Showing <b>${list.length}</b> of ${PRODUCTS.length} products` + (q ? ` for “<b>${state.q.replace(/[<>&]/g, '')}</b>”` : '');
    const inp = $('#sbInput'); if(inp && q && inp.value !== state.q) inp.value = state.q;
    renderGrid(list, grid);
  };
  pills.addEventListener('click', e => { const b = e.target.closest('.pill'); if(b){ state.cat = b.dataset.cat; apply() } });
  window.shopFilter = o => { state = { ...state, ...o }; apply(); grid.scrollIntoView({ behavior:'smooth', block:'start' }) };
  apply();
}

/* ---- Page: home ---- */
function initHome(){
  const g = $('#homeGrid'); if(g) renderGrid(PRODUCTS.slice(0, 4), g);
}

/* ---- Page: wishlist ---- */
function renderWishlist(){
  const grid = $('#wishGrid'); if(!grid) return;
  const list = PRODUCTS.filter(p => getWish().includes(p.id));
  if(!list.length){ grid.innerHTML = '<div class="col-12"><div class="empty"><i class="bi bi-heart"></i><h2 class="mt-3" style="font-size:1.8rem">Your wishlist is empty</h2><p>Tap the heart on any product to save it here.</p><a href="shop.html" class="btn-ph">Browse the shop <i class="bi bi-arrow-right"></i></a></div></div>'; return }
  renderGrid(list, grid);
}

/* ---- Page: cart ---- */
function renderCart(){
  const box = $('#cartLines'); if(!box) return;
  const cart = getCart().filter(i => PRODUCTS.some(p => p.id === i.id));
  const sum = $('#cartSummary'), head = $('#cartHead'), bar = $('#cartBar'), back = $('#cartBack');
  const sug = $('#cartSuggest');
  if(sug){
    const pool = PRODUCTS.filter(p => !cart.some(i => i.id === p.id)).slice(0, 4);
    $('#cartSuggestWrap').hidden = !pool.length; sug.innerHTML = pool.map(card).join(''); observeReveal(sug);
  }
  $$('.cart-steps li').forEach((li, k) => li.classList.toggle('on', cart.length ? k === 0 : false));
  if(!cart.length){
    box.innerHTML = '<div class="cart-empty"><span class="ce-ico"><i class="bi bi-bag-heart"></i></span><h2>Your cart is empty</h2><p>Add some fresh protein and it will show up here.</p><div class="ce-cats"><a href="shop.html?cat=Beef">Beef</a><a href="shop.html?cat=Mutton">Mutton</a><a href="shop.html?cat=Chicken">Chicken</a><a href="shop.html?cat=Seafood">Seafood</a><a href="shop.html?cat=Eggs">Eggs</a></div><a href="shop.html" class="btn-ph">Start shopping <i class="bi bi-arrow-right"></i></a></div>';
    sum.hidden = true; head.hidden = true; bar.hidden = true; back.hidden = true; document.body.classList.remove('has-cart-bar'); return;
  }
  sum.hidden = false; head.hidden = false; bar.hidden = false; back.hidden = false; document.body.classList.add('has-cart-bar');
  box.innerHTML = cart.map((it, i) => {
    const p = PRODUCTS.find(x => x.id === it.id);
    const price = p.price ? `<b>${money(p.price)}</b><em> / ${p.unit}</em>` : '<span class="ask">Price confirmed on order</span>';
    const lineTotal = p.price ? `<div class="cl-total">${money(p.price * it.qty)}</div>` : '';
    return `<article class="cart-line" data-line="${p.id}" style="animation-delay:${i * 70}ms"><img src="${p.img}" alt="${p.name}">
      <div class="cl-main"><span class="cl-cat">${p.cat}</span><h3>${p.name}</h3><small>${p.bn}</small><div class="cl-price">${price}</div>
        <div class="cl-acts"><button type="button" data-save="${p.id}"><i class="bi bi-heart"></i> Save for later</button><button type="button" class="rm" data-rm="${p.id}"><i class="bi bi-trash3"></i> Remove</button></div></div>
      <div class="cl-side"><div class="qty"><button type="button" data-q="-1" data-id="${p.id}" aria-label="Decrease quantity">−</button><span>${it.qty}</span><button type="button" data-q="1" data-id="${p.id}" aria-label="Increase quantity">+</button></div><small class="cl-unit">${p.unit}</small>${lineTotal}</div></article>`;
  }).join('');
  const items = cart.reduce((a, x) => a + x.qty, 0);
  const priced = cart.every(i => PRODUCTS.find(p => p.id === i.id).price);
  const total = cart.reduce((a, i) => a + (PRODUCTS.find(p => p.id === i.id).price || 0) * i.qty, 0);
  const label = items + (items === 1 ? ' item' : ' items');
  $('#cartCount').textContent = label + ' · ' + cart.length + (cart.length === 1 ? ' product' : ' products');
  $('#sumItems').textContent = items;
  $('#sumSub').textContent = priced ? money(total) : 'Confirmed on order';
  $('#sumTotal').textContent = priced ? money(total) : 'Confirmed on order';
  $('#barItems').textContent = label; $('#barTotal').textContent = priced ? money(total) : 'Price on confirmation';
}
function buildOrderMessage(){
  const cart = getCart().filter(i => PRODUCTS.some(p => p.id === i.id));
  const lines = cart.map(i => { const p = PRODUCTS.find(x => x.id === i.id); return `• ${p.name} (${p.bn}) × ${i.qty} ${p.unit}` }).join('\n');
  const priced = cart.every(i => PRODUCTS.find(p => p.id === i.id).price);
  const total = cart.reduce((a, i) => a + (PRODUCTS.find(p => p.id === i.id).price || 0) * i.qty, 0);
  const v = id => ($(id)?.value || '').trim();
  return `Hello Protein Hub, I would like to order:\n${lines}\n\n${priced ? 'Total: ' + money(total) + '\n' : ''}Name: ${v('#oName')}\nPhone: ${v('#oPhone')}\nDelivery address: ${v('#oArea')}${v('#oNote') ? '\nNote: ' + v('#oNote') : ''}\n\nPlease confirm availability and price.`;
}
function initCart(){
  const box = $('#cartLines'); if(!box) return;
  const info = store.get('ph_order_info', {}), user = store.get('ph_user', null);
  const fields = { oName:'name', oPhone:'phone', oArea:'area', oNote:'note' };
  Object.entries(fields).forEach(([id, k]) => { const el = $('#' + id); if(!el) return; el.value = info[k] || (k === 'name' && user ? user.name : '') || ''; el.addEventListener('input', () => { info[k] = el.value; store.set('ph_order_info', info); $('#oErr').hidden = true }) });
  box.addEventListener('click', e => {
    const c = getCart(), q = e.target.closest('[data-q]'), r = e.target.closest('[data-rm]'), sv = e.target.closest('[data-save]');
    if(q){ const it = c.find(x => x.id === q.dataset.id); it.qty = Math.max(1, it.qty + +q.dataset.q); store.set('ph_cart', c); updateBadges(); renderCart(); return }
    const id = r ? r.dataset.rm : sv ? sv.dataset.save : null; if(!id) return;
    const line = box.querySelector(`[data-line="${id}"]`); if(line) line.classList.add('leaving');
    setTimeout(() => {
      store.set('ph_cart', c.filter(x => x.id !== id));
      if(sv){ const w = getWish(); if(!w.includes(id)){ w.push(id); store.set('ph_wish', w) } toast('Saved to your wishlist', 'bi-heart-fill') } else toast('Item removed from cart', 'bi-trash3-fill');
      updateBadges(true); renderCart();
    }, 260);
  });
  const ask = $('#clearAsk'), clr = $('#clearCart');
  clr?.addEventListener('click', () => { ask.hidden = false; clr.hidden = true });
  $('#clearNo')?.addEventListener('click', () => { ask.hidden = true; clr.hidden = false });
  $('#clearYes')?.addEventListener('click', () => { store.set('ph_cart', []); ask.hidden = true; clr.hidden = false; updateBadges(); renderCart(); toast('Your cart is empty now', 'bi-bag-x-fill') });
  $$('[data-send]').forEach(b => b.addEventListener('click', () => {
    const err = $('#oErr'), name = $('#oName').value.trim(), phone = $('#oPhone').value.trim();
    const bad = !name ? '#oName' : !/^[+\d][\d\s-]{6,}$/.test(phone) ? '#oPhone' : null;
    if(bad){ err.textContent = bad === '#oName' ? 'Please enter your name so we know who to reply to.' : 'Please enter a valid phone number.'; err.hidden = false; const el = $(bad); el.scrollIntoView({behavior:'smooth', block:'center'}); setTimeout(() => el.focus({preventScroll:true}), 350); return }
    $$('.cart-steps li').forEach(li => li.classList.add('on'));
    window.open(`https://wa.me/${WA_NUMBER}?text=` + encodeURIComponent(buildOrderMessage()), '_blank', 'noopener');
    toast('Opening WhatsApp with your order…', 'bi-whatsapp');
  }));
  renderCart();
}

/* ---- Page: gallery ---- */
function initGallery(){
  const grid = $('#galleryGrid'), filters = $('#galleryFilters'), lightbox = $('#galleryLightbox');
  if(!grid || !filters || !lightbox) return;
  const tiles = () => $$('.gallery-tile', grid);
  const visible = () => tiles().filter(t => !t.hidden);
  filters.addEventListener('click', e => {
    const b = e.target.closest('[data-gallery-filter]'); if(!b) return;
    $$('.pill', filters).forEach(x => x.classList.toggle('active', x === b));
    const cat = b.dataset.galleryFilter;
    tiles().forEach(t => { t.hidden = !(cat === 'All' || t.dataset.galleryCat === cat || (cat === 'Beef' && t.dataset.galleryTitle.includes('Beef')) || (cat === 'Chicken' && t.dataset.galleryTitle.includes('Chicken'))); });
    $('#galleryCount').textContent = visible().length;
  });
  let current = 0;
  const show = i => { const list = visible(); if(!list.length) return; current = (i + list.length) % list.length; const t = list[current]; $('#galleryLightboxImg').src = t.dataset.gallerySrc; $('#galleryLightboxImg').alt = t.dataset.galleryTitle; $('#galleryLightboxTitle').textContent = t.dataset.galleryTitle; lightbox.classList.add('open'); lightbox.setAttribute('aria-hidden','false'); document.body.classList.add('lightbox-open'); };
  const close = () => { lightbox.classList.remove('open'); lightbox.setAttribute('aria-hidden','true'); document.body.classList.remove('lightbox-open'); };
  grid.addEventListener('click', e => { const t = e.target.closest('.gallery-tile'); if(t) show(visible().indexOf(t)); });
  $('.gallery-close', lightbox).addEventListener('click', close);
  $('.gallery-prev', lightbox).addEventListener('click', () => show(current - 1));
  $('.gallery-next', lightbox).addEventListener('click', () => show(current + 1));
  lightbox.addEventListener('click', e => { if(e.target === lightbox) close(); });
  document.addEventListener('keydown', e => { if(!lightbox.classList.contains('open')) return; if(e.key === 'Escape') close(); if(e.key === 'ArrowLeft') show(current - 1); if(e.key === 'ArrowRight') show(current + 1); });
}

/* ---- Forms ---- */
function validate(form){
  let ok = true;
  $$('.fld[data-req]', form).forEach(f => {
    const i = $('input,textarea', f), v = i.value.trim(); let bad = !v;
    if(!bad && i.type === 'email') bad = !/^\S+@\S+\.\S+$/.test(v);
    if(!bad && i.type === 'password') bad = v.length < 6;
    if(!bad && i.dataset.match) bad = v !== $(i.dataset.match).value;
    f.classList.toggle('bad', bad); if(bad) ok = false;
  });
  return ok;
}
function initForms(){
  $$('.eye').forEach(b => b.addEventListener('click', () => { const i = b.parentElement.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; b.firstElementChild.className = 'bi ' + (i.type === 'password' ? 'bi-eye' : 'bi-eye-slash') }));
  $$('.fld input,.fld textarea').forEach(i => i.addEventListener('input', () => i.closest('.fld').classList.remove('bad')));
  $('#loginForm')?.addEventListener('submit', e => {
    e.preventDefault(); if(!validate(e.target)) return;
    const em = $('#lEmail').value.trim(); const u = store.get('ph_user', null);
    store.set('ph_user', { name: u && u.email === em ? u.name : em.split('@')[0], email: em });
    toast('Welcome back to Protein Hub!', 'bi-person-check-fill'); setTimeout(() => location.href = 'index.html', 1200);
  });
  $('#signupForm')?.addEventListener('submit', e => {
    e.preventDefault(); if(!validate(e.target)) return;
    store.set('ph_user', { name: $('#sName').value.trim(), email: $('#sEmail').value.trim() });
    toast('Account created — welcome aboard!', 'bi-stars'); setTimeout(() => location.href = 'index.html', 1300);
  });
  $('#contactForm')?.addEventListener('submit', e => {
    e.preventDefault(); if(!validate(e.target)) return;
    const t = `Hello Protein Hub!\nName: ${$('#cName').value}\nPhone: ${$('#cPhone').value}\nTopic: ${$('#cTopic').value}\n\n${$('#cMsg').value}`;
    toast('Opening WhatsApp to send your message…', 'bi-whatsapp');
    setTimeout(() => window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(t)}`, '_blank'), 700);
    e.target.reset();
  });
  const u = store.get('ph_user', null);
  if(u){ $$('.login-btn .lt').forEach(s => s.textContent = 'Hi, ' + u.name.split(' ')[0]) }
  $('#logoutBtn')?.addEventListener('click', () => { localStorage.removeItem('ph_user'); toast('You have been signed out', 'bi-box-arrow-right'); setTimeout(() => location.reload(), 900) });
  if(u && $('#loggedNote')){ $('#loggedNote').hidden = false; $('#loggedName').textContent = u.name }
}

/* ---- Navbar + progress ---- */
function initChrome(){
  const nav = $('.site-nav'), bar = $('.scroll-bar'), topBtn = $('.fab-top');
  const searchToggle = $('.nav-search-toggle'), ov = $('.ns-overlay');
  const setSearch = o => { nav?.classList.toggle('search-open', o); searchToggle?.setAttribute('aria-expanded', String(o)); ov?.setAttribute('aria-hidden', String(!o)); if(o) setTimeout(() => $('#sbInput')?.focus(), 250); else $('#sbList')?.classList.remove('open') };
  searchToggle?.addEventListener('click', () => setSearch(!nav.classList.contains('search-open')));
  $('.ns-close')?.addEventListener('click', () => setSearch(false));
  document.addEventListener('keydown', e => { if(e.key === 'Escape') setSearch(false) });
  document.addEventListener('click', e => { if(nav?.classList.contains('search-open') && !e.target.closest('.ns-overlay') && !e.target.closest('.nav-search-toggle')) setSearch(false) });
  topBtn?.addEventListener('click', e => { e.preventDefault(); window.scrollTo({top:0,behavior:'smooth'}) });
  const on = () => {
    nav && nav.classList.toggle('scrolled', scrollY > 30);
    topBtn && (topBtn.classList.toggle('show', scrollY > 420), topBtn.style.setProperty('--p', Math.min(1, scrollY / ((document.documentElement.scrollHeight - innerHeight) || 1))));
    if(bar){ const h = document.documentElement; bar.style.width = (scrollY / (h.scrollHeight - h.clientHeight || 1) * 100) + '%' }
  };
  addEventListener('scroll', on, { passive:true }); on();
  $$('.side-menu a').forEach(a => a.addEventListener('click', () => bootstrap.Offcanvas.getInstance($('#sideMenu'))?.hide()));
}

/* ---- Init ---- */
document.addEventListener('DOMContentLoaded', () => {
  const fx = document.createElement('div'); fx.className = 'bg-fx'; fx.setAttribute('aria-hidden','true'); fx.innerHTML = '<i></i><i></i><i></i>'; document.body.prepend(fx);
  const loader = $('.site-loader'), t0 = performance.now();
  const hideLoader = () => setTimeout(() => loader?.classList.add('done'), Math.max(150, 1000 - (performance.now() - t0)));
  if(document.readyState === 'complete') hideLoader(); else window.addEventListener('load', hideLoader, {once:true});
  setTimeout(hideLoader, 1800);
  splitWords(); initChrome(); initSearch(); updateBadges();
  const page = document.body.dataset.page;
  if(page === 'home') initHome();
  if(page === 'shop') initShop();
  if(page === 'gallery') initGallery();
  if(page === 'wishlist') renderWishlist();
  if(page === 'cart') initCart();
  initForms(); observeReveal();
});


/* ---- Soft 3D tilt on cards (mouse devices only) ---- */
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  let cur = null;
  const reset = el => { el.style.setProperty('--rx','0deg'); el.style.setProperty('--ry','0deg') };
  document.addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('.pcard,.mvv,.info-card');
    if(cur && cur !== el) reset(cur);
    cur = el; if(!el) return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    el.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg'); el.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
  }, {passive:true});
  document.addEventListener('pointerleave', () => { if(cur) reset(cur) }, true);
})();


/* ---- Milk subscription ---- */
(function(){
  const form = document.getElementById('milkForm'); if(!form) return;
  const done = document.getElementById('milkDone'), err = form.querySelector('.mf-error');
  try { const u = JSON.parse(localStorage.getItem('ph_user') || 'null'); if(u){ if(u.email) form.email.value = u.email; if(u.name) form.name.value = u.name } } catch(e){}
  const show = m => { err.textContent = m; err.hidden = !m };
  form.addEventListener('submit', e => {
    e.preventDefault(); show('');
    const d = Object.fromEntries(new FormData(form));
    if(!d.name || !d.name.trim()) return show('Please enter your name.');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((d.email || '').trim())) return show('Please enter a valid email address, like you@example.com.');
    if(!d.area || !d.area.trim()) return show('Please enter your delivery area.');
    if(!d.agree) return show('Please tick the box to receive subscription updates.');
    const rec = { name:d.name.trim(), email:d.email.trim(), phone:(d.phone||'').trim(), area:d.area.trim(), plan:d.plan, qty:d.qty, slot:d.slot, at:new Date().toISOString() };
    try { const all = JSON.parse(localStorage.getItem('ph_milk_subs') || '[]'); all.push(rec); localStorage.setItem('ph_milk_subs', JSON.stringify(all)) } catch(x){}
    document.getElementById('milkSummary').textContent = `${rec.plan} · ${rec.qty} · ${rec.slot}. We’ll send the confirmation to ${rec.email}.`;
    const msg = `Hello PROTEIN HUB! I'd like a milk subscription.\nName: ${rec.name}\nEmail: ${rec.email}\nPlan: ${rec.plan}, ${rec.qty}, ${rec.slot}\nArea: ${rec.area}`;
    document.getElementById('milkWa').href = 'https://wa.me/8801600361233?text=' + encodeURIComponent(msg);
    form.hidden = true; done.hidden = false; done.classList.remove('play'); void done.offsetWidth; done.classList.add('play');
    if(typeof toast === 'function') toast('Milk subscription received', 'bi-droplet-fill');
  });
  document.getElementById('milkAgain').addEventListener('click', () => { form.reset(); form.hidden = false; done.hidden = true });
})();


/* ---- Copy address ---- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-copy]'); if(!b) return;
  const done = () => { b.classList.add('ok'); b.querySelector('span').textContent = 'Copied'; b.querySelector('i').className = 'bi bi-check2'; toast('Address copied', 'bi-clipboard-check-fill'); setTimeout(() => { b.classList.remove('ok'); b.querySelector('span').textContent = 'Copy address'; b.querySelector('i').className = 'bi bi-clipboard' }, 2200) };
  (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.copy) : Promise.reject()).then(done).catch(() => { const t = document.createElement('textarea'); t.value = b.dataset.copy; document.body.appendChild(t); t.select(); try{ document.execCommand('copy'); done() }catch(x){} t.remove() });
});


/* ---- Mobile: one-card-at-a-time swipe carousels ---- */
(function(){
  document.querySelectorAll('.bento,#homeGrid,#cartSuggest').forEach(el => {
    el.classList.add('snap-x');
    const ui = document.createElement('div'); ui.className = 'snap-ui'; ui.hidden = true;
    ui.innerHTML = '<span class="snap-hint"><i class="bi bi-hand-index-thumb"></i> Swipe করুন <i class="bi bi-arrow-right"></i></span><div class="snap-dots"></div>';
    el.insertAdjacentElement('afterend', ui);
    const dots = ui.querySelector('.snap-dots'); let kids = [], io;
    const build = () => {
      if(io) io.disconnect();
      kids = [...el.children].filter(k => !k.classList.contains('col-12'));
      dots.innerHTML = kids.map(() => '<i></i>').join('');
      ui.hidden = kids.length < 2;
      io = new IntersectionObserver(es => es.forEach(en => {
        if(!en.isIntersecting) return;
        const i = kids.indexOf(en.target);
        kids.forEach((k, j) => k.classList.toggle('is-active', j === i));
        [...dots.children].forEach((d, j) => d.classList.toggle('on', j === i));
      }), { root: el, threshold: .6 });
      kids.forEach(k => io.observe(k));
      if(kids[0]){ kids[0].classList.add('is-active'); if(dots.children[0]) dots.children[0].classList.add('on') }
    };
    build();
    new MutationObserver(build).observe(el, { childList: true });
    dots.addEventListener('click', e => { const i = [...dots.children].indexOf(e.target); if(i > -1 && kids[i]) kids[i].scrollIntoView({ behavior:'smooth', inline:'center', block:'nearest' }) });
    ['touchstart','pointerdown','wheel'].forEach(t => el.addEventListener(t, () => ui.classList.add('swiped'), { passive:true, once:true }));
  });
})();

/* ---- Tap ripple ---- */
document.addEventListener('pointerdown', e => {
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const b = e.target.closest && e.target.closest('.btn-amber,.btn-ph,.btn-ghost,.add,.buy-now,.bento a,.gallery-tile');
  if(!b) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 1.3, sp = document.createElement('span');
  sp.className = 'ripple';
  sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s/2}px;top:${e.clientY - r.top - s/2}px`;
  b.appendChild(sp); setTimeout(() => sp.remove(), 700);
}, { passive:true });


/* ---- Home bento: auto-scroll on mobile ---- */
(function(){
  const el = document.querySelector('.bento.snap-x'); if(!el) return;
  const mq = matchMedia('(max-width:767.98px)'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  const ui = el.nextElementSibling, EVERY = 3400, IDLE = 5000;
  let last = 0, visible = false, timer = null;
  const kids = () => [...el.children];
  const pulse = () => { if(ui) { ui.style.setProperty('--ap', EVERY + 'ms'); ui.classList.add('auto') } };
  const touch = () => { last = Date.now(); if(ui) ui.classList.remove('auto'); clearTimeout(timer); timer = setTimeout(pulse, IDLE) };
  ['touchstart','pointerdown','wheel','keydown'].forEach(t => el.addEventListener(t, touch, { passive:true }));
  new IntersectionObserver(es => { visible = es[0].isIntersecting }, { threshold:.5 }).observe(el);
  const go = () => {
    if(!mq.matches || calm.matches || !visible || document.hidden || Date.now() - last < IDLE) return;
    const k = kids(); if(k.length < 2) return;
    let i = k.findIndex(x => x.classList.contains('is-active')); i = (i + 1) % k.length;
    const t = k[i], left = t.getBoundingClientRect().left - el.getBoundingClientRect().left + el.scrollLeft - (el.clientWidth - t.clientWidth) / 2;
    el.scrollTo({ left, behavior:'smooth' });
  };
  setInterval(go, EVERY); pulse();
})();
