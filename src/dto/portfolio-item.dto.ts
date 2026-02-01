import { IsNumber, IsString } from 'class-validator';

export class PortfolioItemDto {
  @IsString()
  symbol!: string;

  @IsNumber()
  weight!: number;
}
