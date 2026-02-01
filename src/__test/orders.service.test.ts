import { OrdersService } from '../services/orders.service';
import { CreateOrderDto } from '../dto/create-order.dto';
import { OrderType } from '../dto/create-order.dto';

describe('OrdersService', () => {
  let service: OrdersService;

  beforeEach(() => {
    service = new OrdersService();
  });

  it('should calculate quantity correctly using fixed price', () => {
    const userId = 'user-123';
    const dto: CreateOrderDto = {
      orderType: OrderType.BUY,
      totalAmount: 1000,
      portfolio: [{ symbol: 'AAPL', weight: 100 }],
    };

    const order = service.createOrder(userId,dto);

    expect(order.items[0].price).toBe(100);
    expect(order.items[0].quantity).toBe(10);
  });

  it('should calculate quantity using provided price', () => {
    const userId = 'user-123';
    const dto: CreateOrderDto = {
      orderType: OrderType.BUY,
      totalAmount: 1000,
      portfolio: [{ symbol: 'AAPL', weight: 100 }],
      prices: { AAPL: 250 },
    };

    const order = service.createOrder(userId,dto);

    expect(order.items[0].price).toBe(250);
    expect(order.items[0].quantity).toBe(4);
  });
});
