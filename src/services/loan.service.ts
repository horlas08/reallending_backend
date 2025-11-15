import prisma from '../client';
import { Prisma } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../utils/ApiError';
import { RepaymentFrequency } from '@prisma/client';
import * as risk from './risk.service';
import * as paystack from './paystack.service';

export type ApplyLoanInput = {
  productId: number;
  principal: string; // decimal as string
  interestRate?: string; // optional, can be set dynamically
  // New fields for richer application
  purpose: string;
  loanType: 'QUICK_LOAN' | 'STUDENT_LOAN' | 'SALARY_ADVANCE' | 'SMALL_BUSINESS_LOAN';
  repaymentMethod: 'PAYROLL_DEDUCTION' | 'MANUAL';
  repaymentPeriodId: number;
  // optional overrides/back-compat (if provided, must match selected period)
  tenureDays?: number;
  repaymentFrequency?: RepaymentFrequency;
  // conditional extras
  schoolVerificationId?: string | number;
  payrollEmployerId?: string | number;
  cacNumber?: string;
};

export async function listMyLoans(userId: number) {
  return prisma.loan.findMany({ where: { userId, deletedAt: null }, orderBy: { createdAt: 'desc' } });
}

export async function apply(userId: number, input: ApplyLoanInput) {
  const kyc = await prisma.kyc.findUnique({ where: { userId } });
  if (!kyc || kyc.status !== 'VERIFIED') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'KYC not verified');
  }

  const product = await prisma.loanProduct.findFirst({ where: { id: input.productId, deletedAt: null, isActive: true } });
  if (!product) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid loan product');
  }

  // Validate loan type alignment with product
  if (product.type !== input.loanType) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Selected loan type does not match product');
  }

  // Load repayment period
  const period = await prisma.repaymentPeriod.findFirst({ where: { id: input.repaymentPeriodId, isActive: true, deletedAt: null } });
  if (!period) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid repayment period');
  }

  // Validate period vs product constraints
  if (period.tenureDays < product.tenureMinDays || period.tenureDays > product.tenureMaxDays) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Repayment period not allowed for selected product');
  }
  if (period.frequency !== product.repaymentFrequency) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Repayment period frequency not allowed for selected product');
  }

  // Conditional validations by loan type
  if (input.loanType === 'STUDENT_LOAN' && !input.schoolVerificationId) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'School verification is required for student loans');
  }
  if (input.loanType === 'SALARY_ADVANCE') {
    if (input.repaymentMethod !== 'PAYROLL_DEDUCTION') {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Salary advance requires payroll deduction repayment method');
    }
    if (!input.payrollEmployerId) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Payroll employer is required for salary advance loans');
    }
  }
  if (input.loanType === 'SMALL_BUSINESS_LOAN' && !input.cacNumber) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'CAC documentation (number) is required for small business loans');
  }

  // Compute risk and cap values
  const riskOut = await risk.computeUserRisk(userId);
  const principalNum = Number(input.principal);
  const cappedPrincipal = Math.min(principalNum, riskOut.maxAmount);
  const finalPrincipal = cappedPrincipal.toFixed(2);
  const interestRate = input.interestRate || String(riskOut.interestRange.min.toFixed(2));

  // Determine tenure/frequency from selected period (enforce consistency)
  const tenureDays = period.tenureDays;
  const repaymentFrequency: RepaymentFrequency = period.frequency as RepaymentFrequency;
  if (input.tenureDays && input.tenureDays !== tenureDays) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'tenureDays does not match selected repayment period');
  }
  if (input.repaymentFrequency && input.repaymentFrequency !== repaymentFrequency) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'repaymentFrequency does not match selected repayment period');
  }

  const loan = await prisma.loan.create({
    data: {
      userId,
      productId: product.id,
      principal: (finalPrincipal as any),
      interestRate: interestRate as any,
      tenureDays,
      repaymentFrequency,
      status: 'SUBMITTED',
      riskCategory: riskOut.category,
      eligibilityScore: riskOut.score,
      meta: {
        purpose: input.purpose,
        loanType: input.loanType,
        repaymentMethod: input.repaymentMethod,
        repaymentPeriodId: input.repaymentPeriodId,
        schoolVerificationId: input.schoolVerificationId ?? null,
        payrollEmployerId: input.payrollEmployerId ?? null,
        cacNumber: input.cacNumber ?? null
      } as any
    }
  });

  return loan;
}

