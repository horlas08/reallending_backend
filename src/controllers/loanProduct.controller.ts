import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as loanProductService from '../services/loanProduct.service';

export const list = async (_req: Request, res: Response) => {
  const items = await loanProductService.list();
  return res.status(httpStatus.OK).json({ data: items });
};

export const create = async (req: Request, res: Response) => {
  const item = await loanProductService.create(req.body);
  return res.status(httpStatus.CREATED).json({ data: item });
};

export const get = async (req: Request, res: Response) => {
  const item = await loanProductService.getById(Number(req.params.id));
  if (!item) return res.status(httpStatus.NOT_FOUND).json({ message: 'Not found' });
  return res.status(httpStatus.OK).json({ data: item });
};

export const update = async (req: Request, res: Response) => {
  const item = await loanProductService.update(Number(req.params.id), req.body);
  return res.status(httpStatus.OK).json({ data: item });
};

export const remove = async (req: Request, res: Response) => {
  await loanProductService.remove(Number(req.params.id));
  return res.status(httpStatus.NO_CONTENT).send();
};
