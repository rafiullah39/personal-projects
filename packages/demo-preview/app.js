const site = await fetch('./site.json').then(r => r.json());
const $ = (selector, root = document) => root.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const image = key => `./assets/${key}.webp`;
const storageKey = `personal-projects-demo-${site.slug}`;
const saved = new Set(JSON.parse(localStorage.getItem(`${storageKey}-saved`) || '[]'));
const bag = JSON.parse(localStorage.getItem(`${storageKey}-bag`) || '{}');
let activeCategory = 'All';
let selected = null;
let view = 'all';
const root = $('#app');

function persist() {
  localStorage.setItem(`${storageKey}-saved`, JSON.stringify([...saved]));
  localStorage.setItem(`${storageKey}-bag`, JSON.stringify(bag));
}
function notice(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(notice.timer);
  notice.timer = setTimeout(() => el.classList.remove('show'), 4500);
}
function icon(name) {
  const paths = {
    arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    heart:'<path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.5a5.5 5.5 0 0 0 0-7.8Z"/>',
    close:'<path d="M5 5l14 14M19 5 5 19"/>',
    bag:'<path d="M4 8h16l-1 13H5L4 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
  };
  return `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}
function card(item, index) {
  const isSaved = saved.has(item.name);
  return `<article class="card" style="--index:${index}">
    <button class="card-visual" type="button" data-detail="${esc(item.name)}" aria-label="View ${esc(item.name)} details">
      <img src="${image(item.image)}" alt="${esc(item.name)} concept image" loading="lazy" style="object-position:${index % 3 === 0 ? '50%' : index % 3 === 1 ? '65%' : '35%'} center">
      <span class="visual-arrow">${icon('arrow')}</span>
    </button>
    <div class="card-body"><div class="card-topline"><span>${esc(item.category)}</span>${item.price ? `<strong>${esc(item.price)}</strong>` : ''}</div>
      <button type="button" class="card-title" data-detail="${esc(item.name)}">${esc(item.name)}</button>
      <p>${esc(item.detail)}</p><div class="card-bottom"><span>${esc(item.meta)}</span>
      <button type="button" class="save-button ${isSaved ? 'saved' : ''}" data-save="${esc(item.name)}" aria-label="${isSaved ? 'Remove saved' : 'Save'} ${esc(item.name)}" aria-pressed="${isSaved}">${icon('heart')}</button></div>
    </div></article>`;
}
function renderCards() {
  const query = $('#search').value.trim().toLowerCase();
  let items = site.items.filter(item => (activeCategory === 'All' || item.category === activeCategory) && (view !== 'saved' || saved.has(item.name)) && `${item.name} ${item.category} ${item.detail} ${item.meta}`.toLowerCase().includes(query));
  const sort = $('#sort').value;
  if (sort === 'name') items.sort((a,b) => a.name.localeCompare(b.name));
  if (sort === 'price-low') items.sort((a,b) => (Number(a.price?.replace(/[^\d.]/g,'')) || 0) - (Number(b.price?.replace(/[^\d.]/g,'')) || 0));
  $('#cards').innerHTML = items.map(card).join('') || '<div class="empty">No matches yet. Try a different search or category.</div>';
  $('#result-count').textContent = `${items.length} ${items.length === 1 ? 'result' : 'results'}`;
  const savedCounter = $('#saved-count');
  if (savedCounter) savedCounter.textContent = saved.size;
}
function fieldMarkup(field) {
  if (field.type === 'select') return `<label>${esc(field.label)}<select name="${esc(field.name)}" ${field.required?'required':''}><option value="">Choose</option>${field.options.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('')}</select></label>`;
  return `<label>${esc(field.label)}<input name="${esc(field.name)}" type="${esc(field.type)}" ${field.required?'required':''}></label>`;
}
function render() {
  document.title = `${site.name} — interactive demo`;
  document.documentElement.dataset.theme = site.theme;
  root.innerHTML = `
    <a class="skip" href="#catalog">Skip to content</a>
    <div class="demo-strip"><span class="demo-dot"></span> Interactive concept preview <span class="strip-end">Fictional content · browser-only actions</span></div>
    <header class="header"><a class="wordmark" href="#top" aria-label="${esc(site.name)} home">${esc(site.short)}<span class="wordmark-dot">.</span></a>
      <nav id="nav" aria-label="Main navigation"><a href="#catalog">${esc(site.nav[0])}</a><a href="#about">${esc(site.nav[1])}</a><a href="#contact">${esc(site.nav[2])}</a></nav>
      <a class="header-cta" href="#contact">${esc(site.action)} ${icon('arrow')}</a><button class="menu-toggle" aria-label="Toggle menu" aria-expanded="false">Menu</button></header>
    <main id="top"><section class="hero"><div class="hero-copy"><p class="hero-type">${esc(site.type)}</p><h1>${esc(site.headline)}</h1><p class="hero-intro">${esc(site.intro)}</p><div class="hero-actions"><a class="button primary" href="#catalog">Explore ${esc(site.nav[0].toLowerCase())} ${icon('arrow')}</a><a class="text-action" href="#about">Our story <span aria-hidden="true">↗</span></a></div></div><div class="hero-image"><img src="${image(site.hero)}" alt="Editorial concept visual for ${esc(site.name)}"><div class="image-caption">An original visual for this concept</div></div></section>
    <section class="catalog section" id="catalog"><div class="section-head"><div><p class="section-index">Discover / ${esc(site.type)}</p><h2>${esc(site.section)}</h2></div><p>Explore the collection, open any detail and try the interaction. Every entry here is illustrative.</p></div>
      <div class="tools"><div class="search-wrap">${icon('search')}<input id="search" type="search" placeholder="Search ${esc(site.nav[0].toLowerCase())}" aria-label="Search items"></div><select id="sort" aria-label="Sort items"><option value="featured">Featured</option><option value="name">Name A–Z</option>${site.items.some(x=>x.price)?'<option value="price-low">Price: low to high</option>':''}</select></div>
      <div class="category-row" role="group" aria-label="Filter categories">${site.categories.map((category,i)=>`<button type="button" class="category ${i===0?'active':''}" data-category="${esc(category)}" aria-pressed="${i===0}">${esc(category)}</button>`).join('')}</div>
      <div class="list-meta"><span id="result-count"></span><button type="button" id="saved-toggle">Saved <span id="saved-count">0</span></button></div><div id="cards" class="cards"></div></section>
    <section class="story section" id="about"><div class="story-image"><img src="${image(site.hero)}" alt="Detail of the ${esc(site.name)} concept visual" loading="lazy"></div><div class="story-copy"><p class="section-index">The thinking behind it</p><h2>${esc(site.storyTitle)}</h2><p>${esc(site.story)}</p><a class="text-action" href="#contact">Explore the next step <span aria-hidden="true">↗</span></a></div></section>
    <section class="contact section" id="contact"><div class="contact-intro"><p class="section-index">Take the next step</p><h2>${esc(site.contactTitle)}</h2><p>${esc(site.contactText)}</p><div class="demo-note">${icon('check')} This is a demo. Submissions are stored only in this browser and are not sent to a business.</div></div>
      <form id="action-form" class="form"><label>Interested in<select name="item" id="item-select" required><option value="">Choose an item</option>${site.items.map(i=>`<option value="${esc(i.name)}">${esc(i.name)}</option>`).join('')}</select></label><div class="field-row"><label>Your name<input name="name" autocomplete="name" placeholder="Alex Morgan" required></label><label>Email<input name="email" type="email" autocomplete="email" placeholder="alex@example.com" required></label></div><div class="field-row">${site.fields.map(fieldMarkup).join('')}</div><label>Message<textarea name="message" rows="4" placeholder="Tell us what you have in mind"></textarea></label><button class="button primary" type="submit">Submit ${esc(site.actionNoun)} ${icon('arrow')}</button><p id="form-status" class="form-status" role="status"></p></form></section>
    </main><footer><div><a class="wordmark" href="#top">${esc(site.short)}<span class="wordmark-dot">.</span></a><p>A fictional interactive concept preview.</p></div><div class="footer-links"><a href="#catalog">Explore</a><a href="#about">About</a><a href="#contact">Contact</a></div><small>Original AI-generated imagery · © ${new Date().getFullYear()} Personal Projects</small></footer>
    <dialog id="detail"><button type="button" class="dialog-close" aria-label="Close detail">${icon('close')}</button><div id="detail-content"></div></dialog><dialog id="bag-dialog"><button type="button" class="dialog-close" aria-label="Close bag">${icon('close')}</button><div id="bag-content"></div></dialog><div id="toast" role="status" aria-live="polite"></div>`;
  renderCards();
  bind();
}
function showDetail(name) {
  selected = site.items.find(i => i.name === name);
  if (!selected) return;
  const item = selected;
  const isPortfolio = site.slug === 'portfolio';
  const target = site.projectLinks?.[item.name];
  $('#detail-content').innerHTML = `<img src="${image(item.image)}" alt="${esc(item.name)} concept visual"><div class="detail-copy"><p class="section-index">${esc(item.category)} / ${esc(site.type)}</p><h2>${esc(item.name)}</h2><p>${esc(item.detail)}</p><div class="detail-meta"><span>${esc(item.meta)}</span>${item.price?`<strong>${esc(item.price)}</strong>`:''}</div><div class="detail-actions">${isPortfolio&&target?`<a class="button primary" href="${esc(target)}" target="_blank" rel="noopener noreferrer">Open project ${icon('arrow')}</a>`:site.slug==='ecommerce'?`<button type="button" class="button primary" id="detail-add">Add to bag ${icon('bag')}</button>`:site.slug==='automotive'?`<button type="button" class="button primary" id="detail-compare">Add to compare ${icon('arrow')}</button>`:`<button type="button" class="button primary" id="detail-action">${esc(site.action)} ${icon('arrow')}</button>`}</div></div>`;
  $('#detail').showModal();
  $('#detail-action')?.addEventListener('click',()=>{ $('#item-select').value=item.name; $('#detail').close(); location.hash='#contact'; $('#action-form input[name="name"]').focus(); });
  $('#detail-add')?.addEventListener('click',()=>{ bag[item.name]=(bag[item.name]||0)+1;persist();notice(`${item.name} added to your demo bag.`);$('#detail').close();showBag(); });
  $('#detail-compare')?.addEventListener('click',()=>{ if(saved.size>=3&&!saved.has(item.name)) return notice('Compare up to three vehicles. Remove one saved vehicle first.');saved.add(item.name);persist();renderCards();notice(`${item.name} added to compare.`);$('#detail').close();showBag(); });
}
function showBag() {
  const names = site.slug==='automotive'?[...saved]:Object.keys(bag).filter(x=>bag[x]>0);
  $('#bag-content').innerHTML = `<div class="bag-inner"><p class="section-index">${site.slug==='automotive'?'Comparison':'Your demo bag'}</p><h2>${site.slug==='automotive'?'Compare the details':'A considered selection'}</h2>${names.length?names.map(name=>{const item=site.items.find(i=>i.name===name);return item?`<div class="bag-line"><img src="${image(item.image)}" alt=""><div><strong>${esc(name)}</strong><small>${esc(item.meta)}</small></div><span>${site.slug==='automotive'?'':`× ${bag[name]}`}</span><button type="button" data-remove="${esc(name)}" aria-label="Remove ${esc(name)}">${icon('close')}</button></div>`:''}).join(''):'<p>Your selection is empty. Browse the collection and add something you love.</p>'}<p class="bag-note">Illustrative content only. Nothing can be purchased or booked through this preview.</p><button type="button" class="button primary" id="bag-done">Continue exploring ${icon('arrow')}</button></div>`;
  $('#bag-dialog').showModal();
  $('#bag-done').onclick=()=>$('#bag-dialog').close();
  $('#bag-content').onclick=e=>{const name=e.target.closest('[data-remove]')?.dataset.remove;if(!name)return;if(site.slug==='automotive') saved.delete(name);else delete bag[name];persist();$('#bag-dialog').close();renderCards();showBag();};
}
function bind() {
  $('#search').addEventListener('input',renderCards);
  $('#sort').addEventListener('change',renderCards);
  $('.category-row').addEventListener('click',e=>{const button=e.target.closest('[data-category]');if(!button)return;activeCategory=button.dataset.category;for(const b of document.querySelectorAll('.category')){const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);}renderCards();});
  $('#saved-toggle').addEventListener('click',e=>{view=view==='saved'?'all':'saved';e.currentTarget.classList.toggle('active',view==='saved');e.currentTarget.innerHTML=view==='saved'?'Show all':`Saved <span id="saved-count">${saved.size}</span>`;renderCards();});
  $('#cards').addEventListener('click',e=>{const save=e.target.closest('[data-save]');if(save){const name=save.dataset.save;saved.has(name)?saved.delete(name):saved.add(name);persist();renderCards();notice(saved.has(name)?`${name} saved for this demo.`:`${name} removed from saved.`);return;}const detail=e.target.closest('[data-detail]');if(detail)showDetail(detail.dataset.detail);});
  $('.menu-toggle').addEventListener('click',e=>{const open=$('#nav').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',String(open));});
  $('#nav').addEventListener('click',()=>{$('#nav').classList.remove('open');$('.menu-toggle').setAttribute('aria-expanded','false');});
  $('.header-cta').addEventListener('click',e=>{if(site.slug==='ecommerce'||site.slug==='automotive'){e.preventDefault();showBag();}});
  $('#detail .dialog-close').onclick=()=>$('#detail').close();
  $('#bag-dialog .dialog-close').onclick=()=>$('#bag-dialog').close();
  for(const dialog of document.querySelectorAll('dialog')) dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  const today=new Date().toISOString().slice(0,10);for(const input of document.querySelectorAll('input[type="date"]'))input.min=today;
  $('#action-form').addEventListener('submit',e=>{e.preventDefault();const form=e.currentTarget;const data=Object.fromEntries(new FormData(form));if(data.checkIn&&data.checkOut&&data.checkOut<=data.checkIn){$('#form-status').textContent='Check-out must be after check-in. Choose a later date.';return;}const reference=`DEMO-${Math.random().toString(36).slice(2,8).toUpperCase()}`;const record={...data,reference,createdAt:new Date().toISOString(),demo:true};const existing=JSON.parse(localStorage.getItem(`${storageKey}-requests`)||'[]');existing.push(record);localStorage.setItem(`${storageKey}-requests`,JSON.stringify(existing));$('#form-status').innerHTML=`${icon('check')} Your ${esc(site.actionNoun)} is saved for this demo. Reference <strong>${reference}</strong>. No real business received it.`;form.reset();notice('Demo request saved in this browser.');});
}
render();
