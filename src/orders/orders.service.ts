import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartService } from '../cart/cart.service';
import { CheckoutDto } from './dto/checkout.dto';
import { Order } from './order.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private readonly repo: Repository<Order>,
    private readonly cartService: CartService,
  ) {}

  findAll(userId: number) {
    return this.repo.find({ where: { userId }, order: { id: 'ASC' } });
  }

  // Checkout: turns the user's cart into an order
  async checkout(dto: CheckoutDto) {
    const cart = await this.cartService.describe(dto.userId);
    if (cart.items.length === 0) throw new BadRequestException('Cart is empty');

    const order = await this.repo.save({
      ...dto,
      items: cart.items,
      subtotal: cart.subtotal,
      shipping: cart.shipping,
      total: cart.total,
      status: 'Placed',
      date: new Date().toISOString(),
    });
    await this.cartService.clear(dto.userId); // cart is emptied after checkout
    return order;
  }

  async cancel(id: number) {
    const result = await this.repo.delete(id);
    if (result.affected === 0) throw new NotFoundException('Order not found');
  }
}
