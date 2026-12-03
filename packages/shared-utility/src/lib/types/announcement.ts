/** One message in the storefront's scrolling announcement bar. */
export interface Announcement {
  id: string;
  message: string;
  emoji?: string;
  /** Internal path (`/shop?category=seeds-bulbs`) or full https:// URL. */
  linkUrl?: string;
}

/** LIVE = showing now · SCHEDULED = starts later · EXPIRED = window ended · OFF = switched off. */
export type AnnouncementStatus = 'LIVE' | 'SCHEDULED' | 'EXPIRED' | 'OFF';

/** Admin view of an announcement, with ordering and schedule. */
export interface AdminAnnouncement extends Announcement {
  sortOrder: number;
  isActive: boolean;
  startsAt?: string;
  endsAt?: string;
  status: AnnouncementStatus;
  createdAt: string;
  updatedAt: string;
}

/** Create / update payload. `null` clears an optional field. */
export interface AnnouncementInput {
  message: string;
  emoji?: string | null;
  linkUrl?: string | null;
  isActive?: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
}

export const ANNOUNCEMENT_MAX_LENGTH = 140;
