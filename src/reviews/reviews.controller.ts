import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewsService } from './reviews.service';

@Controller()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get('products/:id/reviews')
  findForProduct(@Param('id', ParseIntPipe) id: number) {
    return this.reviewsService.findForProduct(id);
  }

  @Post('reviews')
  create(@Body() body: CreateReviewDto) {
    return this.reviewsService.create(body);
  }
}
