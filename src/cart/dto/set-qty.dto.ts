import { IsInt, Max, Min } from 'class-validator';
import { MAX_QTY } from './add-item.dto';

// qty 0 removes the item
export class SetQtyDto {
  @IsInt() @Min(0) @Max(MAX_QTY)
  qty: number;
}
