import { Transform } from 'class-transformer';
import { IsInt, IsString, Max, Min, MinLength } from 'class-validator';

const trim = ({ value }: { value: any }) => (typeof value === 'string' ? value.trim() : value);

export class CreateReviewDto {
  @IsInt() @Min(1)
  productId: number;

  @Transform(trim) @IsString() @MinLength(2)
  userName: string;

  @IsInt() @Min(1) @Max(5)
  rating: number;

  @Transform(trim) @IsString() @MinLength(5)
  text: string;
}
