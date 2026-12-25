import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsString, Matches, Min, MinLength } from 'class-validator';

const trim = ({ value }: { value: any }) => (typeof value === 'string' ? value.trim() : value);

export const CITIES = ['Islamabad', 'Rawalpindi', 'Lahore', 'Karachi', 'Peshawar', 'Other'];
export const PAYMENTS = ['Cash on Delivery', 'Card'];

export class CheckoutDto {
  @IsInt() @Min(1)
  userId: number;

  @Transform(trim) @IsString() @MinLength(3)
  fullName: string;

  @Transform(trim) @Matches(/^(\+92|0)?3[0-9]{2}-?[0-9]{7}$/, { message: 'phone must be a valid Pakistani mobile number' })
  phone: string;

  @Transform(trim) @IsString() @MinLength(8)
  address: string;

  @IsIn(CITIES, { message: `city must be one of: ${CITIES.join(', ')}` })
  city: string;

  @Transform(trim) @Matches(/^[0-9]{5}$/, { message: 'zip must be a 5-digit postal code' })
  zip: string;

  @IsIn(PAYMENTS, { message: `paymentMethod must be one of: ${PAYMENTS.join(', ')}` })
  paymentMethod: string;
}
