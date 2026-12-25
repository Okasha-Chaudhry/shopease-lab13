import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { CheckoutDto } from './dto/checkout.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // GET /api/orders?userId=1
  @Get()
  findAll(@Query('userId', ParseIntPipe) userId: number) {
    return this.ordersService.findAll(userId);
  }

  @Post()
  checkout(@Body() body: CheckoutDto) {
    return this.ordersService.checkout(body);
  }

  @Delete(':id')
  @HttpCode(204)
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.ordersService.cancel(id);
  }
}
