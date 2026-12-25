import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  productId: number;

  @Column()
  userName: string;

  @Column()
  rating: number;

  @Column('text')
  text: string;

  @Column()
  date: string;
}
