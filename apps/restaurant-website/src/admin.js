import './style.css';
import './admin.css';

const root = document.querySelector('#admin');
const api = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';
let token = '';
const safe = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
async function call(path, options = {}) {
  const response = await fetch(`${api}/api/restaurant/admin/${path}`, {
    ...options, headers: { Authorization: `Bearer ${token}`, ...(options.body ? { 'Content-Type': 'application/json' } : {}) },
  });
  const body = await response.json();
  if (!response.ok) throw new Error(Array.isArray(body.message) ? body.message.join(' ') : body.message ?? 'Request failed');
  return body;
}
root.innerHTML = `<header class="admin-header"><a class="brand" href="/">SAFFRON <span>EXPERIENCE</span></a><h1>Staff workspace</h1></header><main class="admin-main"><section class="admin-card"><h2>Sign in with staff token</h2><p>Enter the token configured for the restaurant API. It stays in this tab only.</p><form id="signin"><label>Staff token<input type="password" name="token" autocomplete="off" required></label><button>Open dashboard</button></form><p id="auth-message" role="status"></p></section><section id="dashboard" hidden><div class="admin-grid"><section class="admin-card"><h2>Menu categories</h2><form id="category-form"><label>Category name<input name="name" required minlength="2"></label><button>Add category</button></form></section><section class="admin-card"><h2>Add a dish</h2><form id="dish-form"><label>Name<input name="name" required minlength="2"></label><label>Slug<input name="slug" required pattern="[a-z0-9-]{2,100}"></label><label>Description<textarea name="description" required minlength="5"></textarea></label><label>Price in cents<input name="priceCents" type="number" min="1" required></label><label>Category ID<input name="categoryId" required></label><button>Add dish</button></form></section><section class="admin-card"><h2>Opening hours</h2><form id="hours-form"><label>Day<select name="dayOfWeek"><option value="0">Sunday</option><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday</option></select></label><label>Opens<input name="opensAt" type="time"></label><label>Closes<input name="closesAt" type="time"></label><label class="checkbox"><input name="closed" type="checkbox"> Closed</label><button>Save hours</button></form></section></div><p id="admin-message" role="status"></p><div class="admin-grid"><section class="admin-card"><h2>Reservations</h2><div id="reservations">Loading…</div></section><section class="admin-card"><h2>Inquiries</h2><div id="inquiries">Loading…</div></section></div></section></main>`;
const message = document.querySelector('#admin-message');
const dashboard = document.querySelector('#dashboard');
async function refresh() {
  const [reservations, inquiries] = await Promise.all([call('reservations'), call('inquiries')]);
  document.querySelector('#reservations').innerHTML = reservations.length ? reservations.map((item) => `<article class="admin-row"><strong>${safe(item.guestName)}</strong><span>${safe(item.guestEmail)} · ${item.partySize} guests · ${new Date(item.startsAt).toLocaleString()}</span><label>Status<select data-reservation="${safe(item.id)}">${['PENDING','CONFIRMED','CANCELLED','COMPLETED'].map((status) => `<option value="${status}" ${status === item.status ? 'selected' : ''}>${status}</option>`).join('')}</select></label></article>`).join('') : '<p>No reservations yet.</p>';
  document.querySelector('#inquiries').innerHTML = inquiries.length ? inquiries.map((item) => `<article class="admin-row"><strong>${safe(item.name)}</strong><span>${safe(item.email)}</span><p>${safe(item.message)}</p>${item.resolved ? '<small>Resolved</small>' : `<button type="button" data-inquiry="${safe(item.id)}">Mark resolved</button>`}</article>`).join('') : '<p>No inquiries yet.</p>';
}
document.querySelector('#signin').addEventListener('submit', async (event) => {
  event.preventDefault(); token = new FormData(event.currentTarget).get('token').trim();
  try { await refresh(); dashboard.hidden = false; document.querySelector('#auth-message').textContent = 'Connected to the staff API.'; event.currentTarget.reset(); }
  catch (error) { token = ''; document.querySelector('#auth-message').textContent = error.message; }
});
for (const [selector, path, makeBody] of [
  ['#category-form', 'categories', (v) => ({ name: v.name })],
  ['#dish-form', 'dishes', (v) => ({ name: v.name, slug: v.slug, description: v.description, priceCents: Number(v.priceCents), categoryId: v.categoryId })],
  ['#hours-form', 'hours', (v) => ({ dayOfWeek: Number(v.dayOfWeek), closed: v.closed === 'on', ...v.closed === 'on' ? {} : { opensAt: v.opensAt, closesAt: v.closesAt } })],
]) {
  document.querySelector(selector).addEventListener('submit', async (event) => {
    event.preventDefault(); const form = event.currentTarget; const values = Object.fromEntries(new FormData(form));
    try { const result = await call(path, { method: 'POST', body: JSON.stringify(makeBody(values)) }); message.textContent = `Saved successfully. ${result.id ? `Record ID: ${result.id}` : ''}`; form.reset(); await refresh(); }
    catch (error) { message.textContent = error.message; }
  });
}
dashboard.addEventListener('change', async (event) => {
  if (!event.target.matches('[data-reservation]')) return;
  try { await call(`reservations/${encodeURIComponent(event.target.dataset.reservation)}`, { method: 'PATCH', body: JSON.stringify({ status: event.target.value }) }); message.textContent = 'Reservation status saved.'; }
  catch (error) { message.textContent = error.message; await refresh(); }
});
dashboard.addEventListener('click', async (event) => {
  if (!event.target.matches('[data-inquiry]')) return;
  try { await call(`inquiries/${encodeURIComponent(event.target.dataset.inquiry)}/resolve`, { method: 'PATCH' }); message.textContent = 'Inquiry resolved.'; await refresh(); }
  catch (error) { message.textContent = error.message; }
});
