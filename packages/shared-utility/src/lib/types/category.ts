export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  /** Emoji or icon key used by the UI until real artwork is added. */
  icon: string;
  /** Number of products in the category. */
  productCount?: number;
}
