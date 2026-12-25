import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  category: string;

  @Column('float')
  price: number;

  @Column('float', { default: 0 })
  rating: number;

  @Column('text')
  description: string;
}
