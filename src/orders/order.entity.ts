import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @Column()
  fullName: string;

  @Column()
  phone: string;

  @Column()
  address: string;

  @Column()
  city: string;

  @Column()
  zip: string;

  @Column()
  paymentMethod: string;

  // Snapshot of the cart lines at checkout time, stored as JSON.
  @Column('jsonb')
  items: any[];

  @Column('float')
  subtotal: number;

  @Column('float')
  shipping: number;

  @Column('float')
  total: number;

  @Column()
  status: string;

  @Column()
  date: string;
}
