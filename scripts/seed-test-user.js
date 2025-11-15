/* Seed a test user for login */
const { PrismaClient, Role } = require('@prisma/client');
const bcrypt = require('bcryptjs');

async function main() {
  const prisma = new PrismaClient();
  const email = process.env.SEED_EMAIL || 'testuser@example.com';
  const password = process.env.SEED_PASSWORD || '12345678';
  const hash = await bcrypt.hash(password, 10);

  const data = {
    email,
    password: hash,
    firstName: 'Test',
    lastName: 'User',
    username: 'testuser',
    phone: '+2348000000000',
    name: 'Test User',
    role: Role.USER,
  };

  const existing = await prisma.user.findUnique({ where: { email } });
  let user;
  if (existing) {
    user = await prisma.user.update({ where: { id: existing.id }, data: { ...data } });
  } else {
    user = await prisma.user.create({ data });
  }

  console.log('Seeded user:', { email, password });
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
