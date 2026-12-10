const { test, expect } = require('@playwright/test');
const { AxeBuilder } = require('@axe-core/playwright');
const { PrismaClient } = require('@prisma/client');
process.env.DATABASE_URL??='postgresql://personal_projects:local_password@localhost:5432/personal_projects?schema=public';
test.use({ baseURL: 'http://127.0.0.1:3109' });
const db=new PrismaClient();let inquiryEmail;

test('collection shows all nine products with honest status and accessible controls', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Nine ideas/i })).toBeVisible();
  await expect(page.locator('.project-card')).toHaveCount(9);
  await expect(page.getByText('Healthcare remains in planning')).toBeVisible();
  await expect(page.getByRole('button', { name: 'In planning' })).toBeVisible();
  await page.getByRole('button', { name: 'In planning' }).click();
  await expect(page.locator('.project-card:visible')).toHaveCount(1);
  await expect(page.locator('.project-card:visible')).toContainText('Health Beyond Limits');
  await page.getByRole('button', { name: 'All nine' }).click();
  await expect(page.locator('.project-card:visible')).toHaveCount(9);
  const violations=await new AxeBuilder({page}).analyze();
  expect(violations.violations).toEqual([]);
});

test('case study presents an honest interface study and toggles frame sizes', async ({ page }) => {
  await page.goto('/project/form-and-space');
  await expect(page.getByRole('heading', { name: 'Form & Space' })).toBeVisible();
  await expect(page.getByText('Not configured')).toBeVisible();
  await expect(page.getByText(/not a deployed site/i)).toBeVisible();
  await page.getByRole('button', { name: 'Mobile' }).click();
  await expect(page.locator('.interface-frame')).toHaveClass(/mobile-frame/);
  await expect(page.getByRole('button', { name: 'Mobile' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Desktop' }).click();
  await expect(page.locator('.interface-frame')).not.toHaveClass(/mobile-frame/);
  const violations=await new AxeBuilder({page}).analyze();expect(violations.violations).toEqual([]);
});

test('contact inquiry persists through the API', async ({ page }) => {
  await page.goto('/#contact');
  await page.locator('#inquiry-form [name="name"]').fill('Portfolio Browser Test');
  inquiryEmail=`portfolio-${Date.now()}@example.test`;
  await page.locator('#inquiry-form [name="email"]').fill(inquiryEmail);
  await page.locator('#inquiry-form [name="subject"]').fill('A portfolio discussion');
  await page.locator('#inquiry-form [name="message"]').fill('I would like to discuss a full-stack product project and its next steps.');
  const responsePromise = page.waitForResponse(response => response.url().includes('/api/portfolio/inquiries') && response.request().method() === 'POST');
  await page.getByRole('button', { name: /Send inquiry/i }).click();
  const response = await responsePromise;
  expect(response.status()).toBe(201);
  const body = await response.json();
  expect(body.received).toBe(true);
  expect(body.reference).toBeTruthy();
  await expect(page.getByRole('status')).toContainText('Inquiry received and stored');
});

test.afterAll(async()=>{if(inquiryEmail)await db.portfolioInquiry.deleteMany({where:{email:inquiryEmail}});await db.$disconnect();});
