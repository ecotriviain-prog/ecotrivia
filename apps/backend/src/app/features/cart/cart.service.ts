import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Cart, MAX_CART_ITEM_QUANTITY, calculateCartTotals } from '@ecotrivia/shared-utility';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { ProductsService } from '../products/products.service';

/**
 * Guest-friendly cart keyed by an id the client keeps in localStorage.
 * Writes to `ingestdb.carts` / `ingestdb.cart_items`; reads lines from `semantic.cart_lines`
 * so prices are always the product's current price.
 */
@Injectable()
export class CartService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly products: ProductsService,
  ) {}

  async create(): Promise<Cart> {
    const { id } = await this.prisma.cart.create({ data: {} });
    return this.get(id);
  }

  async get(id: string): Promise<Cart> {
    const cart = await this.findCart(id);
    const lines = await this.prisma.cartLine.findMany({ where: { cartId: id }, orderBy: { addedAt: 'asc' } });
    const items = lines.map((l) => ({
      productId: l.productId,
      slug: l.slug,
      name: l.name,
      unitPrice: l.unitPrice.toNumber(),
      imageUrl: l.imageUrl ?? undefined,
      quantity: l.quantity,
    }));
    return {
      id,
      items,
      itemCount: items.reduce((n, i) => n + i.quantity, 0),
      ...calculateCartTotals(items),
      updatedAt: cart.updatedAt.toISOString(),
    };
  }

  async addItem(id: string, productId: string, quantity: number): Promise<Cart> {
    await this.findCart(id);
    const product = await this.products.findById(productId);
    const existing = await this.prisma.cartItem.findUnique({ where: { cartId_productId: { cartId: id, productId } } });
    const nextQty = (existing?.quantity ?? 0) + quantity;
    this.assertAvailable(product.stock, nextQty);

    await this.prisma.cart.update({
      where: { id },
      data: {
        updatedAt: new Date(),
        items: {
          upsert: {
            where: { cartId_productId: { cartId: id, productId } },
            create: { productId, quantity: nextQty },
            update: { quantity: nextQty },
          },
        },
      },
    });
    return this.get(id);
  }

  async updateItem(id: string, productId: string, quantity: number): Promise<Cart> {
    await this.findCart(id);
    const item = isUuid(productId)
      ? await this.prisma.cartItem.findUnique({ where: { cartId_productId: { cartId: id, productId } } })
      : null;
    if (!item) throw new NotFoundException('Item is not in the cart');
    this.assertAvailable((await this.products.findById(productId)).stock, quantity);

    await this.prisma.cart.update({
      where: { id },
      data: {
        updatedAt: new Date(),
        items: { update: { where: { cartId_productId: { cartId: id, productId } }, data: { quantity } } },
      },
    });
    return this.get(id);
  }

  async removeItem(id: string, productId: string): Promise<Cart> {
    await this.findCart(id);
    if (isUuid(productId)) {
      await this.prisma.cart.update({
        where: { id },
        data: { updatedAt: new Date(), items: { deleteMany: { productId } } },
      });
    }
    return this.get(id);
  }

  private assertAvailable(stock: number, quantity: number) {
    if (stock === 0) throw new BadRequestException('This product is out of stock');
    const max = Math.min(stock, MAX_CART_ITEM_QUANTITY);
    if (quantity > max) throw new BadRequestException(`Only ${max} available`);
  }

  private async findCart(id: string) {
    const cart = isUuid(id) ? await this.prisma.cart.findUnique({ where: { id } }) : null;
    if (!cart) throw new NotFoundException('Cart not found');
    return cart;
  }
}
