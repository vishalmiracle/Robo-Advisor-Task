import { Request, Response, NextFunction } from 'express';

export function responseTime(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const start = Date.now();

  res.on('finish', () => {
    console.log(
      `${req.method} ${req.originalUrl} - ${Date.now() - start}ms`,
    );
  });

  next();
}
