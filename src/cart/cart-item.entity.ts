import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// One row = one product in one user's cart.
@Entity('cart_items')
export class CartItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @Column()
  productId: number;

  @Column()
  qty: number;
}