export async function review(loanId: number, notes?: string) {
  const loan = await prisma.loan.findUnique({ where: { id: loanId } });
  if (!loan) throw new ApiError(httpStatus.NOT_FOUND, 'Loan not found');
  if (loan.status !== 'SUBMITTED') throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid status');
  return prisma.loan.update({ where: { id: loanId }, data: { status: 'UNDER_REVIEW', meta: { ...(loan.meta as any), reviewNotes: notes ?? null } } });
}

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export async function approve(loanId: number) {
  const loan = await prisma.loan.findUnique({ where: { id: loanId } });
  if (!loan) throw new ApiError(httpStatus.NOT_FOUND, 'Loan not found');
  if (loan.status !== 'UNDER_REVIEW') throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid status');

  // Generate minimal repayment schedule equally split by frequency
  const intervals: number[] = [];
  if (loan.repaymentFrequency === 'DAILY') {
    for (let i = 1; i <= loan.tenureDays; i++) intervals.push(i);
  } else if (loan.repaymentFrequency === 'WEEKLY') {
    const weeks = Math.ceil(loan.tenureDays / 7);
    for (let i = 1; i <= weeks; i++) intervals.push(i * 7);
  } else {
    const months = Math.max(1, Math.ceil(loan.tenureDays / 30));
    for (let i = 1; i <= months; i++) intervals.push(i * 30);
  }

  const principal = Number(loan.principal as any);
  const interestRate = Number(loan.interestRate as any) / 100;
  const interest = principal * interestRate;
  const total = principal + interest;
  const perInst = Number((total / intervals.length).toFixed(2));

  const now = new Date();
  await prisma.$transaction(async (tx) => {
    await tx.loan.update({ where: { id: loanId }, data: { status: 'APPROVED', approvedAt: now, dueDate: addDays(now, loan.tenureDays) } });
    for (const day of intervals) {
      await tx.repaymentSchedule.create({
        data: { loanId, dueDate: addDays(now, day), amountDue: (perInst as any) }
      });
    }

    // Credit user's wallet with principal amount on approval
    await tx.user.update({
      where: { id: loan.userId },
      data: { walletBalance: { increment: (principal as any) } as any }
    });
    await tx.transaction.create({
      data: {
        userId: loan.userId,
        loanId: loan.id,
        type: 'DISBURSEMENT',
        amount: (principal as any),
        provider: 'Wallet',
        status: 'SUCCESS',
        raw: { source: 'loan_approval_wallet_credit' } as any
      }
    });
  });

  return prisma.loan.findUnique({ where: { id: loanId }, include: { schedules: true } });
}

export async function disburse(loanId: number) {
  const loan = await prisma.loan.findUnique({ where: { id: loanId } });
  if (!loan) throw new ApiError(httpStatus.NOT_FOUND, 'Loan not found');
  if (loan.status !== 'APPROVED') throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid status');
  const now = new Date();
  const updated = await prisma.loan.update({ where: { id: loanId }, data: { status: 'DISBURSED', disbursedAt: now } });

  // Create disbursement transaction
  const amount = Number(updated.principal as any);
  let status: 'PENDING' | 'SUCCESS' | 'FAILED' = 'PENDING';
  let providerRef: string | null = null;
  try {
    // Optional: call Paystack transfer if recipientCode provided in loan.meta
    const recipientCode = (updated.meta as any)?.recipientCode as string | undefined;
    if (recipientCode) {
      const res = await paystack.createTransfer(amount, recipientCode, `Loan ${updated.id} disbursement`);
      providerRef = res?.data?.reference || res?.data?.transfer_code || null;
      status = 'SUCCESS';
    }
  } catch (e) {
    status = 'FAILED';
  }

  await prisma.transaction.create({
    data: {
      userId: updated.userId,
      loanId: updated.id,
      type: 'DISBURSEMENT',
      amount: (amount as any),
      provider: 'Paystack',
      providerRef,
      status,
      raw: providerRef ? undefined : Prisma.JsonNull
    }
  });

  return updated;
}

export async function repay(loanId: number, amountStr: string) {
  const loan = await prisma.loan.findUnique({ where: { id: loanId }, include: { schedules: true } });
  if (!loan) throw new ApiError(httpStatus.NOT_FOUND, 'Loan not found');
  const amount = Number(amountStr);
  if (isNaN(amount) || amount <= 0) throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid amount');

  // Apply payment to earliest unpaid schedule
  const sorted = [...loan.schedules].sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  let remaining = amount;
  for (const s of sorted) {
    const due = Number(s.amountDue as any);
    const paid = Number(s.amountPaid as any);
    const toPay = Math.min(remaining, Math.max(0, due - paid));
    if (toPay > 0) {
      await prisma.repaymentSchedule.update({ where: { id: s.id }, data: { amountPaid: ((paid + toPay) as any), status: paid + toPay >= due ? 'PAID' : 'PARTIAL' } });
      remaining -= toPay;
    }
    if (remaining <= 0) break;
  }

  // Update loan status if fully paid
  const updated = await prisma.loan.findUnique({ where: { id: loanId }, include: { schedules: true } });
  const allPaid = updated?.schedules.every((s) => Number(s.amountPaid as any) >= Number(s.amountDue as any));
  if (allPaid) {
    await prisma.loan.update({ where: { id: loanId }, data: { status: 'COMPLETED', completedAt: new Date() } });
  } else if (updated?.status === 'DISBURSED') {
    await prisma.loan.update({ where: { id: loanId }, data: { status: 'IN_REPAYMENT' } });
  }

  return prisma.loan.findUnique({ where: { id: loanId }, include: { schedules: true } });
}
