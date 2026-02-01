import { Request, Response } from 'express';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateOrderDto } from '../dto/create-order.dto';
import { OrdersService } from '../services/orders.service';

export class OrdersController {
  private static ordersService = new OrdersService();

  static async create(req: Request, res: Response) {
    const { userId } = req.params;
    console.log("USERID PARAMS",userId);

    if (!userId) {
      return res.status(400).json({ message: 'userId is required' });
    }

    const dto = plainToInstance(CreateOrderDto, req.body);
    const errors = await validate(dto);

    if (errors.length > 0) {
      return res.status(400).json(errors);
    }

    const totalWeight = dto.portfolio.reduce(
      (sum, item) => sum + item.weight,
      0,
    );

    if (totalWeight !== 100) {
      return res.status(400).json({
        message: 'Total portfolio weight must be exactly 100',
        totalWeight,
      });
    }

    const order = OrdersController.ordersService.createOrder(
  String(userId),
  dto,
);


    return res.status(201).json(order);
  }

  static getByUser(req: Request, res: Response) {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ message: 'userId is required' });
    }

  return res.json(
  OrdersController.ordersService.getOrdersByUser(String(userId)),
);
  }

  static getAll(req: Request, res: Response) {
    return res.json(OrdersController.ordersService.getAllOrders());
  }
}
