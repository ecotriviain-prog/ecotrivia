import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Product, WISHLIST_MAX, WishlistIds } from '@ecotrivia/shared-utility';
import { PrismaService } from '../../database/prisma.service';
import { ProductsService } from '../products/products.service';

/**
 * A signed-in shopper's saved products. Rows stay when a product goes off the shop (hidden, archived),
 * but the list only shows products that are on sale now; deleting a product deletes its rows.
 */
@Injectable()
export class WishlistService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly products: ProductsService,
  ) {}

  /** Saved products that are on sale now, newest first (so the header count matches the wishlist page). */
  async ids(userId: string): Promise<WishlistIds> {
    const all = await this.savedIds(userId);
    const live = await this.products.onStoreIds(all);
    return { productIds: all.filter((id) => live.has(id)) };
  }

  /** The saved products as shop cards, newest first. */
  async list(userId: string): Promise<Product[]> {
    return this.products.cardsByIds(await this.savedIds(userId));
  }

  private async savedIds(userId: string): Promise<string[]> {
    const rows = await this.prisma.wishlistItem.findMany({
      where: { userId },
      select: { productId: true },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => r.productId);
  }

  async add(userId: string, productId: string): Promise<WishlistIds> {
    const [onShop] = await this.products.cardsByIds([productId]);
    if (!onShop) throw new NotFoundException('That product isn’t available');
    const exists = await this.prisma.wishlistItem.findUnique({ where: { userId_productId: { userId, productId } } });
    if (!exists) {
      const count = await this.prisma.wishlistItem.count({ where: { userId } });
      if (count >= WISHLIST_MAX) {
        throw new BadRequestException(`Your wishlist is full (${WISHLIST_MAX} items). Remove something to save this one.`);
      }
      // Two quick taps can both get here: the second insert is skipped, not an error.
      await this.prisma.wishlistItem.createMany({ data: [{ userId, productId }], skipDuplicates: true });
    }
    return this.ids(userId);
  }

  async remove(userId: string, productId: string): Promise<WishlistIds> {
    await this.prisma.wishlistItem.deleteMany({ where: { userId, productId } });
    return this.ids(userId);
  }
}
