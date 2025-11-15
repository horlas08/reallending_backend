import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as service from '../services/supportTicket.service';

export const create = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id as number;
  const { subject, description } = req.body as { subject: string; description: string };
  const data = await service.create(Number(userId), subject, description);
  return res.status(httpStatus.CREATED).json({ data });
};

export const listMine = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id as number;
  const data = await service.listMine(Number(userId));
  return res.status(httpStatus.OK).json({ data });
};

export const getById = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id as number;
  const id = Number((req.params as any).id);
  const data = await service.getById(Number(userId), id);
  return res.status(httpStatus.OK).json({ data });
};

export const addMessage = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id as number;
  const id = Number((req.params as any).id);
  const { message } = req.body as { message: string };
  const files = (req as any).files as Array<{ originalname: string; mimetype: string; size: number; path: string }> | undefined;
  let data;
  if (files && files.length > 0) {
    data = await service.addMessageWithFiles(Number(userId), id, message, files.map((f) => ({ filename: f.originalname, mimetype: f.mimetype, size: f.size, path: f.path })));
  } else {
    data = await service.addMessage(Number(userId), id, message);
  }
  return res.status(httpStatus.CREATED).json({ data });
};
