import prisma from '../client';
import ApiError from '../utils/ApiError';
import httpStatus from 'http-status';
import * as bankService from './bankAccount.service';
import { removeFileSafe } from '../utils/upload';

export async function getMe(userId: number) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    profilePictureUrl: (user as any).profilePictureUrl ?? null
  };
}

export async function updateMe(userId: number, input: { name?: string; accountNumber?: string; bankCode?: string; }, avatarPath?: string | null) {
  const data: any = {};
  if (input.name) data.name = input.name;
  if (avatarPath) {
    const current = await prisma.user.findUnique({ where: { id: userId }, select: { profilePictureUrl: true } });
    if (current?.profilePictureUrl && current.profilePictureUrl !== avatarPath) {
      removeFileSafe(current.profilePictureUrl);
    }
    data.profilePictureUrl = avatarPath;
  }

  const updated = await prisma.user.update({ where: { id: userId }, data });

  if (input.accountNumber && input.bankCode) {
    await bankService.setOrUpdate(userId, input.accountNumber, input.bankCode);
  }

  return updated;
}
