process.env.DATABASE_URL ??= 'postgresql://personal_projects:local_password@localhost:5432/personal_projects?schema=public';
const request = require('supertest');
const { randomUUID, randomBytes, scryptSync } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
process.env.REALESTATE_UPLOAD_DIR ??= fs.mkdtempSync(path.join(os.tmpdir(), 'real-estate-uploads-'));
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { PrismaClient } = require('@prisma/client');
const { AppModule } = require('../dist/app.module.js');

const db = new PrismaClient();
let app, agent, property, staff, staffToken, staffAgent;
beforeAll(async () => {
  app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  await app.init();
  agent = await db.agentProfile.create({ data: { fullName: 'Test Agent', email: `agent-${randomUUID()}@example.com` } });
  property = await db.property.create({ data: { slug: `test-home-${randomUUID()}`, title: 'Harbor Residence', description: 'A real integration test listing.', price: '425000.00', propertyType: 'APARTMENT', listingType: 'SALE', status: 'ACTIVE', location: 'Harbor District', city: 'Testville', countryCode: 'US', bedrooms: 3, bathrooms: 2, agentId: agent.id } });
  const staffEmail = `staff-${randomUUID()}@example.com`;
  const salt = randomBytes(16).toString('hex'); const password = 'integration-password-123';
  staff = await db.staffUser.create({ data: { email: staffEmail, passwordHash: `${salt}:${scryptSync(password, salt, 64).toString('hex')}`, role: 'MANAGER' } });
  staffAgent = await db.agentProfile.create({ data: { fullName: 'Listing Agent', email: staffEmail, staffUserId: staff.id } });
  staffToken = (await request(app.getHttpServer()).post('/api/staff/auth/login').send({ email: staffEmail, password }).expect(201)).body.token;
});
afterAll(async () => {
  await db.propertyFavorite.deleteMany({ where: { propertyId: property.id } });
  await db.propertyInquiry.deleteMany({ where: { propertyId: property.id } });
  await db.viewingAppointment.deleteMany({ where: { propertyId: property.id } });
  await db.property.delete({ where: { id: property.id } });
  await db.agentProfile.delete({ where: { id: agent.id } });
  await db.staffUser.delete({ where: { id: staff.id } });
  await db.agentProfile.delete({ where: { id: staffAgent.id } });
  await db.$disconnect();
  await app.close();
});

