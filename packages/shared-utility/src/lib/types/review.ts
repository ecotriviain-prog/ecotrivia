import type { MediaVariant } from './media';
import type { Paginated } from './api';

export type ReviewStatus = 'PUBLISHED' | 'HIDDEN';
export type ReviewSort = 'recent' | 'highest' | 'lowest' | 'photos';
export const REVIEW_SORTS: ReviewSort[] = ['recent', 'highest', 'lowest', 'photos'];
export const REVIEW_SORT_LABEL: Record<ReviewSort, string> = {
  recent: 'Most recent',
  highest: 'Highest rating',
  lowest: 'Lowest rating',
  photos: 'With photos',
};

export const REVIEW_LIMITS = {
  titleMax: 80,
  bodyMin: 10,
  bodyMax: 2000,
  maxPhotos: 3,
  pageSize: 5,
} as const;

/** Star summary of a product's published reviews. */
export interface RatingSummary {
  average: number;
  count: number;
  /** How many reviews gave 5, 4, 3, 2 and 1 stars (in that order). */
  stars: [number, number, number, number, number];
  photoCount: number;
}

export interface ReviewPhoto {
  id: string;
  /** Smallest first. */
  variants: MediaVariant[];
}

/** A review as shoppers see it. Every review is from a customer who received the product. */
export interface Review {
  id: string;
  rating: number;
  title?: string;
  body: string;
  authorName: string;
  /** ISO date-time. */
  createdAt: string;
  photos: ReviewPhoto[];
}

export interface ProductReviews extends Paginated<Review> {
  summary?: RatingSummary;
}

/** What the signed-in customer may do on a product page. */
export interface MyReviewState {
  /** They received this product in a delivered order. */
  canReview: boolean;
  /** Their own review, if written (also when hidden by the team). */
  review?: Review & { status: ReviewStatus };
}

export interface ReviewInput {
  rating: number;
  title?: string | null;
  body: string;
  /** Uploaded review photos (POST /reviews/photos), in order. */
  photoIds: string[];
}

export interface AdminReview extends Review {
  status: ReviewStatus;
  product: { id: string; name: string; slug: string };
  customerEmail: string;
}

/** "Asha Kumar" → "Asha K."; a single name stays as is. */
export function reviewAuthorName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'Customer';
  const first = parts[0].slice(0, 40);
  return parts.length > 1 ? `${first} ${parts[parts.length - 1][0].toUpperCase()}.` : first;
}
