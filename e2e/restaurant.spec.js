const { test, expect } = require('@playwright/test');

test('guest can view the site and staff workspace is protected', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Every meal/ })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await expect(page.getByText('The seasonal menu is being prepared.')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.goto('/admin.html');
  await expect(page.getByRole('heading', { name: 'Staff workspace' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Reservations' })).toBeHidden();
  await page.getByLabel('Staff token').fill('integration-only-secret-token-1234567890');
  await page.getByRole('button', { name: 'Open dashboard' }).click();
  await expect(page.getByRole('heading', { name: 'Reservations' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});
