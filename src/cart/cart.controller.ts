import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { CartService } from './cart.service';
import { AddItemDto } from './dto/add-item.dto';
import { SetQtyDto } from './dto/set-qty.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get(':userId')
  getCart(@Param('userId', ParseIntPipe) userId: number) {
    return this.cartService.describe(userId);
  }

  @Post(':userId/items')
  addItem(@Param('userId', ParseIntPipe) userId: number, @Body() body: AddItemDto) {
    return this.cartService.addItem(userId, body);
  }

  @Put(':userId/items/:productId')
  setQty(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('productId', ParseIntPipe) productId: number,
    @Body() body: SetQtyDto,
  ) {
    return this.cartService.setQty(userId, productId, body);
  }

  @Delete(':userId/items/:productId')
  removeItem(@Param('userId', ParseIntPipe) userId: number, @Param('productId', ParseIntPipe) productId: number) {
    return this.cartService.removeItem(userId, productId);
  }
}
