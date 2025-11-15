import prisma from '../client';
import bcrypt from 'bcryptjs';
import ApiError from '../utils/ApiError';
import httpStatus from 'http-status';

export async function setTransactionPin(userId: number, pin: string) {
  if (!/^\d{4}$/.test(pin)) throw new ApiError(httpStatus.BAD_REQUEST, 'PIN must be 4 digits');
  const saltRounds = 10;
  const hash = await bcrypt.hash(pin, saltRounds);
  await prisma.user.update({ where: { id: userId }, data: { transactionPinHash: hash, transactionPinVerified: true } });
  return { verified: true };
}

export async function verifyTransactionPin(userId: number, pin: string) {
  if (!/^\d{4}$/.test(pin)) throw new ApiError(httpStatus.BAD_REQUEST, 'PIN must be 4 digits');
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { transactionPinHash: true } });
  if (!user?.transactionPinHash) throw new ApiError(httpStatus.BAD_REQUEST, 'PIN not set');
  const ok = await bcrypt.compare(pin, user.transactionPinHash);
  if (!ok) throw new ApiError(httpStatus.FORBIDDEN, 'Invalid PIN');
  await prisma.user.update({ where: { id: userId }, data: { transactionPinVerified: true } });
  return { verified: true };
}

export async function changePassword(userId: number, oldPassword: string, newPassword: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { password: true } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  const ok = await bcrypt.compare(oldPassword, user.password);
  if (!ok) throw new ApiError(httpStatus.FORBIDDEN, 'Incorrect old password');
  const saltRounds = 10;
  const newHash = await bcrypt.hash(newPassword, saltRounds);
  await prisma.user.update({ where: { id: userId }, data: { password: newHash } });
  return { changed: true };
}
