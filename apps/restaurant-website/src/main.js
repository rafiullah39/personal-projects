import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const app = document.querySelector('#app');
app.innerHTML = `
  <header class="site-header"><a class="brand" href="#home">SAFFRON <span>EXPERIENCE</span></a><nav aria-label="Main navigation"><a href="#story">Our story</a><a href="#menu">Menu</a><a href="#visit">Visit</a></nav><a class="header-cta" href="#reserve">Reserve a table <span aria-hidden="true">↗</span></a></header>
  <main id="home"><section class="hero"><div class="hero-copy"><p class="eyebrow">AN INVITATION TO SLOW DOWN · EST. 2024</p><h1>Every meal<br>has a <em>story.</em></h1><p class="hero-intro">Seasonal ingredients. Honest craft. An evening that stays with you long after the last course.</p><div class="hero-actions"><a class="button" href="#reserve">Book your table <span aria-hidden="true">↗</span></a><a class="text-link" href="#menu">Explore the menu <span aria-hidden="true">↓</span></a></div></div><div class="hero-art"><img class="hero-photo" src="/images/saffron-risotto.webp" alt="An artfully plated saffron risotto on a ceramic plate" fetchpriority="high"><p class="art-caption">GOOD FOOD. GOOD COMPANY.</p></div><div class="hero-bottom"><span>01 / 03 — THE EXPERIENCE</span><span>SCROLL TO DISCOVER ↓</span></div></section>
  <section id="story" class="story"><p class="eyebrow">THE SAFFRON WAY</p><h2>Made with intention.<br><em>Shared with joy.</em></h2><p>We believe the best moments happen around a table. Our kitchen follows the seasons, honors the ingredients, and makes room for everyone.</p></section>
  <section id="menu" class="menu"><div class="section-heading"><div><p class="eyebrow">FROM OUR KITCHEN</p><h2>A taste of <em>what's in season.</em></h2></div><span>Fresh ingredients. Thoughtful plates.</span></div><div class="menu-tools"><label>Search the menu <input id="menu-search" type="search" placeholder="Search dishes"></label><label>Category <select id="menu-category"><option value="">All dishes</option></select></label></div><div id="menu-state" class="menu-state" aria-live="polite">Loading the menu…</div></section>
  <section class="gallery-section"><p class="eyebrow">A LOOK INSIDE</p><h2>At the <em>table.</em></h2><div id="gallery-state" class="gallery-grid" aria-live="polite">Loading gallery…</div></section><dialog id="dish-dialog"><button id="close-dish" type="button" aria-label="Close dish details">×</button><div id="dish-detail"></div></dialog>
  <section id="reserve" class="reserve"><p class="eyebrow">YOUR SEAT AWAITS</p><h2>Make an evening <em>of it.</em></h2><p>Choose a time and we’ll save your request immediately.</p><form id="reservation-form" class="reservation-form"><label>Your name<input name="guestName" required minlength="2" maxlength="100" autocomplete="name"></label><label>Email<input name="guestEmail" type="email" required autocomplete="email"></label><label>Party size<input name="partySize" type="number" min="1" max="12" value="2" required></label><label>Date and time<input name="startsAt" type="datetime-local" step="1800" required></label><button type="submit">Request a table ↗</button></form><p id="reservation-state" role="status" aria-live="polite"></p><div class="manage-booking"><h3>Manage a reservation</h3><p>Enter the private management token you received when booking.</p><form id="manage-form"><label>Management token<input name="token" required minlength="64" maxlength="64" autocomplete="off"></label><button type="submit">Find reservation</button></form><div id="manage-state" role="status" aria-live="polite"></div></div></section>
  <section class="contact"><p class="eyebrow">GET IN TOUCH</p><h2>Ask us <em>anything.</em></h2><form id="contact-form" class="reservation-form"><label>Your name<input name="name" required minlength="2"></label><label>Email<input name="email" type="email" required></label><label class="message-label">Message<textarea name="message" required minlength="10"></textarea></label><button type="submit">Send inquiry ↗</button></form><p id="contact-state" role="status" aria-live="polite"></p></section>
  <section id="visit" class="visit"><div><p class="eyebrow">PLAN YOUR VISIT</p><h2>We saved you <em>a seat.</em></h2><div id="profile-state" aria-live="polite">Loading contact details…</div></div><div><h3>Opening hours</h3><div id="hours-state" aria-live="polite">Loading opening hours…</div></div></section><footer><div class="footer-brand">SAFFRON <span>EXPERIENCE</span></div><p>Come hungry. Leave with a story.</p><small>© ${new Date().getFullYear()} Saffron Experience</small></footer></main>`;


