const { test, expect } = require('@playwright/test');
const { PrismaClient } = require('@prisma/client');
const { randomUUID } = require('node:crypto');
process.env.DATABASE_URL ??= 'postgresql://personal_projects:local_password@localhost:5432/personal_projects?schema=public';
const db = new PrismaClient();
let property;

test.beforeAll(async () => {
  property = await db.property.create({ data: { slug: `browser-residence-${randomUUID()}`, title: 'Browser Test Residence', description: 'A thoughtfully detailed apartment for a real browser journey.', price: '425000.00', propertyType: 'APARTMENT', listingType: 'SALE', status: 'ACTIVE', location: 'Harbor District', city: 'Browser City', countryCode: 'US', bedrooms: 3, bathrooms: 2 } });
});
test.afterAll(async () => {
  await db.propertyFavorite.deleteMany({ where: { propertyId: property.id } });
  await db.propertyInquiry.deleteMany({ where: { propertyId: property.id } });
  await db.viewingAppointment.deleteMany({ where: { propertyId: property.id } });
  await db.property.delete({ where: { id: property.id } });
  await db.$disconnect();
});

test('search and property lead forms persist from the browser', async ({ page }) => {
  await page.goto('http://127.0.0.1:3101');
  await expect(page.getByRole('heading', { name: /Find where/ })).toBeVisible();
  await expect(page.getByText('Browser Test Residence')).toBeVisible();
  const save = page.locator('.property-card').filter({ hasText: 'Browser Test Residence' }).locator('.favorite-button');
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('.property-card').filter({ hasText: 'Browser Test Residence' }).locator('.favorite-button')).toHaveAttribute('aria-pressed', 'true');
  await page.getByPlaceholder('City or neighborhood').fill('Browser City');
  await page.getByRole('button', { name: /Search/ }).click();
  await expect(page.getByText('Browser Test Residence')).toBeVisible();
  await page.getByRole('button', { name: 'View property ↗' }).click();
  const dialog = page.locator('#property-dialog');
  await expect(dialog).toContainText('Browser Test Residence');
  const inquiry = dialog.locator('form[data-kind="inquiries"]');
  await inquiry.getByLabel('Your name').fill('Browser Buyer');
  await inquiry.getByLabel('Email address').fill('buyer@example.com');
  await inquiry.getByLabel('Your question').fill('Could I receive more information about this property?');
  await inquiry.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(inquiry.getByRole('status')).toContainText('Inquiry received');
  expect(await db.propertyInquiry.count({ where: { propertyId: property.id, email: 'buyer@example.com' } })).toBe(1);
  const viewing = dialog.locator('form[data-kind="viewings"]');
  await viewing.getByLabel('Your name').fill('Browser Buyer');
  await viewing.getByLabel('Email address').fill('buyer@example.com');
  const desired = new Date(Date.now() + 48 * 60 * 60 * 1000);
  await viewing.getByLabel('Preferred viewing time').fill(`${desired.getFullYear()}-${String(desired.getMonth() + 1).padStart(2, '0')}-${String(desired.getDate()).padStart(2, '0')}T${String(desired.getHours()).padStart(2, '0')}:${String(desired.getMinutes()).padStart(2, '0')}`);
  await viewing.getByRole('button', { name: 'Request viewing' }).click();
  await expect(viewing.getByRole('status')).toContainText('Viewing request received');
  expect(await db.viewingAppointment.count({ where: { propertyId: property.id, email: 'buyer@example.com' } })).toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});
