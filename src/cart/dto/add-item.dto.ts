import { IsInt, IsOptional, Max, Min } from 'class-validator';

export const MAX_QTY = 10;

export class AddItemDto {
  @IsInt() @Min(1)
  productId: number;

  @IsOptional() @IsInt() @Min(1) @Max(MAX_QTY)
  qty?: number;
}
