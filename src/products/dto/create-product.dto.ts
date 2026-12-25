import { Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

const trim = ({ value }: { value: any }) => (typeof value === 'string' ? value.trim() : value);

export class CreateProductDto {
  @Transform(trim) @IsString() @IsNotEmpty()
  name: string;

  @Transform(trim) @IsString() @IsNotEmpty()
  category: string;

  @Transform(trim) @IsString() @IsNotEmpty()
  description: string;

  @IsNumber() @Min(1)
  price: number;

  @IsOptional() @IsNumber() @Min(0) @Max(5)
  rating?: number;
}
