const { test, expect } = require('@playwright/test');
const { PrismaClient } = require('@prisma/client');
const { randomBytes, scryptSync, randomUUID } = require('node:crypto');
process.env.DATABASE_URL ??= 'postgresql://personal_projects:local_password@localhost:5432/personal_projects?schema=public';
const db = new PrismaClient();
let staffEmail;
const staffPassword = 'browser-test-password-123';
test.beforeAll(async () => {
  staffEmail = `browser-${randomUUID()}@example.com`;
  const salt = randomBytes(16).toString('hex');
  await db.staffUser.create({ data: { email: staffEmail, passwordHash: `${salt}:${scryptSync(staffPassword, salt, 64).toString('hex')}`, role: 'ADMIN' } });
});
test.afterAll(async () => { await db.staffUser.delete({ where: { email: staffEmail } }); await db.$disconnect(); });

test('guest can view the site and staff workspace is protected', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Every meal/ })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await expect(page.getByText('The seasonal menu is being prepared.')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.goto('/admin.html');
  await expect(page.getByRole('heading', { name: 'Staff workspace' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Reservations' })).toBeHidden();
  await page.getByLabel('Email').fill(staffEmail);
  await page.getByLabel('Password').fill(staffPassword);
  await page.getByRole('button', { name: 'Open dashboard' }).click();
  await expect(page.getByRole('heading', { name: 'Reservations' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});
