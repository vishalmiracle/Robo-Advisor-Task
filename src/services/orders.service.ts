import { v4 as uuid } from 'uuid';
import { CreateOrderDto } from '../dto/create-order.dto';
import { SHARE_DECIMAL_PLACES } from '../config/share.config';
import { getNextMarketDate } from '../utils/market-date.utils';
import { Order } from '../models/order.model';

export class OrdersService {
  // private orders: Order[] = [];
  private ordersByUser: Map<string, Order[]> = new Map();

  createOrder(userId: string,dto: CreateOrderDto): Order {
    console.log("USERID",userId);
    const items = dto.portfolio.map(p => {
      const price = dto.prices?.[p.symbol] ?? 100;
      const amount = dto.totalAmount * (p.weight / 100);
      const quantity = Number(
        (amount / price).toFixed(SHARE_DECIMAL_PLACES),
      );

      return {
        symbol: p.symbol,
        amount,
        price,
        quantity,
      };
    });
  const { executeAtUtc, executeAtIst } = getNextMarketDate();

    const order: Order = {
      id: uuid(),
      orderType: dto.orderType,
      executeAtUtc,executeAtIst,
      userId,
      // executeOn: getNextMarketDate(),
      items,
    };

    // this.orders.push(order);
    const userOrders = this.ordersByUser.get(userId) || [];
    userOrders.push(order);
    this.ordersByUser.set(userId, userOrders);
    return order;
  }

 getOrdersByUser(userId: string): Order[] {
    return this.ordersByUser.get(userId) || [];
  }

  getAllOrders(): Order[] {
    return Array.from(this.ordersByUser.values()).flat();
  }
}
