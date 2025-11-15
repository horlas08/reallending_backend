import prisma from '../client';
import * as paystack from './paystack.service';

function naira(n: number) {
  return Math.round(n * 100) / 100;
}

export async function runRecurringCharges() {
  const loans = await prisma.loan.findMany({
    where: { deletedAt: null, status: { in: ['IN_REPAYMENT', 'OVERDUE'] } },
    include: { schedules: true, user: true }
  });

  const results: Array<{ loanId: number; totalAttempted: number; totalCharged: number; errors: number }> = [];

  for (const loan of loans) {
    let totalAttempted = 0;
    let totalCharged = 0;
    let errors = 0;

    // Charge for due or overdue schedules with remaining balance
    const today = new Date();
    const targets = loan.schedules
      .filter((s) => s.status !== 'PAID' && s.dueDate <= today)
      .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

    for (const s of targets) {
      const due = Number(s.amountDue as any);
      const paid = Number(s.amountPaid as any);
      const penalty = Number(s.penaltyAccrued as any);
      const remaining = Math.max(0, due + penalty - paid);
      if (remaining <= 0) continue;

      totalAttempted += remaining;

      // Require authorizationCode and email in loan.meta
      const meta = (loan.meta as any) || {};
      const authorizationCode: string | undefined = meta.authorizationCode;
      const email: string | undefined = loan.user?.email || meta.email;
      if (!authorizationCode || !email) {
        errors++;
        continue;
      }

      try {
        await paystack.chargeAuthorization(naira(remaining), email, authorizationCode, {
          userId: loan.userId,
          loanId: loan.id,
          scheduleId: s.id
        });
        totalCharged += remaining;
      } catch (_e) {
        errors++;
      }
    }

    results.push({ loanId: loan.id, totalAttempted, totalCharged, errors });
  }

  return { loansProcessed: loans.length, results };
}
