const { test, expect } = require('@playwright/test');
const { PrismaClient } = require('@prisma/client');
const { randomBytes, scryptSync, randomUUID } = require('node:crypto');
process.env.DATABASE_URL ??= 'postgresql://personal_projects:local_password@localhost:5432/personal_projects?schema=public';
const db = new PrismaClient();
let staffEmail;
let testCategory;
let testDish;
const staffPassword = 'browser-test-password-123';
test.beforeAll(async () => {
  staffEmail = `browser-${randomUUID()}@example.com`;
  const salt = randomBytes(16).toString('hex');
  await db.staffUser.create({ data: { email: staffEmail, passwordHash: `${salt}:${scryptSync(staffPassword, salt, 64).toString('hex')}`, role: 'ADMIN' } });
  testCategory = await db.menuCategory.create({ data: { name: `Browser category ${randomUUID()}` } });
  testDish = await db.dish.create({ data: { name: 'Browser Test Risotto', slug: `browser-test-${randomUUID()}`, description: 'A browser test dish with saffron and herbs.', priceCents: 2400, categoryId: testCategory.id } });
});
test.afterAll(async () => { await db.dish.delete({ where: { id: testDish.id } }); await db.menuCategory.delete({ where: { id: testCategory.id } }); await db.staffUser.delete({ where: { email: staffEmail } }); await db.$disconnect(); });

