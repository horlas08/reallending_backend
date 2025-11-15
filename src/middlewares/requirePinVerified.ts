import { Request, Response, NextFunction } from 'express';
import prisma from '../client';
import httpStatus from 'http-status';

export default async function requirePinVerified(req: Request, res: Response, next: NextFunction) {
  const userId = (req as any).user?.id as number | undefined;
  if (!userId) return res.status(httpStatus.UNAUTHORIZED).json({ message: 'Unauthorized' });
  const user = await prisma.user.findUnique({ where: { id: Number(userId) }, select: { transactionPinVerified: true } });
  if (!user?.transactionPinVerified) {
    return res.status(httpStatus.FORBIDDEN).json({ message: 'Transaction PIN verification required' });
  }
  return next();
}
