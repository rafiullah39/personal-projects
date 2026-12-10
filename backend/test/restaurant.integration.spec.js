process.env.DATABASE_URL ??= 'postgresql://personal_projects:local_password@localhost:5432/personal_projects?schema=public';
const request = require('supertest');
const { randomUUID } = require('node:crypto');
const { unlink } = require('node:fs/promises');
const { resolve } = require('node:path');
const { hashPassword } = require('../dist/auth/password.js');
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { PrismaClient } = require('@prisma/client');
const { AppModule } = require('../dist/app.module.js');

let app;
const db = new PrismaClient();
const created = [];
let savedHours;
let testWeekday;
let testCategoryId;
let testDishId;
let testInquiryId;
let adminUserId;
let managerUserId;
let staffToken;
let extraStaffId;
let testImage;
let priorProfile;
let profileModified = false;

beforeAll(async () => {
  app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  await app.init();
  const suffix = randomUUID();
  const admin = await db.staffUser.create({ data: { email: `admin-${suffix}@example.com`, passwordHash: hashPassword('test-admin-password-123'), role: 'ADMIN' } });
  adminUserId = admin.id;
  const manager = await db.staffUser.create({ data: { email: `manager-${suffix}@example.com`, passwordHash: hashPassword('test-manager-password-123'), role: 'MANAGER' } });
  managerUserId = manager.id;
  const login = await request(app.getHttpServer()).post('/api/staff/auth/login').send({ email: admin.email, password: 'test-admin-password-123' }).expect(201);
  staffToken = login.body.token;
  expect(staffToken).toHaveLength(64);
  const managerLogin = await request(app.getHttpServer()).post('/api/staff/auth/login').send({ email: manager.email, password: 'test-manager-password-123' }).expect(201);
  const managerDenied = await request(app.getHttpServer()).post('/api/restaurant/admin/categories').set('Authorization', `Bearer ${managerLogin.body.token}`).send({ name: 'Denied' }).expect(403);
  expect(managerDenied.body.statusCode).toBe(403);
});

afterAll(async () => {
  if (profileModified) {
    if (priorProfile) await db.restaurantProfile.update({ where: { id: 'saffron' }, data: { name: priorProfile.name, addressLine1: priorProfile.addressLine1, city: priorProfile.city, region: priorProfile.region, postalCode: priorProfile.postalCode, countryCode: priorProfile.countryCode, phone: priorProfile.phone, email: priorProfile.email, published: priorProfile.published } });
    else await db.restaurantProfile.delete({ where: { id: 'saffron' } });
  }
  if (testImage) { await db.galleryImage.delete({ where: { id: testImage.id } }); await unlink(resolve(__dirname, '../../uploads/restaurant', testImage.fileName)); }
  if (testDishId) await db.dish.delete({ where: { id: testDishId } });
  if (testCategoryId) await db.menuCategory.delete({ where: { id: testCategoryId } });
  if (testInquiryId) await db.contactInquiry.delete({ where: { id: testInquiryId } });
  await db.reservation.deleteMany({ where: { id: { in: created } } });
  if (testWeekday !== undefined) {
    if (savedHours) await db.openingHours.update({ where: { dayOfWeek: testWeekday }, data: { opensAt: savedHours.opensAt, closesAt: savedHours.closesAt, closed: savedHours.closed } });
    else await db.openingHours.delete({ where: { dayOfWeek: testWeekday } });
  }
  if (extraStaffId) await db.staffUser.delete({ where: { id: extraStaffId } });
  if (adminUserId) await db.staffUser.delete({ where: { id: adminUserId } });
  if (managerUserId) await db.staffUser.delete({ where: { id: managerUserId } });
  await db.$disconnect();
  await app.close();
});

