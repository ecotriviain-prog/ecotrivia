import type { MediaAsset, MediaVariant } from './media';

/** A home-page banner as the storefront shows it. The text is part of the image. */
export interface HeroSlide {
  id: string;
  /** Describes the image (what its text says) for screen readers and search engines. */
  altText: string;
  /** Where clicking the banner goes: a path (/shop?category=pots) or https:// URL. */
  linkUrl?: string;
  /** Smallest first. */
  desktop: MediaVariant[];
  mobile: MediaVariant[];
}

export type HeroSlideStatus = 'LIVE' | 'SCHEDULED' | 'EXPIRED' | 'OFF';

export interface AdminHeroSlide {
  id: string;
  altText: string;
  linkUrl?: string;
  desktopImage: MediaAsset;
  mobileImage: MediaAsset;
  isActive: boolean;
  startsAt?: string;
  endsAt?: string;
  sortOrder: number;
  status: HeroSlideStatus;
  createdAt: string;
  updatedAt: string;
}

export interface HeroSlideInput {
  altText: string;
  linkUrl?: string | null;
  desktopImageId: string;
  mobileImageId: string;
  isActive?: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
}

export const HERO_ALT_MAX_LENGTH = 160;
