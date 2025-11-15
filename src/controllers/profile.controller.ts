import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as service from '../services/profile.service';

export const getMe = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id as number;
  const data = await service.getMe(Number(userId));
  return res.status(httpStatus.OK).json({ data });
};

export const updateMe = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id as number;
  const payload = req.body as { name?: string; accountNumber?: string; bankCode?: string };
  const avatarPath = (req as any).file?.path as string | undefined;
  const data = await service.updateMe(Number(userId), payload, avatarPath || null);
  return res.status(httpStatus.OK).json({ data });
};
