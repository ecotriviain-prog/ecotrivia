export interface CartItem {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  /** Set when the product has options, e.g. "Medium". */
  variantName?: string;
  sku?: string;
  unitPrice: number;
  compareAtPrice?: number;
  quantity: number;
  /** Units left; undefined on order lines. */
  stock?: number;
  /** Small square photo. */
  imageUrl?: string;
}

export interface CartTotals {
  subtotal: number;
  shipping: number;
  total: number;
  /** Items worth this much ship free (from store settings); absent when there's no such offer. */
  freeDeliveryOver?: number;
}

export interface Cart extends CartTotals {
  id: string;
  items: CartItem[];
  itemCount: number;
  updatedAt: string;
}
