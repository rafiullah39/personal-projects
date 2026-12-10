const { PrismaClient } = require('@prisma/client');
const { scryptSync, randomBytes } = require('node:crypto');
const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
const password = process.env.ADMIN_PASSWORD;
if (!email || !password || password.length < 14 || !process.env.DATABASE_URL) {
  console.error('Set DATABASE_URL, ADMIN_EMAIL, and a unique ADMIN_PASSWORD of at least 14 characters.');
  process.exit(1);
}
const salt = randomBytes(16).toString('hex');
const passwordHash = `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
const db = new PrismaClient();
db.staffUser.upsert({ where: { email }, create: { email, passwordHash, role: 'ADMIN' }, update: { passwordHash, role: 'ADMIN', active: true } })
  .then(() => console.log('Admin account created or updated.'))
  .finally(() => db.$disconnect());
