import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Cart, CartItem, MAX_CART_ITEM_QUANTITY, calculateCartTotals } from '@e-garden/shared-utility';
import { ProductsService } from '../products/products.service';

/** Guest-friendly cart keyed by an id the client keeps in localStorage. */
@Injectable()
export class CartService {
  private readonly carts = new Map<string, CartItem[]>();

  constructor(private readonly products: ProductsService) {}

  create(): Cart {
    const id = randomUUID();
    this.carts.set(id, []);
    return this.toCart(id);
  }

  get(id: string): Cart {
    return this.toCart(id);
  }

  addItem(id: string, productId: string, quantity: number): Cart {
    const items = this.items(id);
    const product = this.products.findById(productId);
    const existing = items.find((i) => i.productId === productId);
    const nextQty = (existing?.quantity ?? 0) + quantity;
    this.assertAvailable(product.stock, nextQty);

    if (existing) existing.quantity = nextQty;
    else
      items.push({
        productId,
        slug: product.slug,
        name: product.name,
        unitPrice: product.price,
        imageUrl: product.imageUrl,
        quantity,
      });
    return this.toCart(id);
  }

  updateItem(id: string, productId: string, quantity: number): Cart {
    const item = this.items(id).find((i) => i.productId === productId);
    if (!item) throw new NotFoundException('Item is not in the cart');
    this.assertAvailable(this.products.findById(productId).stock, quantity);
    item.quantity = quantity;
    return this.toCart(id);
  }

  removeItem(id: string, productId: string): Cart {
    this.carts.set(id, this.items(id).filter((i) => i.productId !== productId));
    return this.toCart(id);
  }

  clear(id: string): void {
    this.carts.set(id, []);
  }

  private assertAvailable(stock: number, quantity: number) {
    if (stock === 0) throw new BadRequestException('This product is out of stock');
    if (quantity > Math.min(stock, MAX_CART_ITEM_QUANTITY)) {
      throw new BadRequestException(`Only ${Math.min(stock, MAX_CART_ITEM_QUANTITY)} available`);
    }
  }

  private items(id: string): CartItem[] {
    const items = this.carts.get(id);
    if (!items) throw new NotFoundException('Cart not found');
    return items;
  }

  private toCart(id: string): Cart {
    const items = this.items(id);
    return {
      id,
      items,
      itemCount: items.reduce((n, i) => n + i.quantity, 0),
      ...calculateCartTotals(items),
      updatedAt: new Date().toISOString(),
    };
  }
}
