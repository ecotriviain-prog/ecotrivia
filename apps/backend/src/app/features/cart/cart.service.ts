import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Cart, DEFAULT_VARIANT_NAME, MAX_CART_ITEM_QUANTITY, calculateCartTotals } from '@ecotrivia/shared-utility';
import { isUuid, toNumber } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { MediaService } from '../media/media.service';
import { SettingsService } from '../settings/settings.service';

/**
 * Guest-friendly cart keyed by an id the client keeps in localStorage.
 * Lines are product variants. Writes go to `ingestdb.carts` / `ingestdb.cart_items`; reads come from
 * `semantic.cart_lines`, so prices are always the variant's current price and lines of products
 * taken off the store drop out.
 */
@Injectable()
export class CartService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaService,
    private readonly settings: SettingsService,
  ) {}

  async create(): Promise<Cart> {
    const { id } = await this.prisma.cart.create({ data: {} });
    return this.get(id);
  }

  async get(id: string): Promise<Cart> {
    const cart = await this.findCart(id);
    const lines = await this.prisma.cartLine.findMany({ where: { cartId: id }, orderBy: { addedAt: 'asc' } });
    const items = lines.map((l) => ({
      variantId: l.variantId,
      productId: l.productId,
      slug: l.slug,
      name: l.name,
      // A product without options has one "Default" variant: nothing to show.
      variantName: l.variantCount > 1 || l.variantName !== DEFAULT_VARIANT_NAME ? l.variantName : undefined,
      sku: l.sku ?? undefined,
      unitPrice: l.unitPrice.toNumber(),
      compareAtPrice: toNumber(l.compareAtPrice),
      quantity: l.quantity,
      stock: l.stock,
      imageUrl: l.imageVariants ? this.media.urlsFor(l.imageVariants)[0]?.url : undefined,
    }));
    return {
      id,
      items,
      itemCount: items.reduce((n, i) => n + i.quantity, 0),
      ...calculateCartTotals(items, await this.settings.charges()),
      updatedAt: cart.updatedAt.toISOString(),
    };
  }

  async addItem(id: string, variantId: string, quantity: number): Promise<Cart> {
    await this.findCart(id);
    const stock = await this.variantStock(variantId);
    const key = { cartId_variantId: { cartId: id, variantId } };
    const existing = await this.prisma.cartItem.findUnique({ where: key });
    const nextQty = (existing?.quantity ?? 0) + quantity;
    assertAvailable(stock, nextQty);

    await this.prisma.cart.update({
      where: { id },
      data: {
        updatedAt: new Date(),
        items: { upsert: { where: key, create: { variantId, quantity: nextQty }, update: { quantity: nextQty } } },
      },
    });
    return this.get(id);
  }

  async updateItem(id: string, variantId: string, quantity: number): Promise<Cart> {
    await this.findCart(id);
    const key = { cartId_variantId: { cartId: id, variantId } };
    const item = isUuid(variantId) ? await this.prisma.cartItem.findUnique({ where: key }) : null;
    if (!item) throw new NotFoundException('Item is not in the cart');
    assertAvailable(await this.variantStock(variantId), quantity);

    await this.prisma.cart.update({
      where: { id },
      data: { updatedAt: new Date(), items: { update: { where: key, data: { quantity } } } },
    });
    return this.get(id);
  }

  async removeItem(id: string, variantId: string): Promise<Cart> {
    await this.findCart(id);
    if (isUuid(variantId)) {
      await this.prisma.cart.update({
        where: { id },
        data: { updatedAt: new Date(), items: { deleteMany: { variantId } } },
      });
    }
    return this.get(id);
  }

  /** Stock of a variant whose product is on the store; 404 otherwise. */
  private async variantStock(variantId: string): Promise<number> {
    const v = isUuid(variantId)
      ? await this.prisma.productVariant.findUnique({ where: { id: variantId }, select: { stock: true, product: { select: { status: true, bulkPricing: true } } } })
      : null;
    if (!v || v.product.status !== 'ACTIVE') throw new NotFoundException('This product is no longer available');
    // Corporate gifts are ordered by quote request from their page, never through the cart.
    if (v.product.bulkPricing !== null) throw new BadRequestException('This product is sold in bulk only. Ask for a quote on its page.');
    return v.stock;
  }

  private async findCart(id: string) {
    const cart = isUuid(id) ? await this.prisma.cart.findUnique({ where: { id } }) : null;
    if (!cart) throw new NotFoundException('Cart not found');
    return cart;
  }
}

const assertAvailable = (stock: number, quantity: number) => {
  if (stock === 0) throw new BadRequestException('This option is out of stock');
  const max = Math.min(stock, MAX_CART_ITEM_QUANTITY);
  if (quantity > max) throw new BadRequestException(`Only ${max} available`);
};
