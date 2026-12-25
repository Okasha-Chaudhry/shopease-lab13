import { Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

const trim = ({ value }: { value: any }) => (typeof value === 'string' ? value.trim() : value);

// PATCH: every field is optional, but the ones sent must be valid.
export class UpdateProductDto {
  @IsOptional() @Transform(trim) @IsString() @IsNotEmpty()
  name?: string;

  @IsOptional() @Transform(trim) @IsString() @IsNotEmpty()
  category?: string;

  @IsOptional() @Transform(trim) @IsString() @IsNotEmpty()
  description?: string;

  @IsOptional() @IsNumber() @Min(1)
  price?: number;

  @IsOptional() @IsNumber() @Min(0) @Max(5)
  rating?: number;
}
