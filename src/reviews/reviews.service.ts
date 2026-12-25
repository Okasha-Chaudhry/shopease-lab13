import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductsService } from '../products/products.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { Review } from './review.entity';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review) private readonly repo: Repository<Review>,
    private readonly productsService: ProductsService,
  ) {}

  async findForProduct(productId: number) {
    await this.productsService.findOne(productId); // 404 if the product does not exist
    return this.repo.find({ where: { productId }, order: { id: 'DESC' } });
  }

  async create(dto: CreateReviewDto) {
    await this.productsService.findOne(dto.productId);
    const date = new Date().toISOString().slice(0, 10);
    return this.repo.save({ ...dto, date });
  }
}