describe('restaurant API with PostgreSQL', () => {
  it('returns a database-backed menu', async () => {
    const response = await request(app.getHttpServer()).get('/api/restaurant/menu').expect(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it('protects staff data and persists menu and inquiry records', async () => {
    const server = app.getHttpServer();
    const staff = { Authorization: `Bearer ${staffToken}` };
    await request(server).get('/api/restaurant/admin/reservations').expect(401);
    await request(server).get('/api/restaurant/admin/reservations').set('Authorization', 'Bearer wrong').expect(401);
    await request(server).get('/api/staff/users').expect(401);
    const users = await request(server).get('/api/staff/users').set(staff).expect(200);
    expect(users.body.some((user) => user.id === adminUserId)).toBe(true);
    const extra = await request(server).post('/api/staff/users').set(staff).send({ email: `extra-${randomUUID()}@example.com`, password: 'new-manager-password-123', role: 'MANAGER' }).expect(201);
    extraStaffId = extra.body.id;
    expect(extra.body.passwordHash).toBeUndefined();
    await request(server).patch(`/api/staff/users/${extraStaffId}`).set(staff).send({ active: false }).expect(200);
    const activeAdmins = await db.staffUser.count({ where: { role: 'ADMIN', active: true } });
    if (activeAdmins === 1) {
      await request(server).patch(`/api/staff/users/${adminUserId}`).set(staff).send({ active: false }).expect(400);
    } else {
      // This test shares a database with the other product suites. Preserve the fixture
      // administrator when another active admin already exists.
      expect(activeAdmins).toBeGreaterThan(1);
    }
    priorProfile = await db.restaurantProfile.findUnique({ where: { id: 'saffron' } });
    const profile = { name: 'Saffron Test', addressLine1: '123 Test Street', city: 'Test City', countryCode: 'US', phone: '+12025550123', email: 'contact@example.com', published: false };
    await request(server).put('/api/restaurant/admin/profile').set(staff).send(profile).expect(200);
    profileModified = true;
    const draft = await request(server).get('/api/restaurant/profile').expect(200);
    expect(draft.body.profile).toBeNull();
    await request(server).put('/api/restaurant/admin/profile').set(staff).send({ ...profile, published: true }).expect(200);
    const publicProfile = await request(server).get('/api/restaurant/profile').expect(200);
    expect(publicProfile.body.profile.city).toBe('Test City');
    const category = await request(server).post('/api/restaurant/admin/categories').set(staff).send({ name: `Test ${randomUUID()}` }).expect(201);
    testCategoryId = category.body.id;
    const categories = await request(server).get('/api/restaurant/admin/categories').set(staff).expect(200);
    expect(categories.body.some((item) => item.id === testCategoryId)).toBe(true);
    const dish = await request(server).post('/api/restaurant/admin/dishes').set(staff).send({ name: 'Test dish', slug: `test-${randomUUID()}`, description: 'A test dish for integration', priceCents: 1200, categoryId: testCategoryId }).expect(201);
    testDishId = dish.body.id;
    const menu = await request(server).get('/api/restaurant/menu?q=Test dish').expect(200);
    expect(menu.body.some((item) => item.id === testDishId)).toBe(true);
    const detail = await request(server).get(`/api/restaurant/menu/${dish.body.slug}`).expect(200);
    expect(detail.body.id).toBe(testDishId);
    await request(server).patch(`/api/restaurant/admin/dishes/${testDishId}`).set(staff).send({ available: false }).expect(200);
    const hidden = await request(server).get('/api/restaurant/menu?q=Test dish').expect(200);
    expect(hidden.body.some((item) => item.id === testDishId)).toBe(false);
    await request(server).delete(`/api/restaurant/admin/dishes/${testDishId}`).set(staff).expect(200);
    const archived = await db.dish.findUnique({ where: { id: testDishId } });
    expect(archived.archivedAt).not.toBeNull();
    const visibleDishes = await request(server).get('/api/restaurant/admin/dishes').set(staff).expect(200);
    expect(visibleDishes.body.some((item) => item.id === testDishId)).toBe(false);
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jKX8AAAAASUVORK5CYII=', 'base64');
    const image = await request(server).post('/api/restaurant/admin/gallery').set(staff).field('alt', 'Integration image').attach('image', png, 'test.png').expect(201);
    testImage = image.body;
    const gallery = await request(server).get('/api/restaurant/gallery').expect(200);
    expect(gallery.body.some((item) => item.id === testImage.id)).toBe(true);
    await request(server).get(`/api/restaurant/gallery/${testImage.id}/file`).expect(200).expect('Content-Type', /image\/png/);
    await request(server).patch(`/api/restaurant/admin/gallery/${testImage.id}`).set(staff).send({ visible: false }).expect(200);
    await request(server).get(`/api/restaurant/gallery/${testImage.id}/file`).expect(404);
    const inquiry = await request(server).post('/api/restaurant/inquiries').send({ name: 'Guest', email: 'guest@example.com', message: 'Could you tell me about private dining?' }).expect(201);
    testInquiryId = inquiry.body.id;
    const stored = await db.contactInquiry.findUnique({ where: { id: testInquiryId } });
    expect(stored.message).toContain('private dining');
    await request(server).get('/api/restaurant/admin/inquiries').set(staff).expect(200);
    const dishes = await request(server).get('/api/restaurant/admin/dishes').set(staff).expect(200);
    expect(dishes.body.some((item) => item.id === testDishId)).toBe(false);
    await request(server).post('/api/staff/auth/logout').set(staff).expect(201);
    await request(server).get('/api/restaurant/admin/inquiries').set(staff).expect(401);
  });

  it('validates input, persists a reservation, and enforces slot capacity', async () => {
    const date = new Date(Date.now() + 45 * 24 * 60 * 60 * 1000);
    date.setUTCHours(18, 0, 0, 0);
    testWeekday = date.getUTCDay();
    savedHours = await db.openingHours.findUnique({ where: { dayOfWeek: testWeekday } });
    await db.openingHours.upsert({ where: { dayOfWeek: testWeekday }, update: { opensAt: '17:00', closesAt: '22:00', closed: false }, create: { dayOfWeek: testWeekday, opensAt: '17:00', closesAt: '22:00' } });
    const hoursResponse = await request(app.getHttpServer()).get('/api/restaurant/hours').expect(200);
    expect(hoursResponse.body.some((row) => row.dayOfWeek === testWeekday)).toBe(true);
    const input = { guestName: 'Integration Guest', guestEmail: 'test@example.com', partySize: 12, startsAt: date.toISOString() };
    await request(app.getHttpServer()).post('/api/restaurant/reservations').send({ ...input, partySize: 0 }).expect(400);
    await request(app.getHttpServer()).post('/api/restaurant/reservations').send({ ...input, startsAt: new Date(date.getTime() - 2 * 60 * 60 * 1000).toISOString() }).expect(400);
    let managementToken;
    for (let i = 0; i < 2; i++) {
      const response = await request(app.getHttpServer()).post('/api/restaurant/reservations').send(input).expect(201);
      created.push(response.body.id);
      if (i === 0) managementToken = response.body.managementToken;
      expect(response.body.managementToken).toHaveLength(64);
      expect(response.body.managementTokenHash).toBeUndefined();
      const row = await db.reservation.findUnique({ where: { id: response.body.id } });
      expect(row).toMatchObject({ guestName: input.guestName, partySize: 12, status: 'PENDING' });
    }
    await request(app.getHttpServer()).post('/api/restaurant/reservations').send(input).expect(409);
    await request(app.getHttpServer()).post('/api/restaurant/reservations/manage').send({ token: '0'.repeat(64) }).expect(404);
    const managed = await request(app.getHttpServer()).post('/api/restaurant/reservations/manage').send({ token: managementToken }).expect(201);
    expect(managed.body.id).toBe(created[0]);
    await request(app.getHttpServer()).post('/api/restaurant/reservations/cancel').send({ token: managementToken }).expect(201);
    const cancelled = await db.reservation.findUnique({ where: { id: created[0] } });
    expect(cancelled.status).toBe('CANCELLED');

    const concurrentInput = { ...input, startsAt: new Date(date.getTime() + 60 * 60 * 1000).toISOString() };
    const attempts = await Promise.all(Array.from({ length: 3 }, () => request(app.getHttpServer()).post('/api/restaurant/reservations').send(concurrentInput)));
    for (const attempt of attempts) { if (attempt.status === 201) created.push(attempt.body.id); }
    expect(attempts.some((attempt) => attempt.status === 201)).toBe(true);
    expect(attempts.some((attempt) => attempt.status === 409)).toBe(true);
    const total = await db.reservation.aggregate({ where: { startsAt: new Date(concurrentInput.startsAt), status: { in: ['PENDING', 'CONFIRMED'] } }, _sum: { partySize: true } });
    expect(total._sum.partySize).toBeLessThanOrEqual(30);
    const adminUser = await db.staffUser.findUnique({ where: { id: adminUserId } });
    const freshLogin = await request(app.getHttpServer()).post('/api/staff/auth/login').send({ email: adminUser.email, password: 'test-admin-password-123' }).expect(201);
    const currentToken = freshLogin.body.token;
    const staffCreated = await request(app.getHttpServer()).post('/api/restaurant/admin/reservations').set('Authorization', `Bearer ${currentToken}`).send({ ...input, startsAt: new Date(date.getTime() + 2 * 60 * 60 * 1000).toISOString() }).expect(201);
    created.push(staffCreated.body.id);
    await request(app.getHttpServer()).patch(`/api/restaurant/admin/reservations/${staffCreated.body.id}`).set('Authorization', `Bearer ${currentToken}`).send({ status: 'CONFIRMED' }).expect(200);
    const confirmed = await db.reservation.findUnique({ where: { id: staffCreated.body.id } });
    expect(confirmed.status).toBe('CONFIRMED');
  });
});
