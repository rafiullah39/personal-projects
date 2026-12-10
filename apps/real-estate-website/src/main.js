import './style.css';
const api = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';
const app = document.querySelector('#app');
app.innerHTML = `<header class="site-header"><a class="brand" href="#home"><span class="brand-mark">B.</span><span>BEYOND<br>PROPERTIES</span></a><nav aria-label="Main navigation"><a href="#collection">Properties</a><a href="#approach">Our approach</a><a href="#agents">Our agents</a></nav><a class="header-contact" href="/agent.html">Agent login <span aria-hidden="true">↗</span></a></header><main id="home"><section class="hero"><img src="/images/architectural-residence.webp" alt="Illustrative contemporary limestone residence at golden hour" fetchpriority="high"><div class="hero-shade"></div><div class="hero-content"><p class="overline">A DIFFERENT PERSPECTIVE ON PROPERTY</p><h1>Find where<br>life <em>unfolds.</em></h1><p>Thoughtfully selected spaces for the way you want to live.</p><a href="#collection" class="hero-link">Explore the collection <span aria-hidden="true">↗</span></a></div><p class="hero-caption">ILLUSTRATIVE ARCHITECTURE · NOT AN ACTIVE LISTING</p></section><section id="collection" class="collection"><div class="section-head"><div><p class="overline dark">THE COLLECTION</p><h2>Spaces with <em>substance.</em></h2></div><p>Search current listings from the property database.</p></div><form id="search-form" class="search-form"><label>Location<input name="location" placeholder="City or neighborhood"></label><label>Property type<select name="propertyType"><option value="">All types</option><option value="HOUSE">House</option><option value="APARTMENT">Apartment</option><option value="VILLA">Villa</option><option value="LAND">Land</option><option value="COMMERCIAL">Commercial</option></select></label><label>Bedrooms<input name="bedrooms" type="number" min="0" max="30" placeholder="Any"></label><label>Maximum price<input name="maxPrice" type="number" min="0" step="0.01" placeholder="Any"></label><label>Sort by<select name="sort"><option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select></label><button type="submit">Search <span aria-hidden="true">→</span></button></form><div id="results-status" role="status" aria-live="polite">Loading properties…</div><div id="property-grid" class="property-grid"></div><button id="more-button" type="button" hidden>Load more properties</button></section><section id="approach" class="approach"><p class="overline dark">THE BEYOND POINT OF VIEW</p><h2>More than an address.<br><em>A place to belong.</em></h2><p>Every home has its own character. We bring clarity to the search with considered details, honest availability, and people who know the places they represent.</p></section><section id="agents" class="agents"><div class="section-head"><div><p class="overline dark">PEOPLE & PLACES</p><h2>Meet the <em>agents.</em></h2></div></div><div id="agent-state" aria-live="polite">Loading agent profiles…</div></section><footer><span class="brand-mark">B.</span><p>Beyond Properties<br><small>Considered places. Clear possibilities.</small></p><small>© ${new Date().getFullYear()} Beyond Properties</small></footer></main><dialog id="property-dialog"><button id="close-property" aria-label="Close property details">×</button><div id="property-detail"></div></dialog>`;
const form = document.querySelector('#search-form');
const grid = document.querySelector('#property-grid');
const status = document.querySelector('#results-status');
const moreButton = document.querySelector('#more-button');
let pageNumber = 1;
let currentParams = new URLSearchParams();
const visitorKey = (() => { let key = localStorage.getItem('beyond-visitor-key'); if (!key || !/^[a-f0-9]{64}$/i.test(key)) { key = [...crypto.getRandomValues(new Uint8Array(32))].map((byte) => byte.toString(16).padStart(2, '0')).join(''); localStorage.setItem('beyond-visitor-key', key); } return key; })();
const favoriteSlugs = new Set();
fetch(`${api}/api/real-estate/favorites?visitorKey=${visitorKey}`).then((response) => response.ok ? response.json() : Promise.reject()).then(({ slugs }) => { slugs.forEach((slug) => favoriteSlugs.add(slug)); syncFavorites(); }).catch(() => {});
function syncFavorites() { document.querySelectorAll('[data-favorite-slug]').forEach((button) => { const saved = favoriteSlugs.has(button.dataset.favoriteSlug); button.textContent = saved ? 'Saved ♥' : 'Save ♥'; button.setAttribute('aria-pressed', String(saved)); }); }
const formatPrice = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number(value));
async function loadProperties(reset = true) {
  if (reset) { pageNumber = 1; grid.replaceChildren(); currentParams = new URLSearchParams(Object.entries(Object.fromEntries(new FormData(form))).filter(([, value]) => value)); }
  currentParams.set('page', String(pageNumber)); currentParams.set('limit', '6');
  status.textContent = 'Searching current listings…'; moreButton.hidden = true;
  try {
    const response = await fetch(`${api}/api/real-estate/properties?${currentParams}`);
    const body = await response.json();
    if (!response.ok) throw new Error(Array.isArray(body.message) ? body.message.join(' ') : body.message ?? 'Search failed.');
    for (const property of body.items) {
      const card = document.createElement('article'); card.className = 'property-card';
      const visual = document.createElement('div'); visual.className = 'card-visual';
      if (property.images?.[0]) { const photo = document.createElement('img'); photo.src = `${api}/api/real-estate/properties/${encodeURIComponent(property.id)}/images/${encodeURIComponent(property.images[0].id)}/file`; photo.alt = property.images[0].alt; photo.loading = 'lazy'; visual.append(photo); }
      else visual.textContent = 'PROPERTY DETAILS';
      const text = document.createElement('div'); text.className = 'card-text';
      const label = document.createElement('p'); label.className = 'overline dark'; label.textContent = `${property.propertyType} · ${property.listingType}`;
      const title = document.createElement('h3'); title.textContent = property.title;
      const location = document.createElement('p'); location.textContent = `${property.location}, ${property.city}`;
      const specs = document.createElement('p'); specs.className = 'specs'; specs.textContent = `${property.bedrooms ?? '—'} beds · ${property.bathrooms ?? '—'} baths`;
      const price = document.createElement('strong'); price.textContent = formatPrice(property.price);
      const button = document.createElement('button'); button.textContent = 'View property ↗'; button.dataset.slug = property.slug;
      const favorite = document.createElement('button'); favorite.type = 'button'; favorite.dataset.favoriteSlug = property.slug; favorite.className = 'favorite-button';
      text.append(label, title, location, specs, price, button, favorite); card.append(visual, text); grid.append(card);
    }
    syncFavorites();
    status.textContent = body.total ? `${body.total} ${body.total === 1 ? 'property' : 'properties'} found` : 'No properties match these filters. Try a broader search.';
    moreButton.hidden = pageNumber >= body.pages;
  } catch (error) { status.textContent = error.message || 'Could not load properties. Please try again.'; }
}
form.addEventListener('submit', (event) => { event.preventDefault(); loadProperties(); });
moreButton.addEventListener('click', () => { pageNumber += 1; loadProperties(false); });
loadProperties();
const dialog = document.querySelector('#property-dialog');
grid.addEventListener('click', async (event) => {
  const favoriteButton = event.target.closest('[data-favorite-slug]');
  if (favoriteButton) {
    const slug = favoriteButton.dataset.favoriteSlug; const saved = favoriteSlugs.has(slug); favoriteButton.disabled = true;
    try { const response = await fetch(`${api}/api/real-estate/properties/${encodeURIComponent(slug)}/favorite`, { method: saved ? 'DELETE' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ visitorKey }) }); if (!response.ok) throw new Error('Could not update saved properties.'); if (saved) favoriteSlugs.delete(slug); else favoriteSlugs.add(slug); syncFavorites(); }
    catch (error) { status.textContent = error.message; } finally { favoriteButton.disabled = false; }
    return;
  }
  const slug = event.target.closest('[data-slug]')?.dataset.slug; if (!slug) return;
  const detail = document.querySelector('#property-detail'); detail.textContent = 'Loading property…'; dialog.showModal();
  try {
    const response = await fetch(`${api}/api/real-estate/properties/${encodeURIComponent(slug)}`);
    if (!response.ok) throw new Error('Property details are unavailable.');
    const property = await response.json(); detail.replaceChildren();
    const heading = document.createElement('h2'); heading.textContent = property.title;
    const location = document.createElement('p'); location.textContent = `${property.location}, ${property.city}`;
    const price = document.createElement('strong'); price.textContent = formatPrice(property.price);
    const description = document.createElement('p'); description.textContent = property.description;
    const specs = document.createElement('p'); specs.textContent = `${property.bedrooms ?? '—'} bedrooms · ${property.bathrooms ?? '—'} bathrooms · ${property.areaSqM ?? '—'} m²`;
    const agent = document.createElement('p'); agent.textContent = property.agent ? `Represented by ${property.agent.fullName}` : 'Agent details coming soon.';
    const makeLeadForm = (kind) => {
      const leadForm = document.createElement('form'); leadForm.className = 'lead-form'; leadForm.dataset.kind = kind; leadForm.dataset.slug = slug;
      const title = document.createElement('h3'); title.textContent = kind === 'inquiries' ? 'Ask about this property' : 'Request a viewing';
      const name = document.createElement('input'); name.name = 'name'; name.placeholder = 'Your name'; name.setAttribute('aria-label', 'Your name'); name.required = true; name.minLength = 2; name.maxLength = 100;
      const email = document.createElement('input'); email.name = 'email'; email.type = 'email'; email.placeholder = 'Email address'; email.setAttribute('aria-label', 'Email address'); email.required = true;
      const phone = document.createElement('input'); phone.name = 'phone'; phone.type = 'tel'; phone.placeholder = 'Phone (optional)'; phone.setAttribute('aria-label', 'Phone (optional)');
      leadForm.append(title, name, email, phone);
      if (kind === 'inquiries') { const message = document.createElement('textarea'); message.name = 'message'; message.placeholder = 'Tell us what you would like to know'; message.setAttribute('aria-label', 'Your question'); message.required = true; message.minLength = 10; message.maxLength = 2000; leadForm.append(message); }
      else { const date = document.createElement('input'); date.name = 'requestedAt'; date.type = 'datetime-local'; date.setAttribute('aria-label', 'Preferred viewing time'); date.required = true; leadForm.append(date); }
      const submit = document.createElement('button'); submit.type = 'submit'; submit.textContent = kind === 'inquiries' ? 'Send inquiry' : 'Request viewing';
      const state = document.createElement('p'); state.className = 'form-state'; state.setAttribute('role', 'status'); state.setAttribute('aria-live', 'polite');
      leadForm.append(submit, state); return leadForm;
    };
    const photos = document.createElement('div'); photos.className = 'property-photos';
    for (const image of property.images) { const photo = document.createElement('img'); photo.src = `${api}${image.url}`; photo.alt = image.alt; photo.loading = 'lazy'; photos.append(photo); }
    detail.append(photos, heading, location, price, description, specs, agent, makeLeadForm('inquiries'), makeLeadForm('viewings'));
  } catch (error) { detail.textContent = error.message; }
});
document.querySelector('#close-property').addEventListener('click', () => dialog.close());
document.querySelector('#property-detail').addEventListener('submit', async (event) => {
  const leadForm = event.target.closest('.lead-form'); if (!leadForm) return;
  event.preventDefault();
  const submit = leadForm.querySelector('button[type="submit"]'); const state = leadForm.querySelector('.form-state');
  const payload = Object.fromEntries(new FormData(leadForm));
  if (leadForm.dataset.kind === 'viewings') payload.requestedAt = new Date(payload.requestedAt).toISOString();
  submit.disabled = true; state.textContent = 'Sending your request…';
  try {
    const response = await fetch(`${api}/api/real-estate/properties/${encodeURIComponent(leadForm.dataset.slug)}/${leadForm.dataset.kind}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const body = await response.json();
    if (!response.ok) throw new Error(Array.isArray(body.message) ? body.message.join(' ') : body.message ?? 'Request failed.');
    leadForm.reset(); state.textContent = leadForm.dataset.kind === 'viewings' ? 'Viewing request received. An agent will confirm availability.' : 'Inquiry received. An agent will follow up.';
  } catch (error) { state.textContent = error.message || 'Could not send your request. Try again.'; }
  finally { submit.disabled = false; }
});
fetch(`${api}/api/real-estate/agents`).then(async (response) => {
  if (!response.ok) throw new Error('Agents unavailable'); const agents = await response.json();
  const container = document.querySelector('#agent-state'); container.replaceChildren();
  if (!agents.length) { container.textContent = 'Agent profiles will appear when verified by the agency.'; return; }
  for (const agent of agents) { const article = document.createElement('article'); article.className = 'agent-card'; const heading = document.createElement('h3'); heading.textContent = agent.fullName; const bio = document.createElement('p'); bio.textContent = agent.bio ?? 'Property advisor'; article.append(heading, bio); container.append(article); }
}).catch(() => { document.querySelector('#agent-state').textContent = 'Agent profiles could not be loaded.'; });
