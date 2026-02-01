import { OrderType } from '../dto/create-order.dto';

export interface OrderItem {
  symbol: string;
  amount: number;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderType: OrderType;
  userId: string;
  // executeOn: string;
  executeAtUtc: string;
  executeAtIst: string;
  items: OrderItem[];
}