test('guest can view the site and staff workspace is protected', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Every meal/ })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await expect(page.getByText('Browser Test Risotto')).toBeVisible();
  await page.locator('#menu-category').selectOption(testCategory.name);
  await expect(page.getByText('Browser Test Risotto')).toBeVisible();
  await page.locator('#menu-search').fill('no matching dish exists');
  await expect(page.getByText('No dishes match your search.')).toBeVisible();
  await page.locator('#menu-search').fill('');
  await page.locator('.dish').filter({ hasText: 'Browser Test Risotto' }).getByRole('button', { name: 'View details' }).click();
  await expect(page.locator('#dish-dialog')).toContainText('A browser test dish');
  await page.getByRole('button', { name: 'Close dish details' }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.goto('/admin.html');
  await expect(page.getByRole('heading', { name: 'Staff workspace' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Reservations' })).toBeHidden();
  await page.locator('#signin').getByLabel('Email').fill(staffEmail);
  await page.locator('#signin').getByLabel('Password').fill(staffPassword);
  await page.getByRole('button', { name: 'Open dashboard' }).click();
  await expect(page.getByRole('heading', { name: 'Reservations' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test('guest inquiry and reservation are persisted and manageable', async ({ page, request }) => {
  const email = `guest-${randomUUID()}@example.com`;
  const date = new Date(Date.now() + 40 * 24 * 60 * 60 * 1000);
  date.setUTCHours(18, 0, 0, 0);
  const dayOfWeek = date.getUTCDay();
  const previous = await db.openingHours.findUnique({ where: { dayOfWeek } });
  const login = await request.post('http://127.0.0.1:4100/api/staff/auth/login', { data: { email: staffEmail, password: staffPassword } });
  expect(login.ok()).toBe(true);
  const { token } = await login.json();
  await request.post('http://127.0.0.1:4100/api/restaurant/admin/hours', {
    headers: { Authorization: `Bearer ${token}` }, data: { dayOfWeek, closed: false, opensAt: '17:00', closesAt: '22:00' },
  });
  try {
    await page.goto('/');
    await page.locator('#contact-form [name="name"]').fill('Browser Guest');
    await page.locator('#contact-form [name="email"]').fill(email);
    await page.locator('#contact-form [name="message"]').fill('Please send information about a group dinner.');
    await page.getByRole('button', { name: /Send inquiry/ }).click();
    await expect(page.locator('#contact-state')).toContainText('inquiry was saved');
    expect(await db.contactInquiry.count({ where: { email } })).toBe(1);

    await page.locator('#reservation-form [name="guestName"]').fill('Browser Guest');
    await page.locator('#reservation-form [name="guestEmail"]').fill(email);
    await page.locator('#reservation-form [name="partySize"]').fill('2');
    await page.locator('#reservation-form [name="startsAt"]').fill(date.toISOString().slice(0, 16));
    await page.getByRole('button', { name: /Request a table/ }).click();
    await expect(page.locator('#reservation-state')).toContainText('Reservation saved');
    const tokenValue = await page.locator('#manage-form [name="token"]').inputValue();
    expect(tokenValue).toHaveLength(64);
    expect(await db.reservation.count({ where: { guestEmail: email, status: 'PENDING' } })).toBe(1);
    await page.getByRole('button', { name: 'Find reservation' }).click();
    await expect(page.locator('#manage-state')).toContainText('Browser Guest');
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Cancel this reservation' }).click();
    await expect(page.locator('#manage-state')).toContainText('Reservation cancelled');
    expect(await db.reservation.count({ where: { guestEmail: email, status: 'CANCELLED' } })).toBe(1);
  } finally {
    await db.reservation.deleteMany({ where: { guestEmail: email } });
    await db.contactInquiry.deleteMany({ where: { email } });
    if (previous) await db.openingHours.update({ where: { dayOfWeek }, data: { opensAt: previous.opensAt, closesAt: previous.closesAt, closed: previous.closed } });
    else await db.openingHours.delete({ where: { dayOfWeek } });
  }
});

test('guest and staff pages pass automated WCAG checks', async ({ page }) => {
  const AxeBuilder = require('@axe-core/playwright').default;
  for (const path of ['/', '/admin.html']) {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(results.violations, JSON.stringify(results.violations.map((violation) => ({ id: violation.id, nodes: violation.nodes.map((node) => node.target) })))).toEqual([]);
  }
});

test('verified business profile appears in local business metadata', async ({ page }) => {
  const previous = await db.restaurantProfile.findUnique({ where: { id: 'saffron' } });
  const data = { name: 'Saffron Test', addressLine1: '123 Test Street', city: 'Test City', countryCode: 'US', phone: '+12025550123', email: 'info@example.com', published: true };
  await db.restaurantProfile.upsert({ where: { id: 'saffron' }, create: { id: 'saffron', ...data }, update: data });
  try {
    await page.goto('/');
    await expect(page.getByText('123 Test Street')).toBeVisible();
    const schema = await page.locator('#restaurant-schema').textContent();
    const parsed = JSON.parse(schema);
    expect(parsed['@type']).toBe('Restaurant');
    expect(parsed.address.addressLocality).toBe('Test City');
  } finally {
    if (previous) await db.restaurantProfile.update({ where: { id: 'saffron' }, data: { name: previous.name, addressLine1: previous.addressLine1, city: previous.city, region: previous.region, postalCode: previous.postalCode, countryCode: previous.countryCode, phone: previous.phone, email: previous.email, published: previous.published } });
    else await db.restaurantProfile.delete({ where: { id: 'saffron' } });
  }
});

test('staff can create, edit, and archive a menu item', async ({ page }) => {
  const categoryName = `Staff category ${randomUUID()}`;
  const dishName = 'Staff Browser Dish';
  const dishSlug = `staff-browser-${randomUUID()}`;
  let categoryId;
  let dishId;
  try {
    await page.goto('/admin.html');
    await page.locator('#signin [name="email"]').fill(staffEmail);
    await page.locator('#signin [name="password"]').fill(staffPassword);
    await page.getByRole('button', { name: 'Open dashboard' }).click();
    await expect(page.locator('#auth-message')).toContainText('Signed in as ADMIN');
    await expect(page.getByRole('heading', { name: 'Menu categories' })).toBeVisible();
    await page.locator('#category-form [name="name"]').fill(categoryName);
    await page.locator('#category-form button').click();
    await expect(page.locator('#admin-message')).toContainText('Saved successfully');
    const category = await db.menuCategory.findUnique({ where: { name: categoryName } });
    categoryId = category.id;
    await page.locator('#dish-form [name="name"]').fill(dishName);
    await page.locator('#dish-form [name="slug"]').fill(dishSlug);
    await page.locator('#dish-form [name="description"]').fill('A real database entry created through the staff browser test.');
    await page.locator('#dish-form [name="priceCents"]').fill('2100');
    await page.locator('#dish-category').selectOption(categoryId);
    await page.locator('#dish-form button').click();
    await expect(page.locator('#dish-items')).toContainText(dishName);
    dishId = (await db.dish.findUnique({ where: { slug: dishSlug } })).id;
    await page.locator(`[data-edit-dish="${dishId}"] [name="priceCents"]`).fill('2300');
    await page.locator(`[data-edit-dish="${dishId}"] button`).click();
    await expect(page.locator('#admin-message')).toContainText('Dish changes saved');
    expect((await db.dish.findUnique({ where: { id: dishId } })).priceCents).toBe(2300);
    page.once('dialog', (dialog) => dialog.accept());
    await page.locator(`[data-archive-dish="${dishId}"]`).click();
    await expect(page.locator('#admin-message')).toContainText('Dish archived');
    expect((await db.dish.findUnique({ where: { id: dishId } })).archivedAt).not.toBeNull();
  } finally {
    if (dishId) await db.dish.delete({ where: { id: dishId } });
    if (categoryId) await db.menuCategory.delete({ where: { id: categoryId } });
  }
});

test('dish dialog works by keyboard and reduced motion is honored', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const dishButton = page.locator('.dish').filter({ hasText: 'Browser Test Risotto' }).getByRole('button', { name: 'View details' });
  await dishButton.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#dish-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#dish-dialog')).toBeHidden();
  const transform = await page.locator('.story h2').evaluate((element) => getComputedStyle(element).transform);
  expect(transform).toBe('none');
});
