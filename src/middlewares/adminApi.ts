import { Request, Response, NextFunction } from 'express';
import httpStatus from 'http-status';
import config from '../config/config';

export default function adminApi(req: Request, res: Response, next: NextFunction) {
  const headerAuth = req.headers.authorization || '';
  const apiKey = (req.headers['x-api-key'] as string) || '';
  const bearer = headerAuth.startsWith('Bearer ') ? headerAuth.slice(7) : '';
  const token = bearer || apiKey;

  if (!config.admin.apiToken) {
    return res.status(httpStatus.FORBIDDEN).json({ message: 'Admin API token not configured' });
  }

  if (token !== config.admin.apiToken) {
    return res.status(httpStatus.UNAUTHORIZED).json({ message: 'Invalid admin token' });
  }

  return next();
}
