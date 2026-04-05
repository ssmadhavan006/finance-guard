import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import bcrypt from 'bcryptjs';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@finance.com' },
    update: {},
    create: {
      email: 'admin@finance.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  const analyst = await prisma.user.upsert({
    where: { email: 'analyst@finance.com' },
    update: {},
    create: {
      email: 'analyst@finance.com',
      password: hashedPassword,
      name: 'Analyst User',
      role: 'ANALYST',
      status: 'ACTIVE',
    },
  });

  await prisma.user.upsert({
    where: { email: 'viewer@finance.com' },
    update: {},
    create: {
      email: 'viewer@finance.com',
      password: hashedPassword,
      name: 'Viewer User',
      role: 'VIEWER',
      status: 'ACTIVE',
    },
  });

  const records = [
    { amount: 5000, type: 'INCOME',  category: 'Salary',       date: new Date('2024-01-05'), notes: 'January salary' },
    { amount: 1200, type: 'EXPENSE', category: 'Rent',          date: new Date('2024-01-10'), notes: 'Office rent' },
    { amount: 300,  type: 'EXPENSE', category: 'Utilities',     date: new Date('2024-01-15'), notes: 'Electricity bill' },
    { amount: 800,  type: 'INCOME',  category: 'Freelance',     date: new Date('2024-02-03'), notes: 'Consulting project' },
    { amount: 150,  type: 'EXPENSE', category: 'Subscriptions', date: new Date('2024-02-08'), notes: 'SaaS tools' },
    { amount: 5000, type: 'INCOME',  category: 'Salary',        date: new Date('2024-02-05'), notes: 'February salary' },
    { amount: 1200, type: 'EXPENSE', category: 'Rent',          date: new Date('2024-02-10'), notes: 'Office rent' },
    { amount: 2000, type: 'INCOME',  category: 'Freelance',     date: new Date('2024-03-12'), notes: 'Website project' },
    { amount: 500,  type: 'EXPENSE', category: 'Marketing',     date: new Date('2024-03-18'), notes: 'Ad spend' },
    { amount: 5000, type: 'INCOME',  category: 'Salary',        date: new Date('2024-03-05'), notes: 'March salary' },
  ];

  for (const record of records) {
    await prisma.financialRecord.create({
      data: { ...record, createdById: admin.id },
    });
  }

  console.log('Seed complete. 3 users and 10 records created.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
