process.env.DATABASE_URL ??= 'postgresql://personal_projects:local_password@localhost:5432/personal_projects?schema=public';
const request = require('supertest');
const { randomUUID } = require('node:crypto');
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { PrismaClient } = require('@prisma/client');
const { AppModule } = require('../dist/app.module.js');

const db = new PrismaClient();
let app, agent, property;
beforeAll(async () => {
  app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  await app.init();
  agent = await db.agentProfile.create({ data: { fullName: 'Test Agent', email: `agent-${randomUUID()}@example.com` } });
  property = await db.property.create({ data: { slug: `test-home-${randomUUID()}`, title: 'Harbor Residence', description: 'A real integration test listing.', price: '425000.00', propertyType: 'APARTMENT', listingType: 'SALE', status: 'ACTIVE', location: 'Harbor District', city: 'Testville', countryCode: 'US', bedrooms: 3, bathrooms: 2, agentId: agent.id } });
});
afterAll(async () => {
  await db.propertyFavorite.deleteMany({ where: { propertyId: property.id } });
  await db.propertyInquiry.deleteMany({ where: { propertyId: property.id } });
  await db.viewingAppointment.deleteMany({ where: { propertyId: property.id } });
  await db.property.delete({ where: { id: property.id } });
  await db.agentProfile.delete({ where: { id: agent.id } });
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
});
