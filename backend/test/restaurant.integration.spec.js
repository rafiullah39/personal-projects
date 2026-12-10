process.env.DATABASE_URL ??= 'postgresql://personal_projects:local_password@localhost:5432/personal_projects?schema=public';
const request = require('supertest');
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { PrismaClient } = require('@prisma/client');
const { AppModule } = require('../dist/app.module.js');

let app;
const db = new PrismaClient();
const created = [];

beforeAll(async () => {
  app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  await app.init();
});

afterAll(async () => {
  await db.reservation.deleteMany({ where: { id: { in: created } } });
  await db.$disconnect();
  await app.close();
});

describe('restaurant API with PostgreSQL', () => {
  it('returns a database-backed menu', async () => {
    const response = await request(app.getHttpServer()).get('/api/restaurant/menu').expect(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it('validates input, persists a reservation, and enforces slot capacity', async () => {
    const date = new Date(Date.now() + 45 * 24 * 60 * 60 * 1000);
    date.setUTCHours(18, 0, 0, 0);
    const input = { guestName: 'Integration Guest', guestEmail: 'test@example.com', partySize: 12, startsAt: date.toISOString() };
    await request(app.getHttpServer()).post('/api/restaurant/reservations').send({ ...input, partySize: 0 }).expect(400);
    for (let i = 0; i < 2; i++) {
      const response = await request(app.getHttpServer()).post('/api/restaurant/reservations').send(input).expect(201);
      created.push(response.body.id);
      const row = await db.reservation.findUnique({ where: { id: response.body.id } });
      expect(row).toMatchObject({ guestName: input.guestName, partySize: 12, status: 'PENDING' });
    }
    await request(app.getHttpServer()).post('/api/restaurant/reservations').send(input).expect(409);
  });
});
