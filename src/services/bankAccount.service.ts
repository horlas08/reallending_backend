import prisma from '../client';
import * as paystack from './paystack.service';
import ApiError from '../utils/ApiError';
import httpStatus from 'http-status';

export async function setOrUpdate(userId: number, accountNumber: string, bankCode: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const kyc = await prisma.kyc.findUnique({ where: { userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  if (!kyc || kyc.status !== 'VERIFIED' || !kyc.bvn) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'KYC with BVN is required');
  }
  // Resolve account with Paystack
  const resolved = await paystack.resolveAccount(bankCode, accountNumber);
  const accountName: string | undefined = resolved?.data?.account_name;
  if (!accountName) throw new ApiError(httpStatus.BAD_REQUEST, 'Unable to resolve account');

  // Simple name match check (normalize)
  const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  if (user.name && normalize(user.name) !== normalize(accountName)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Account name does not match user name');
  }

  // Ensure Paystack transfer recipient
  const recipient = await paystack.createTransferRecipient(accountName || 'User', accountNumber, bankCode);
  const recipientCode = recipient?.data?.recipient_code;
  if (!recipientCode) throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Unable to create transfer recipient');

  const bank = await prisma.bankAccount.upsert({
    where: { userId },
    update: { accountNumber, bankCode, accountName: accountName || '', recipientCode, verifiedAt: new Date() },
    create: { userId, accountNumber, bankCode, accountName: accountName || '', recipientCode, verifiedAt: new Date() }
  });

  return bank;
}
