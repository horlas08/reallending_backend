import { Request, Response } from 'express';
import httpStatus from 'http-status';
import prisma from '../client';
import * as creditReportService from '../services/creditReport.service';

export const listByUser = async (req: Request, res: Response) => {
  const userId = Number(req.params.userId);
  const items = await prisma.creditReport.findMany({
    where: { userId, deletedAt: null },
    orderBy: { cachedAt: 'desc' }
  });
  return res.status(httpStatus.OK).json({ data: items });
};

export const runForUser = async (req: Request, res: Response) => {
  const userId = Number(req.params.userId);
  const report = await creditReportService.runCheck(userId, { force: true });
  return res.status(httpStatus.OK).json({ data: report });
};