describe('real estate listing API', () => {
  it('filters and sorts persisted listings without exposing drafts', async () => {
    const server = app.getHttpServer();
    const match = await request(server).get('/api/real-estate/properties').query({ location: 'harbor', propertyType: 'APARTMENT', bedrooms: 2, maxPrice: '500000', sort: 'price-asc' }).expect(200);
    expect(match.body.items.some((item) => item.id === property.id)).toBe(true);
    const noMatch = await request(server).get('/api/real-estate/properties').query({ location: 'nowhere' }).expect(200);
    expect(noMatch.body.items.some((item) => item.id === property.id)).toBe(false);
    await request(server).get('/api/real-estate/properties').query({ minPrice: '600000', maxPrice: '500000' }).expect(400);
    await db.property.update({ where: { id: property.id }, data: { status: 'DRAFT' } });
    const hidden = await request(server).get('/api/real-estate/properties').query({ location: 'harbor' }).expect(200);
    expect(hidden.body.items.some((item) => item.id === property.id)).toBe(false);
    await request(server).get(`/api/real-estate/properties/${property.slug}`).expect(404);
  });

  it('returns a published property with its real agent', async () => {
    await db.property.update({ where: { id: property.id }, data: { status: 'ACTIVE' } });
    const response = await request(app.getHttpServer()).get(`/api/real-estate/properties/${property.slug}`).expect(200);
    expect(response.body.agent.fullName).toBe('Test Agent');
    expect(response.body.latitude).toBeNull();
  });

  it('validates and persists inquiries and viewing requests', async () => {
    const server = app.getHttpServer();
    const base = `/api/real-estate/properties/${property.slug}`;
    await request(server).post(`${base}/inquiries`).send({ name: 'A', email: 'bad', message: 'short' }).expect(400);
    const inquiry = await request(server).post(`${base}/inquiries`).send({ name: 'Taylor Buyer', email: 'TAYLOR@example.com', message: 'Please send me the property brochure.' }).expect(201);
    expect(inquiry.body.status).toBe('NEW');
    expect((await db.propertyInquiry.findUnique({ where: { id: inquiry.body.id } })).email).toBe('taylor@example.com');

    await request(server).post(`${base}/viewings`).send({ name: 'Taylor Buyer', email: 'taylor@example.com', requestedAt: new Date(Date.now() - 1000).toISOString() }).expect(400);
    const requestedAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
    const viewing = await request(server).post(`${base}/viewings`).send({ name: 'Taylor Buyer', email: 'taylor@example.com', requestedAt }).expect(201);
    expect(viewing.body.status).toBe('REQUESTED');
    expect((await db.viewingAppointment.findUnique({ where: { id: viewing.body.id } })).requestedAt.toISOString()).toBe(requestedAt);
    await db.property.update({ where: { id: property.id }, data: { status: 'DRAFT' } });
    await request(server).post(`${base}/inquiries`).send({ name: 'Taylor Buyer', email: 'taylor@example.com', message: 'Please send me the property brochure.' }).expect(404);
  });

  it('stores private visitor favorites and isolates them by key', async () => {
    await db.property.update({ where: { id: property.id }, data: { status: 'ACTIVE' } });
    const server = app.getHttpServer(); const key = 'a'.repeat(64); const other = 'b'.repeat(64);
    await request(server).post(`/api/real-estate/properties/${property.slug}/favorite`).send({ visitorKey: 'weak' }).expect(400);
    await request(server).post(`/api/real-estate/properties/${property.slug}/favorite`).send({ visitorKey: key }).expect(201);
    await request(server).post(`/api/real-estate/properties/${property.slug}/favorite`).send({ visitorKey: key }).expect(201);
    const mine = await request(server).get('/api/real-estate/favorites').query({ visitorKey: key }).expect(200);
    expect(mine.body.slugs).toEqual([property.slug]);
    const theirs = await request(server).get('/api/real-estate/favorites').query({ visitorKey: other }).expect(200);
    expect(theirs.body.slugs).toEqual([]);
    expect((await db.propertyFavorite.findFirst({ where: { propertyId: property.id } })).visitorKeyHash).not.toBe(key);
    await request(server).delete(`/api/real-estate/properties/${property.slug}/favorite`).send({ visitorKey: key }).expect(200);
    expect((await request(server).get('/api/real-estate/favorites').query({ visitorKey: key })).body.slugs).toEqual([]);
  });

  it('authorizes agent listing operations and scopes lead management to their portfolio', async () => {
    const server = app.getHttpServer(); const auth = { Authorization: `Bearer ${staffToken}` };
    await request(server).get('/api/real-estate/admin/properties').expect(401);
    expect((await request(server).get('/api/real-estate/admin/properties').set(auth).expect(200)).body).toEqual([]);
    const created = await request(server).post('/api/real-estate/admin/properties').set(auth).send({ title: 'Agent Managed Home', description: 'A fully validated integration test listing for agents.', price: '720000', propertyType: 'HOUSE', listingType: 'SALE', status: 'ACTIVE', location: 'Garden Quarter', city: 'Testville', countryCode: 'US', bedrooms: 4, bathrooms: 3 }).expect(201);
    expect(created.body.agentId).toBe(staffAgent.id);
    expect(created.body.slug).toContain('agent-managed-home');
    await request(server).patch(`/api/real-estate/admin/properties/${property.id}`).set(auth).send({ title: 'Cross portfolio edit', description: 'An attempted cross portfolio change must not take place.', price: '500000', propertyType: 'APARTMENT', listingType: 'SALE', status: 'ACTIVE', location: 'Harbor District', city: 'Testville', countryCode: 'US' }).expect(400);
    const inquiry = await db.propertyInquiry.create({ data: { propertyId: created.body.id, name: 'Lead Person', email: 'lead@example.com', message: 'Please provide additional details on the property.' } });
    await request(server).patch(`/api/real-estate/admin/inquiries/${inquiry.id}`).set(auth).send({ status: 'CONTACTED' }).expect(200);
    expect((await db.propertyInquiry.findUnique({ where: { id: inquiry.id } })).status).toBe('CONTACTED');
    const appointment = await db.viewingAppointment.create({ data: { propertyId: created.body.id, name: 'Viewer', email: 'viewer@example.com', requestedAt: new Date(Date.now() + 48 * 60 * 60 * 1000) } });
    await request(server).patch(`/api/real-estate/admin/viewings/${appointment.id}`).set(auth).send({ status: 'CONFIRMED' }).expect(200);
    expect((await db.viewingAppointment.findUnique({ where: { id: appointment.id } })).status).toBe('CONFIRMED');
    await db.propertyInquiry.delete({ where: { id: inquiry.id } }); await db.viewingAppointment.delete({ where: { id: appointment.id } });
    await db.property.delete({ where: { id: created.body.id } });
  });

  it('accepts verified property images and serves them only for published listings', async () => {
    const server = app.getHttpServer(); const auth = { Authorization: `Bearer ${staffToken}` };
    const agentListing = await request(server).post('/api/real-estate/admin/properties').set(auth).send({ title: `Photo Test Listing ${randomUUID().slice(0, 6)}`, description: 'A temporary image upload integration test listing.', price: '240000', propertyType: 'APARTMENT', listingType: 'SALE', status: 'DRAFT', location: 'Test Lane', city: 'Testville', countryCode: 'US' }).expect(201);
    const created = agentListing.body;
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jg2sAAAAASUVORK5CYII=', 'base64');
    await request(server).post(`/api/real-estate/admin/properties/${created.id}/images`).set(auth).attach('image', Buffer.from('not image'), { filename: 'fake.png', contentType: 'image/png' }).field('alt', 'A fake image').expect(400);
    const imageResponse = await request(server).post(`/api/real-estate/admin/properties/${created.id}/images`).set(auth).attach('image', png, { filename: 'cover.png', contentType: 'image/png' }).field('alt', 'A sample property facade');
    if (imageResponse.status !== 201) throw new Error(`Image upload failed ${imageResponse.status}: ${JSON.stringify(imageResponse.body)}`);
    const image = imageResponse;
    await request(server).get(`/api/real-estate/properties/${created.id}/images/${image.body.id}/file`).expect(404);
    await db.property.update({ where: { id: created.id }, data: { status: 'ACTIVE' } });
    const detail = await request(server).get(`/api/real-estate/properties/${created.slug}`).expect(200);
    expect(detail.body.images[0].url).toContain(image.body.id);
    const file = await request(server).get(detail.body.images[0].url).expect(200);
    expect(file.headers['content-type']).toContain('image/png');
    expect(Buffer.from(file.body).subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))).toBe(true);
    const other = await request(server).post(`/api/real-estate/admin/properties/${created.id}/images`).set(auth).attach('image', png, { filename: 'second.png', contentType: 'image/png' }).field('alt', 'Second sample property view').expect(201);
    await request(server).post(`/api/real-estate/admin/properties/${created.id}/images/${other.body.id}/cover`).set(auth).expect(201);
    const reordered = await db.propertyImage.findMany({ where: { propertyId: created.id }, orderBy: { sortOrder: 'asc' } });
    expect(reordered[0].id).toBe(other.body.id);
    await request(server).patch(`/api/real-estate/admin/properties/${created.id}/images/${other.body.id}`).set(auth).send({ alt: 'Updated facade view' }).expect(200);
    expect((await db.propertyImage.findUnique({ where: { id: other.body.id } })).alt).toBe('Updated facade view');
    await request(server).delete(`/api/real-estate/admin/properties/${created.id}/images/${other.body.id}`).set(auth).expect(200);
    await db.propertyImage.deleteMany({ where: { propertyId: created.id } }); await db.property.delete({ where: { id: created.id } });
  });
});
