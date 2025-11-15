import prisma from '../client';

export type RiskOutput = {
  score: number; // 0-1000
  category: 'A' | 'B' | 'C' | 'D' | 'E';
  maxAmount: number;
  interestRange: { min: number; max: number };
};

function categoryFromScore(score: number): RiskOutput['category'] {
  if (score >= 780) return 'A';
  if (score >= 680) return 'B';
  if (score >= 560) return 'C';
  if (score >= 440) return 'D';
  return 'E';
}

function rangeForCategory(cat: RiskOutput['category']): { capMultiplier: number; interest: { min: number; max: number } } {
  switch (cat) {
    case 'A':
      return { capMultiplier: 3.0, interest: { min: 1.8, max: 2.8 } };
    case 'B':
      return { capMultiplier: 2.2, interest: { min: 2.3, max: 3.3 } };
    case 'C':
      return { capMultiplier: 1.6, interest: { min: 2.8, max: 4.2 } };
    case 'D':
      return { capMultiplier: 1.0, interest: { min: 3.8, max: 5.2 } };
    case 'E':
    default:
      return { capMultiplier: 0.6, interest: { min: 4.8, max: 6.8 } };
  }
}

export async function computeUserRisk(userId: number): Promise<RiskOutput> {
  const [kyc, credit, payroll, activeLoans] = await Promise.all([
    prisma.kyc.findUnique({ where: { userId } }),
    prisma.creditReport.findFirst({ where: { userId, deletedAt: null }, orderBy: { cachedAt: 'desc' } }),
    prisma.payrollInfo.findUnique({ where: { userId }, include: { employer: true } }),
    prisma.loan.count({ where: { userId, deletedAt: null, status: { in: ['DISBURSED', 'IN_REPAYMENT', 'OVERDUE', 'DEFAULTED'] } } })
  ]);

  // Base score from credit report if present, else neutral baseline
  let score = typeof credit?.score === 'number' ? Math.min(900, Math.max(300, credit.score)) : 620;

  // KYC verified boosts confidence
  score += kyc?.status === 'VERIFIED' ? 40 : -40;

  // Salary stability: last payroll within 45 days boosts; stale penalizes
  const lastRun = payroll?.lastRunAt ? new Date(payroll.lastRunAt) : null;
  if (lastRun) {
    const days = Math.floor((Date.now() - lastRun.getTime()) / (24 * 3600 * 1000));
    if (days <= 45) score += 30;
    else if (days <= 75) score += 10;
    else score -= 40;
  } else {
    score -= 30;
  }

  // Employer signal: ACTIVE bonus, SUSPENDED penalty
  const employerStatus = payroll?.employer?.status as string | undefined;
  if (employerStatus === 'ACTIVE') score += 20;
  if (employerStatus === 'SUSPENDED') score -= 50;

  // Exposure: penalize multiple active loans
  if (activeLoans > 0) score -= Math.min(150, 35 * activeLoans);

  const cat = categoryFromScore(Math.max(300, Math.min(score, 900)));
  const { capMultiplier, interest } = rangeForCategory(cat);

  const salary = payroll?.salary ? Number(payroll.salary as any) : 100000; // default cap base
  const maxAmount = Math.max(20000, Math.round(salary * capMultiplier));

  return { score, category: cat, maxAmount, interestRange: interest };
}
