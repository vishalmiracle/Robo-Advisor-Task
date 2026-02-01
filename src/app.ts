import express, { Request, Response, NextFunction } from 'express';
import ordersRoutes from './routes/orders.routes';
import { responseTime } from './middleware/response-time.middleware';

export const app = express();

// ✅ JSON parser (strict mode)
app.use(express.json({ strict: true }));

// ✅ Response time middleware
app.use(responseTime);

// ✅ Routes
app.use('/', ordersRoutes);

// ✅ Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  // Handle invalid JSON
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON format' });
  }

  // Generic error handler
  console.error(err);
  return res.status(500).json({ message: 'Internal server error' });
});
