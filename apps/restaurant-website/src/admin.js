import './style.css';
import './admin.css';

const root = document.querySelector('#admin');
const api = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';
let token = '';
let staffRole = '';
const safe = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
async function call(path, options = {}) {
  const response = await fetch(`${api}/api/restaurant/admin/${path}`, {
    ...options, headers: { Authorization: `Bearer ${token}`, ...(options.body ? { 'Content-Type': 'application/json' } : {}) },
  });
  const body = await response.json();
  if (!response.ok) throw new Error(Array.isArray(body.message) ? body.message.join(' ') : body.message ?? 'Request failed');
  return body;
}
async function staffCall(path = '', options = {}) {
  const response = await fetch(`${api}/api/staff/users${path}`, { ...options, headers: { Authorization: `Bearer ${token}`, ...(options.body ? { 'Content-Type': 'application/json' } : {}) } });
  const body = await response.json();
  if (!response.ok) throw new Error(Array.isArray(body.message) ? body.message.join(' ') : body.message ?? 'Request failed');
  return body;
}
root.innerHTML = `<header class="admin-header"><a class="brand" href="/">SAFFRON <span>EXPERIENCE</span></a><h1>Staff workspace</h1></header><main class="admin-main"><section class="admin-card"><h2>Staff sign in</h2><p>Use your staff account. The session stays in this tab only.</p><form id="signin"><label>Email<input type="email" name="email" autocomplete="username" required></label><label>Password<input type="password" name="password" autocomplete="current-password" required></label><button>Open dashboard</button></form><p id="auth-message" role="status"></p></section><section id="dashboard" hidden><button id="signout" type="button">Sign out</button><div class="admin-grid"><section class="admin-card" id="profile-card" hidden><h2>Restaurant contact details</h2><p>Publish only verified business details.</p><form id="profile-form"><label>Business name<input name="name" required minlength="2"></label><label>Street address<input name="addressLine1" required minlength="4"></label><label>City<input name="city" required minlength="2"></label><label>Region<input name="region"></label><label>Postal code<input name="postalCode"></label><label>Country code (2 letters)<input name="countryCode" required pattern="[A-Z]{2}"></label><label>Phone<input name="phone" type="tel" required></label><label>Email<input name="email" type="email" required></label><label class="checkbox"><input name="published" type="checkbox"> Publish details</label><button>Save contact details</button></form></section><section class="admin-card" id="staff-card" hidden><h2>Staff accounts</h2><form id="staff-form"><label>Email<input name="email" type="email" required></label><label>Temporary password<input name="password" type="password" minlength="14" required autocomplete="new-password"></label><label>Role<select name="role"><option value="MANAGER">Manager</option><option value="ADMIN">Administrator</option></select></label><button>Add staff member</button></form><div id="staff-users"></div></section><section class="admin-card"><h2>Menu categories</h2><form id="category-form"><label>Category name<input name="name" required minlength="2"></label><button>Add category</button></form></section><section class="admin-card"><h2>Add a dish</h2><form id="dish-form"><label>Name<input name="name" required minlength="2"></label><label>Slug<input name="slug" required pattern="[a-z0-9-]{2,100}"></label><label>Description<textarea name="description" required minlength="5"></textarea></label><label>Price in cents<input name="priceCents" type="number" min="1" required></label><label>Category<select name="categoryId" id="dish-category" required></select></label><button>Add dish</button></form></section><section class="admin-card"><h2>Create a reservation</h2><form id="staff-reservation-form"><label>Guest name<input name="guestName" required minlength="2"></label><label>Guest email<input name="guestEmail" type="email" required></label><label>Party size<input name="partySize" type="number" min="1" max="12" required></label><label>Date and time<input name="startsAt" type="datetime-local" step="1800" required></label><button>Save reservation</button></form></section><section class="admin-card"><h2>Gallery upload</h2><form id="gallery-form"><label>Image<input name="image" type="file" accept="image/png,image/jpeg,image/webp" required></label><label>Description<input name="alt" required minlength="3" maxlength="160"></label><button>Upload image</button></form></section><section class="admin-card"><h2>Opening hours</h2><form id="hours-form"><label>Day<select name="dayOfWeek"><option value="0">Sunday</option><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday</option></select></label><label>Opens<input name="opensAt" type="time"></label><label>Closes<input name="closesAt" type="time"></label><label class="checkbox"><input name="closed" type="checkbox"> Closed</label><button>Save hours</button></form></section></div><p id="admin-message" role="status"></p><div class="admin-grid"><section class="admin-card"><h2>Reservations</h2><div id="reservations">Loading…</div></section><section class="admin-card"><h2>Inquiries</h2><div id="inquiries">Loading…</div></section><section class="admin-card"><h2>Gallery</h2><div id="gallery-items">Loading…</div></section><section class="admin-card"><h2>Menu items</h2><div id="dish-items">Loading…</div></section></div></section></main>`;
const message = document.querySelector('#admin-message');
const dashboard = document.querySelector('#dashboard');
async function refresh() {
  const [reservations, inquiries, images, categories, dishes] = await Promise.all([call('reservations'), call('inquiries'), call('gallery'), call('categories'), call('dishes')]);
  const staffCard = document.querySelector('#staff-card'); staffCard.hidden = staffRole !== 'ADMIN';
  const profileCard = document.querySelector('#profile-card'); profileCard.hidden = staffRole !== 'ADMIN';
  if (staffRole === 'ADMIN') {
    const { profile } = await call('profile');
    if (profile) { for (const [key, value] of Object.entries(profile)) { const input = document.querySelector(`#profile-form [name="${key}"]`); if (input) { if (input.type === 'checkbox') input.checked = value; else input.value = value ?? ''; } } }
    const users = await staffCall();
    document.querySelector('#staff-users').innerHTML = users.map((user) => `<article class="admin-row"><strong>${safe(user.email)}</strong><span>${user.role} · ${user.active ? 'Active' : 'Inactive'}</span>${user.active ? `<button type="button" data-staff-id="${safe(user.id)}">Deactivate</button>` : ''}</article>`).join('');
  }
  const categorySelect = document.querySelector('#dish-category'); categorySelect.replaceChildren();
  for (const category of categories) { const option = document.createElement('option'); option.value = category.id; option.textContent = category.name; categorySelect.append(option); }
  document.querySelector('#reservations').innerHTML = reservations.length ? reservations.map((item) => `<article class="admin-row"><strong>${safe(item.guestName)}</strong><span>${safe(item.guestEmail)} · ${item.partySize} guests · ${new Date(item.startsAt).toLocaleString()}</span><label>Status<select data-reservation="${safe(item.id)}">${['PENDING','CONFIRMED','CANCELLED','COMPLETED'].map((status) => `<option value="${status}" ${status === item.status ? 'selected' : ''}>${status}</option>`).join('')}</select></label></article>`).join('') : '<p>No reservations yet.</p>';
  document.querySelector('#dish-items').innerHTML = dishes.length ? dishes.map((item) => `<article class="admin-row"><strong>${safe(item.name)}</strong><span>${safe(item.category.name)} · ${item.available ? 'Available' : 'Hidden'}</span><form data-edit-dish="${safe(item.id)}"><label>Name<input name="name" value="${safe(item.name)}" required minlength="2"></label><label>Description<textarea name="description" required minlength="5">${safe(item.description)}</textarea></label><label>Price in cents<input name="priceCents" type="number" min="1" value="${item.priceCents}" required></label><button>Save changes</button></form><button type="button" data-dish-id="${safe(item.id)}" data-available="${!item.available}">${item.available ? 'Hide' : 'Show'}</button><button type="button" data-archive-dish="${safe(item.id)}">Archive</button></article>`).join('') : '<p>No dishes yet.</p>';
  document.querySelector('#gallery-items').innerHTML = images.length ? images.map((item) => `<article class="admin-row"><strong>${safe(item.alt)}</strong><span>${item.visible ? 'Visible' : 'Hidden'}</span><button type="button" data-image="${safe(item.id)}" data-visible="${!item.visible}">${item.visible ? 'Hide' : 'Show'}</button></article>`).join('') : '<p>No images yet.</p>';
  document.querySelector('#inquiries').innerHTML = inquiries.length ? inquiries.map((item) => `<article class="admin-row"><strong>${safe(item.name)}</strong><span>${safe(item.email)}</span><p>${safe(item.message)}</p>${item.resolved ? '<small>Resolved</small>' : `<button type="button" data-inquiry="${safe(item.id)}">Mark resolved</button>`}</article>`).join('') : '<p>No inquiries yet.</p>';
}
document.querySelector('#signin').addEventListener('submit', async (event) => {
  event.preventDefault(); const form = event.currentTarget; const values = Object.fromEntries(new FormData(form));
  try {
    const response = await fetch(`${api}/api/staff/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
    const result = await response.json();
    if (!response.ok) throw new Error(response.status === 429 ? 'Too many sign-in attempts. Try again in a minute.' : result.message ?? 'Sign in failed.');
    token = result.token; staffRole = result.role; await refresh(); dashboard.hidden = false; document.querySelector('#auth-message').textContent = `Signed in as ${result.role}.`; form.reset(); }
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

document.querySelector('#signout').addEventListener('click', async () => {
  try { await fetch(`${api}/api/staff/auth/logout`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } }); }
  finally { token = ''; staffRole = ''; dashboard.hidden = true; document.querySelector('#auth-message').textContent = 'Signed out.'; }
});

document.querySelector('#gallery-form').addEventListener('submit', async (event) => {
  event.preventDefault(); const form = event.currentTarget; const button = form.querySelector('button'); button.disabled = true;
  try {
    const response = await fetch(`${api}/api/restaurant/admin/gallery`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: new FormData(form) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message ?? 'Upload failed.');
    message.textContent = 'Image uploaded.'; form.reset(); await refresh();
  } catch (error) { message.textContent = error.message || 'Upload failed.'; }
  finally { button.disabled = false; }
});
dashboard.addEventListener('click', async (event) => {
  if (!event.target.matches('[data-image]')) return;
  try { await call(`gallery/${encodeURIComponent(event.target.dataset.image)}`, { method: 'PATCH', body: JSON.stringify({ visible: event.target.dataset.visible === 'true' }) }); message.textContent = 'Image visibility saved.'; await refresh(); }
  catch (error) { message.textContent = error.message; }
});

dashboard.addEventListener('click', async (event) => {
  if (!event.target.matches('[data-dish-id]')) return;
  try { await call(`dishes/${encodeURIComponent(event.target.dataset.dishId)}`, { method: 'PATCH', body: JSON.stringify({ available: event.target.dataset.available === 'true' }) }); message.textContent = 'Dish availability saved.'; await refresh(); }
  catch (error) { message.textContent = error.message; }
});

document.querySelector('#staff-form').addEventListener('submit', async (event) => {
  event.preventDefault(); const form = event.currentTarget;
  try { await staffCall('', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))) }); message.textContent = 'Staff account created. Share the temporary password through an approved private channel.'; form.reset(); await refresh(); }
  catch (error) { message.textContent = error.message; }
});
dashboard.addEventListener('click', async (event) => {
  if (!event.target.matches('[data-staff-id]')) return;
  if (!window.confirm('Deactivate this staff account?')) return;
  try { await staffCall(`/${encodeURIComponent(event.target.dataset.staffId)}`, { method: 'PATCH', body: JSON.stringify({ active: false }) }); message.textContent = 'Staff account deactivated.'; await refresh(); }
  catch (error) { message.textContent = error.message; }
});

document.querySelector('#profile-form').addEventListener('submit', async (event) => {
  event.preventDefault(); const form = event.currentTarget; const values = Object.fromEntries(new FormData(form));
  const body = { ...values, region: values.region || null, postalCode: values.postalCode || null, published: values.published === 'on' };
  try { await call('profile', { method: 'PUT', body: JSON.stringify(body) }); message.textContent = body.published ? 'Verified contact details published.' : 'Contact details saved as a draft.'; }
  catch (error) { message.textContent = error.message; }
});

dashboard.addEventListener('submit', async (event) => {
  if (!event.target.matches('[data-edit-dish]')) return;
  event.preventDefault(); const form = event.target; const values = Object.fromEntries(new FormData(form));
  try { await call(`dishes/${encodeURIComponent(form.dataset.editDish)}`, { method: 'PATCH', body: JSON.stringify({ name: values.name, description: values.description, priceCents: Number(values.priceCents) }) }); message.textContent = 'Dish changes saved.'; await refresh(); }
  catch (error) { message.textContent = error.message; }
});
dashboard.addEventListener('click', async (event) => {
  if (!event.target.matches('[data-archive-dish]')) return;
  if (!window.confirm('Archive this dish? It will disappear from the guest menu.')) return;
  try { await call(`dishes/${encodeURIComponent(event.target.dataset.archiveDish)}`, { method: 'DELETE' }); message.textContent = 'Dish archived.'; await refresh(); }
  catch (error) { message.textContent = error.message; }
});

document.querySelector('#staff-reservation-form').addEventListener('submit', async (event) => {
  event.preventDefault(); const form = event.currentTarget; const values = Object.fromEntries(new FormData(form));
  try {
    const result = await call('reservations', { method: 'POST', body: JSON.stringify({ guestName: values.guestName, guestEmail: values.guestEmail, partySize: Number(values.partySize), startsAt: new Date(values.startsAt).toISOString() }) });
    message.textContent = `Reservation saved. Reference: ${result.id}. Share this private management token with the guest: ${result.managementToken}`;
    form.reset(); await refresh();
  } catch (error) { message.textContent = error.message; }
});
