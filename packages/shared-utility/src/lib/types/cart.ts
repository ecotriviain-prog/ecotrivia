export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  unitPrice: number;
  quantity: number;
  imageUrl?: string;
}

export interface CartTotals {
  subtotal: number;
  shipping: number;
  total: number;
}

export interface Cart extends CartTotals {
  id: string;
  items: CartItem[];
  itemCount: number;
  updatedAt: string;
}
