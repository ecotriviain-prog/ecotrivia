import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AdminProductsService } from './admin-products.service';
import { AdminProductQueryDto, ProductStatusDto, SaveProductDto } from './dto/product.dto';
import { ProductFiltersDto, QueryProductsDto } from './dto/query-products.dto';
import { ProductsService } from './products.service';

/** Public: products on the store (ACTIVE, in a visible category). */
@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  findAll(@Query() query: QueryProductsDto) {
    return this.products.findAll(query);
  }

  /** Filter drawer options and counts for a collection (same scope and choices as the list). */
  @Get('facets')
  facets(@Query() query: ProductFiltersDto) {
    return this.products.facets(query);
  }

  /** Author and licence of every freely licensed photo on the store (the Photo credits page). */
  @Get('photo-credits')
  photoCredits() {
    return this.products.photoCredits();
  }

  @Get('featured')
  findFeatured() {
    return this.products.findFeatured();
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.products.findBySlug(slug);
  }

  @Get(':slug/related')
  findRelated(@Param('slug') slug: string) {
    return this.products.findRelated(slug);
  }
}

/** Admin: every product, every status. */
@Controller('admin/products')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminProductsController {
  constructor(private readonly products: AdminProductsService) {}

  @Get()
  list(@Query() query: AdminProductQueryDto) {
    return this.products.list(query);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.products.get(id);
  }

  @Post()
  create(@Body() dto: SaveProductDto) {
    return this.products.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: SaveProductDto) {
    return this.products.update(id, dto);
  }

  @Patch(':id/status')
  setStatus(@Param('id') id: string, @Body() dto: ProductStatusDto) {
    return this.products.setStatus(id, dto.status);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.products.remove(id);
  }
}