const api = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';
const menuState = document.querySelector('#menu-state');
const search = document.querySelector('#menu-search');
const categorySelect = document.querySelector('#menu-category');
let dishes = [];
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
function renderMenu() {
  const term = search.value.trim().toLowerCase();
  const shown = dishes.filter((dish) => dish.name.toLowerCase().includes(term) && (!categorySelect.value || dish.category.name === categorySelect.value));
  menuState.innerHTML = shown.length
    ? `<div class="dish-grid">${shown.map((dish) => `<article class="dish"><p class="eyebrow">${escapeHtml(dish.category.name)}</p><h3>${escapeHtml(dish.name)}</h3><p>${escapeHtml(dish.description)}</p><strong>${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(dish.priceCents / 100)}</strong><button type="button" data-dish="${escapeHtml(dish.slug)}">View details</button></article>`).join('')}</div>`
    : '<p>No dishes match your search. Please try another name.</p>';
}
fetch(`${api}/api/restaurant/menu`).then(async (response) => {
  if (!response.ok) throw new Error('Menu unavailable');
  dishes = await response.json();
  if (dishes.length) {
    for (const name of [...new Set(dishes.map((dish) => dish.category.name))]) { const option = document.createElement('option'); option.value = name; option.textContent = name; categorySelect.append(option); }
    renderMenu();
  }
  else menuState.textContent = 'The seasonal menu is being prepared. Please check back soon.';
}).catch(() => { menuState.textContent = 'The menu could not be loaded. Please try again later.'; });
search.addEventListener('input', () => { if (dishes.length) renderMenu(); });
categorySelect.addEventListener('change', () => { if (dishes.length) renderMenu(); });

const form = document.querySelector('#reservation-form');
const reservationState = document.querySelector('#reservation-state');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const button = form.querySelector('button');
  button.disabled = true;
  reservationState.textContent = 'Saving your reservation…';
  const values = Object.fromEntries(new FormData(form));
  try {
    const response = await fetch(`${api}/api/restaurant/reservations`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guestName: values.guestName, guestEmail: values.guestEmail, partySize: Number(values.partySize), startsAt: new Date(values.startsAt).toISOString() }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(Array.isArray(result.message) ? result.message.join(' ') : result.message ?? 'Reservation failed.');
    reservationState.textContent = `Reservation saved. Reference: ${result.id}. Save this private management token to view or cancel it: ${result.managementToken}`;
    document.querySelector('#manage-form [name="token"]').value = result.managementToken;
    form.reset();
  } catch (error) {
    reservationState.textContent = error.message || 'Could not save the reservation. Please try again.';
  } finally { button.disabled = false; }
});

const contactForm = document.querySelector('#contact-form');
const contactState = document.querySelector('#contact-state');
contactForm.addEventListener('submit', async (event) => {
  event.preventDefault(); if (!contactForm.reportValidity()) return;
  const button = contactForm.querySelector('button'); button.disabled = true; contactState.textContent = 'Sending your inquiry…';
  try {
    const response = await fetch(`${api}/api/restaurant/inquiries`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(contactForm))) });
    const result = await response.json();
    if (!response.ok) throw new Error(Array.isArray(result.message) ? result.message.join(' ') : result.message ?? 'Could not send inquiry.');
    contactState.textContent = 'Your inquiry was saved. The restaurant team can review it.'; contactForm.reset();
  } catch (error) { contactState.textContent = error.message || 'Could not send inquiry. Please try again.'; }
  finally { button.disabled = false; }
});

