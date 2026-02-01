import { Router } from 'express';
import { OrdersController } from '../controllers/orders.controller';

const router = Router();

/**
 * @swagger
 * /users/{userId}/orders:
 *   post:
 *     summary: Create a new order for a user
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrder'
 *     responses:
 *       201:
 *         description: Order created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderResponse'
 *       400:
 *         description: Validation error
 */
router.post('/users/:userId/orders', OrdersController.create);

/**
 * @swagger
 * /users/{userId}/orders:
 *   get:
 *     summary: Get all orders for a user
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user
 *     responses:
 *       200:
 *         description: List of user orders
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/OrderResponse'
 */
router.get('/users/:userId/orders', OrdersController.getByUser);

/**
 * @swagger
 * /orders:
 *   get:
 *     summary: Get all orders (admin/system)
 *     tags: [Orders]
 *     responses:
 *       200:
 *         description: List of all orders
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/OrderResponse'
 */
router.get('/orders', OrdersController.getAll);

/**
 * @swagger
 * components:
 *   schemas:
 *     PortfolioItem:
 *       type: object
 *       required: [symbol, weight]
 *       properties:
 *         symbol:
 *           type: string
 *           example: AAPL
 *         weight:
 *           type: number
 *           example: 50
 *
 *     CreateOrder:
 *       type: object
 *       required: [orderType, totalAmount, portfolio]
 *       properties:
 *         orderType:
 *           type: string
 *           enum: [BUY, SELL]
 *           example: BUY
 *         totalAmount:
 *           type: number
 *           example: 1000
 *         portfolio:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/PortfolioItem'
 *         prices:
 *           type: object
 *           additionalProperties:
 *             type: number
 *           example:
 *             AAPL: 120
 *             TSLA: 100
 *
 *     OrderItem:
 *       type: object
 *       properties:
 *         symbol:
 *           type: string
 *           example: AAPL
 *         amount:
 *           type: number
 *           example: 330
 *         price:
 *           type: number
 *           example: 120
 *         quantity:
 *           type: number
 *           example: 2.75
 *
 *     OrderResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "9c9f5cee-d4ab-4372-8746-d03bc4c38da5"
 *         userId:
 *           type: string
 *           example: "12"
 *         orderType:
 *           type: string
 *           example: BUY
 *         executeAtUtc:
 *           type: string
 *           format: date-time
 *           example: "2026-02-02T03:30:00.000Z"
 *         executeAtIst:
 *           type: string
 *           example: "2/2/2026, 09:00:00"
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/OrderItem'
 */

export default router;
