import prisma from '../client';
import ApiError from '../utils/ApiError';
import httpStatus from 'http-status';
import * as paystack from './paystack.service';

export async function getBalance(userId: number) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { walletBalance: true } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  return user.walletBalance;
}

export async function withdraw(userId: number, amountStr: string) {
  const MIN_WITHDRAWAL = 1000; // NGN
  const amount = Number(amountStr);
  if (isNaN(amount) || amount <= 0) throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid amount');
  if (amount < MIN_WITHDRAWAL) throw new ApiError(httpStatus.BAD_REQUEST, `Minimum withdrawal is ${MIN_WITHDRAWAL} NGN`);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, 'User not found');

  const kyc = await prisma.kyc.findUnique({ where: { userId } });
  if (!kyc || kyc.status !== 'VERIFIED' || !kyc.bvn) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'KYC must be verified with BVN before withdrawal');
  }

  const bank = await prisma.bankAccount.findUnique({ where: { userId } });
  if (!bank || !bank.recipientCode || !bank.verifiedAt) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Bank account must be verified before withdrawal');
  }

  if (Number(user.walletBalance as any) < amount) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Insufficient wallet balance');
  }

  // Deduct and create withdrawal & paystack transfer within a transaction
  return prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: { walletBalance: { decrement: (amount as any) } as any }
    });

    const wd = await tx.withdrawal.create({
      data: { userId, amount: (amount as any), status: 'PENDING' }
    });

    // Trigger transfer
    try {
      const res = await paystack.createTransfer(amount, bank.recipientCode!, `Wallet withdrawal ${wd.id}`);
      const providerRef = res?.data?.reference || res?.data?.transfer_code || null;

      await tx.withdrawal.update({ where: { id: wd.id }, data: { status: 'SUCCESS', providerRef, raw: res } });
      await tx.transaction.create({
        data: {
          userId,
          loanId: null,
          type: 'WALLET_WITHDRAWAL',
          amount: (amount as any),
          provider: 'Paystack',
          providerRef,
          status: 'SUCCESS',
          raw: res
        }
      });
    } catch (e: any) {
      await tx.withdrawal.update({ where: { id: wd.id }, data: { status: 'FAILED', raw: { error: String(e?.message || e) } as any } });
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Withdrawal transfer failed');
    }

    return tx.withdrawal.findUnique({ where: { id: wd.id } });
  });
}