const manageForm = document.querySelector('#manage-form');
const manageState = document.querySelector('#manage-state');
manageForm.addEventListener('submit', async (event) => {
  event.preventDefault(); const token = new FormData(manageForm).get('token').trim();
  manageState.textContent = 'Finding your reservation…';
  try {
    const response = await fetch(`${api}/api/restaurant/reservations/manage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message ?? 'Reservation not found.');
    manageState.replaceChildren();
    const details = document.createElement('p');
    details.textContent = `${result.guestName}: ${new Date(result.startsAt).toLocaleString()}, ${result.partySize} guests. Status: ${result.status}.`;
    manageState.append(details);
    if (result.status === 'PENDING' || result.status === 'CONFIRMED') {
      const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = 'Cancel this reservation';
      cancel.addEventListener('click', async () => {
        if (!window.confirm('Cancel this reservation?')) return;
        try {
          const response = await fetch(`${api}/api/restaurant/reservations/cancel`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) });
          const result = await response.json();
          if (!response.ok) throw new Error(result.message ?? 'Cancellation failed.');
          details.textContent = 'Reservation cancelled.'; cancel.remove();
        } catch (error) { details.textContent = error.message || 'Cancellation failed.'; }
      });
      manageState.append(cancel);
    }
  } catch (error) { manageState.textContent = error.message || 'Could not find the reservation.'; }
});

const dishDialog = document.querySelector('#dish-dialog');
menuState.addEventListener('click', async (event) => {
  const slug = event.target.closest('[data-dish]')?.dataset.dish;
  if (!slug) return;
  const detail = document.querySelector('#dish-detail'); detail.textContent = 'Loading dish…'; dishDialog.showModal();
  try {
    const response = await fetch(`${api}/api/restaurant/menu/${encodeURIComponent(slug)}`);
    if (!response.ok) throw new Error('Dish details are unavailable.');
    const dish = await response.json();
    detail.replaceChildren();
    const category = document.createElement('p'); category.className = 'eyebrow'; category.textContent = dish.category.name;
    const heading = document.createElement('h2'); heading.textContent = dish.name;
    const description = document.createElement('p'); description.textContent = dish.description;
    const price = document.createElement('strong'); price.textContent = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(dish.priceCents / 100);
    detail.append(category, heading, description, price);
  } catch (error) { detail.textContent = error.message; }
});
document.querySelector('#close-dish').addEventListener('click', () => dishDialog.close());
const galleryState = document.querySelector('#gallery-state');
fetch(`${api}/api/restaurant/gallery`).then(async (response) => {
  if (!response.ok) throw new Error('Gallery unavailable');
  const images = await response.json();
  galleryState.replaceChildren();
  if (!images.length) { galleryState.textContent = 'Gallery images are being prepared.'; return; }
  for (const item of images) {
    const img = document.createElement('img'); img.src = `${api}/api/restaurant/gallery/${encodeURIComponent(item.id)}/file`;
    img.alt = item.alt; img.loading = 'lazy'; galleryState.append(img);
  }
}).catch(() => { galleryState.textContent = 'Gallery could not be loaded.'; });

let currentHours = [];
let currentProfile = null;
function updateRestaurantSchema() {
  if (!currentProfile) return;
  let script = document.querySelector('#restaurant-schema');
  if (!script) { script = document.createElement('script'); script.id = 'restaurant-schema'; script.type = 'application/ld+json'; document.head.append(script); }
  script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Restaurant', name: currentProfile.name, url: window.location.origin, telephone: currentProfile.phone, email: currentProfile.email, address: { '@type': 'PostalAddress', streetAddress: currentProfile.addressLine1, addressLocality: currentProfile.city, addressRegion: currentProfile.region, postalCode: currentProfile.postalCode, addressCountry: currentProfile.countryCode }, openingHoursSpecification: currentHours.filter((day) => !day.closed).map((day) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${weekdayNames[day.dayOfWeek]}`, opens: day.opensAt, closes: day.closesAt })) });
}
const hoursState = document.querySelector('#hours-state');
const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
fetch(`${api}/api/restaurant/hours`).then(async (response) => {
  if (!response.ok) throw new Error('Hours unavailable');
  const hours = await response.json(); currentHours = hours; updateRestaurantSchema(); hoursState.replaceChildren();
  if (!hours.length) { hoursState.textContent = 'Opening hours will be announced soon.'; return; }
  for (const day of hours) {
    const row = document.createElement('p'); row.className = 'hours-row';
    const label = document.createElement('strong'); label.textContent = weekdayNames[day.dayOfWeek] ?? 'Day';
    const value = document.createElement('span'); value.textContent = day.closed ? 'Closed' : `${day.opensAt}–${day.closesAt}`;
    row.append(label, value); hoursState.append(row);
  }
}).catch(() => { hoursState.textContent = 'Opening hours could not be loaded.'; });

const profileState = document.querySelector('#profile-state');
fetch(`${api}/api/restaurant/profile`).then(async (response) => {
  if (!response.ok) throw new Error('Profile unavailable');
  const { profile } = await response.json(); currentProfile = profile; updateRestaurantSchema(); profileState.replaceChildren();
  if (!profile) { profileState.textContent = 'Address and contact details will be published once verified.'; return; }
  const address = document.createElement('p');
  address.textContent = [profile.addressLine1, profile.city, profile.region, profile.postalCode, profile.countryCode].filter(Boolean).join(', ');
  const phone = document.createElement('a'); phone.href = `tel:${profile.phone.replace(/[^+0-9]/g, '')}`; phone.textContent = profile.phone;
  const email = document.createElement('a'); email.href = `mailto:${profile.email}`; email.textContent = profile.email;
  profileState.append(address, phone, document.createElement('br'), email);
}).catch(() => { profileState.textContent = 'Contact details could not be loaded.'; });

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.registerPlugin(ScrollTrigger);
  for (const element of document.querySelectorAll('.story h2, .section-heading h2, .gallery-section h2, .reserve h2, .contact h2, .visit h2')) {
    gsap.fromTo(element, { y: 20 }, { y: 0, duration: 0.65, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 92%', once: true } });
  }
}
