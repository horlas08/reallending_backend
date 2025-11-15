import crypto from 'crypto';
import axios from 'axios';
import prisma from '../client';
import config from '../config/config';

const paystack = axios.create({
  baseURL: (config.paystack.baseUrl || 'https://api.paystack.co').replace(/\/$/, ''),
  headers: {
    Authorization: `Bearer ${config.paystack.secretKey || ''}`,
    'Content-Type': 'application/json'
  }
});

export function verifyWebhookSignature(body: string, signature?: string) {
  if (!config.paystack.secretKey) return false;
  if (!signature) return false;
  const hmac = crypto.createHmac('sha512', config.paystack.secretKey);
  const digest = hmac.update(body).digest('hex');
  return digest === signature;
}

export async function recordEvent(payload: any) {
  // Minimal handling: store transaction record for known events
  const event = payload?.event as string | undefined;
  const data = payload?.data || {};
  const userId = data?.metadata?.userId ? Number(data.metadata.userId) : undefined;
  const loanId = data?.metadata?.loanId ? Number(data.metadata.loanId) : undefined;
  const scheduleId = data?.metadata?.scheduleId ? Number(data.metadata.scheduleId) : undefined;
  const amount = data?.amount ? (Number(data.amount) / 100).toFixed(2) : undefined;
  const providerRef = data?.reference || data?.id?.toString() || undefined;

  if (!userId || !amount) return;

  // Idempotency guard: if we already stored this providerRef, skip
  if (providerRef) {
    const existing = await prisma.transaction.findFirst({ where: { provider: 'Paystack', providerRef } });
    if (existing) return;
  }

  // Map event -> type/status
  let txType: 'REPAYMENT' | 'DISBURSEMENT' | 'REFUND' = 'REPAYMENT';
  let txStatus: 'SUCCESS' | 'FAILED' | 'PENDING' = 'SUCCESS';
  if (event === 'charge.success') {
    txType = 'REPAYMENT';
    txStatus = 'SUCCESS';
  } else if (event === 'charge.failed') {
    txType = 'REPAYMENT';
    txStatus = 'FAILED';
  } else if (event?.startsWith('transfer.')) {
    txType = 'DISBURSEMENT';
    txStatus = event === 'transfer.failed' ? 'FAILED' : 'SUCCESS';
  } else if (event?.startsWith('refund.')) {
    txType = 'REFUND';
    txStatus = event?.includes('processed') ? 'SUCCESS' : 'PENDING';
  } else if (event?.startsWith('charge.dispute')) {
    // We don't create monetary movement here, just record as failed/pending reference
    txType = 'REPAYMENT';
    txStatus = event?.includes('closed') ? 'SUCCESS' : 'PENDING';
  }

  await prisma.transaction.create({
    data: {
      userId,
      loanId: loanId ?? null,
      type: txType,
      amount: (amount as any),
      provider: 'Paystack',
      providerRef: providerRef ?? null,
      status: txStatus,
      raw: payload
    }
  });

  // Reconcile repayment schedule on successful charge
  if (event === 'charge.success' && loanId) {
    const amt = Number(amount);
    if (scheduleId) {
      const sched = await prisma.repaymentSchedule.findUnique({ where: { id: scheduleId } });
      if (sched && sched.loanId === loanId) {
        const due = Number(sched.amountDue as any);
        const paid = Number(sched.amountPaid as any);
        const newPaid = paid + amt;
        await prisma.repaymentSchedule.update({
          where: { id: scheduleId },
          data: { amountPaid: (newPaid as any), status: newPaid >= due ? 'PAID' : 'PARTIAL' }
        });
      }
    } else {
      // Fallback: apply to earliest unpaid schedule
      const loan = await prisma.loan.findUnique({ where: { id: loanId }, include: { schedules: true } });
      if (loan) {
        let remaining = amt;
        const sorted = [...loan.schedules].sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
        for (const s of sorted) {
          const due = Number(s.amountDue as any);
          const paid = Number(s.amountPaid as any);
          const toPay = Math.min(remaining, Math.max(0, due - paid));
          if (toPay > 0) {
            await prisma.repaymentSchedule.update({
              where: { id: s.id },
              data: { amountPaid: ((paid + toPay) as any), status: paid + toPay >= due ? 'PAID' : 'PARTIAL' }
            });
            remaining -= toPay;
          }
          if (remaining <= 0) break;
        }
      }
    }

    // Update loan status based on schedules
    const updated = await prisma.loan.findUnique({ where: { id: loanId }, include: { schedules: true } });
    const allPaid = updated?.schedules.every((s) => Number(s.amountPaid as any) >= Number(s.amountDue as any));
    if (allPaid) {
      await prisma.loan.update({ where: { id: loanId }, data: { status: 'COMPLETED', completedAt: new Date() } });
    } else if (updated && (updated.status === 'DISBURSED' || updated.status === 'OVERDUE')) {
      await prisma.loan.update({ where: { id: loanId }, data: { status: 'IN_REPAYMENT' } });
    }
  }
}

export async function createTransfer(amountNaira: number, recipientCode: string, reason?: string) {
  if (!config.paystack.secretKey) throw new Error('Paystack not configured');
  const kobo = Math.round(amountNaira * 100);
  const res = await paystack.post('/transfer', {
    source: 'balance',
    amount: kobo,
    recipient: recipientCode,
    reason: reason || 'Loan disbursement'
  });
  return res.data;
}

export async function chargeAuthorization(amountNaira: number, email: string, authorizationCode: string, metadata?: any) {
  if (!config.paystack.secretKey) throw new Error('Paystack not configured');
  const kobo = Math.round(amountNaira * 100);
  const res = await paystack.post('/transaction/charge_authorization', {
    amount: kobo,
    email,
    authorization_code: authorizationCode,
    metadata: metadata || {}
  });
  return res.data;
}

// Resolve bank account details
export async function resolveAccount(bankCode: string, accountNumber: string) {
  if (!config.paystack.secretKey) throw new Error('Paystack not configured');
  const res = await paystack.get('/bank/resolve', {
    params: { bank_code: bankCode, account_number: accountNumber }
  });
  return res.data;
}

// Create transfer recipient to receive payouts
export async function createTransferRecipient(name: string, accountNumber: string, bankCode: string) {
  if (!config.paystack.secretKey) throw new Error('Paystack not configured');
  const res = await paystack.post('/transferrecipient', {
    type: 'nuban',
    name,
    account_number: accountNumber,
    bank_code: bankCode,
    currency: 'NGN'
  });
  return res.data;
}
