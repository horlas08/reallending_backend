import prisma from '../client';

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export async function recalculateOverdueAndPenalties() {
  const today = startOfDay(new Date());
  const loans = await prisma.loan.findMany({
    where: { deletedAt: null, status: { in: ['DISBURSED', 'IN_REPAYMENT', 'OVERDUE'] } },
    include: { product: true, schedules: true }
  });

  let loansOverdue = 0;
  let schedulesOverdue = 0;

  for (const loan of loans) {
    const penaltyRate = loan.product.latePenaltyRate ? Number(loan.product.latePenaltyRate as any) : 0; // percent per day
    const grace = loan.product.gracePeriodDays || 0;

    let anyOverdue = false;

    for (const s of loan.schedules) {
      if (s.status === 'PAID') continue;
      const dueDay = startOfDay(s.dueDate);
      const daysLate = Math.floor((today.getTime() - dueDay.getTime()) / (24 * 3600 * 1000));
      if (daysLate > grace) {
        anyOverdue = true;
        schedulesOverdue++;
        const lateDays = daysLate - grace;
        const baseDue = Number(s.amountDue as any);
        const penaltyPerDay = (penaltyRate / 100) * baseDue;
        const newPenalty = Number((penaltyPerDay * lateDays).toFixed(2));
        const newStatus = s.status === 'PARTIAL' ? 'PARTIAL' : 'OVERDUE';
        await prisma.repaymentSchedule.update({
          where: { id: s.id },
          data: { penaltyAccrued: (newPenalty as any), status: newStatus }
        });
      }
    }

    if (anyOverdue) {
      loansOverdue++;
      if (loan.status !== 'OVERDUE') {
        await prisma.loan.update({ where: { id: loan.id }, data: { status: 'OVERDUE' } });
      }
    } else {
      // If no overdue and some paid, keep in repayment else keep disbursed
      const allPaid = loan.schedules.length > 0 && loan.schedules.every((s) => Number(s.amountPaid as any) >= Number(s.amountDue as any));
      if (allPaid) {
        await prisma.loan.update({ where: { id: loan.id }, data: { status: 'COMPLETED', completedAt: new Date() } });
      } else if (loan.status !== 'IN_REPAYMENT' && (loan.status === 'OVERDUE' || loan.status === 'DISBURSED')) {
        await prisma.loan.update({ where: { id: loan.id }, data: { status: 'IN_REPAYMENT' } });
      }
    }
  }

  return { loansChecked: loans.length, loansOverdue, schedulesOverdue };
}
