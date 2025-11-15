import { PrismaClient, Role, LoanType, RepaymentFrequency } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@kottster.local';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!';

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  // Upsert admin user
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: Role.ADMIN, password: passwordHash, isEmailVerified: true },
    create: {
      email: adminEmail,
      name: 'Kottster Admin',
      password: passwordHash,
      role: Role.ADMIN,
      isEmailVerified: true
    }
  });

  // Default loan products
  const products = [
    {
      name: 'Quick Loan',
      type: LoanType.QUICK_LOAN,
      description: 'Short-term quick cash',
      interestRateMin: '3.00',
      interestRateMax: '7.50',
      repaymentFrequency: RepaymentFrequency.WEEKLY,
      tenureMinDays: 7,
      tenureMaxDays: 90,
      latePenaltyRate: '1.50',
      gracePeriodDays: 3
    },
    {
      name: 'Student Loan',
      type: LoanType.STUDENT_LOAN,
      description: 'Education support loan',
      interestRateMin: '2.00',
      interestRateMax: '5.00',
      repaymentFrequency: RepaymentFrequency.MONTHLY,
      tenureMinDays: 90,
      tenureMaxDays: 720,
      latePenaltyRate: '1.00',
      gracePeriodDays: 15
    },
    {
      name: 'Salary Advance',
      type: LoanType.SALARY_ADVANCE,
      description: 'Advance against payroll',
      interestRateMin: '2.50',
      interestRateMax: '6.00',
      repaymentFrequency: RepaymentFrequency.MONTHLY,
      tenureMinDays: 30,
      tenureMaxDays: 180,
      latePenaltyRate: '1.00',
      gracePeriodDays: 5
    },
    {
      name: 'Small Business Loan',
      type: LoanType.SMALL_BUSINESS_LOAN,
      description: 'Working capital financing',
      interestRateMin: '3.00',
      interestRateMax: '8.00',
      repaymentFrequency: RepaymentFrequency.MONTHLY,
      tenureMinDays: 90,
      tenureMaxDays: 720,
      latePenaltyRate: '2.00',
      gracePeriodDays: 10
    }
  ];

  for (const p of products) {
    await prisma.loanProduct.upsert({
      where: { name: p.name },
      update: { ...p, isActive: true },
      create: { ...p, isActive: true }
    });
  }

  // Repayment periods
  const periods = [
    { code: '1W', label: '1 Week', tenureDays: 7, frequency: RepaymentFrequency.DAILY },
    { code: '3M', label: '3 Months', tenureDays: 90, frequency: RepaymentFrequency.MONTHLY }
  ];

  for (const rp of periods) {
    await prisma.repaymentPeriod.upsert({
      where: { code: rp.code },
      update: { ...rp, isActive: true },
      create: { ...rp, isActive: true }
    });
  }

  console.log('Seed complete:', { admin: admin.email, products: products.length });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
