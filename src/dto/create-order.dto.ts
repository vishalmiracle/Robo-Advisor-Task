import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PortfolioItemDto } from './portfolio-item.dto';

export enum OrderType {
  BUY = 'BUY',
  SELL = 'SELL',
}

export class CreateOrderDto {
  @IsEnum(OrderType)
  orderType!: OrderType;

  @IsNumber()
  totalAmount!: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PortfolioItemDto)
  portfolio!: PortfolioItemDto[];

  @IsOptional()
  prices?: Record<string, number>;
}
