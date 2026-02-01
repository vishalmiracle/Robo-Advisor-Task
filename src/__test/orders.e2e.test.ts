import request from 'supertest';
import { app } from '../app';

describe('Orders API', () => {
  const userId = 'test-user-1';

  const validOrderPayload = {
    orderType: 'BUY',
    totalAmount: 1000,
    portfolio: [
      { symbol: 'AAPL', weight: 40 },
      { symbol: 'TSLA', weight: 60 },
    ],
    prices: {
      AAPL: 100,
      TSLA: 200,
    },
  };

  describe('POST /users/:userId/orders', () => {
    it('should create an order successfully', async () => {
      const res = await request(app)
        .post(`/users/${userId}/orders`)
        .send(validOrderPayload)
        .expect(201);

      expect(res.body).toHaveProperty('id');
      expect(res.body.userId).toBe(userId);
      expect(res.body.orderType).toBe('BUY');
      expect(res.body.items).toHaveLength(2);
    });

    it('should fail if total weight is not 100', async () => {
      const res = await request(app)
        .post(`/users/${userId}/orders`)
        .send({
          ...validOrderPayload,
          portfolio: [
            { symbol: 'AAPL', weight: 30 },
            { symbol: 'TSLA', weight: 30 },
          ],
        })
        .expect(400);

      expect(res.body.message).toBe(
        'Total portfolio weight must be exactly 100',
      );
    });

    it('should fail if userId is missing', async () => {
      await request(app)
        .post('/users//orders')
        .send(validOrderPayload)
        .expect(404); // Express route mismatch
    });
  });

  describe('GET /users/:userId/orders', () => {
    it('should return orders only for given user', async () => {
      const res = await request(app)
        .get(`/users/${userId}/orders`)
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body[0].userId).toBe(userId);
    });
  });

  describe('GET /orders', () => {
    it('should return all orders', async () => {
      const res = await request(app)
        .get('/orders')
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });
  });
});
