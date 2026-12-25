import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductsService } from '../products/products.service';
import { CartItem } from './cart-item.entity';
import { AddItemDto, MAX_QTY } from './dto/add-item.dto';
import { SetQtyDto } from './dto/set-qty.dto';

const SHIPPING_FEE = 250;
const FREE_SHIPPING_ABOVE = 10000;

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem) private readonly repo: Repository<CartItem>,
    private readonly productsService: ProductsService,
  ) {}

  // Returns the cart with product names, prices and totals.
  async describe(userId: number) {
    const rows = await this.repo.find({ where: { userId }, order: { id: 'ASC' } });
    const products = await this.productsService.findAll();

    const items = [];
    for (const row of rows) {
      const product = products.find((p) => p.id === row.productId);
      if (!product) continue; // product was deleted
      items.push({
        productId: row.productId,
        name: product.name,
        price: product.price,
        qty: row.qty,
        lineTotal: product.price * row.qty,
      });
    }

    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
    const itemCount = items.reduce((sum, i) => sum + i.qty, 0);
    return { userId, items, itemCount, subtotal, shipping, total: subtotal + shipping };
  }

  async addItem(userId: number, dto: AddItemDto) {
    await this.productsService.findOne(dto.productId); // 404 if the product does not exist
    const qty = dto.qty ?? 1;

    const row = await this.repo.findOneBy({ userId, productId: dto.productId });
    if (row) {
      row.qty = Math.min(MAX_QTY, row.qty + qty);
      await this.repo.save(row);
    } else {
      await this.repo.save({ userId, productId: dto.productId, qty });
    }
    return this.describe(userId);
  }

  // qty 0 removes the item
  async setQty(userId: number, productId: number, dto: SetQtyDto) {
    const row = await this.repo.findOneBy({ userId, productId });
    if (!row) throw new NotFoundException('Item is not in the cart');
    if (dto.qty === 0) await this.repo.delete(row.id);
    else await this.repo.update(row.id, { qty: dto.qty });
    return this.describe(userId);
  }

  async removeItem(userId: number, productId: number) {
    await this.repo.delete({ userId, productId });
    return this.describe(userId);
  }

  // Used after checkout
  async clear(userId: number) {
    await this.repo.delete({ userId });
  }
}
