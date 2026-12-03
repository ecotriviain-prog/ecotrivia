import type { AdminAnnouncement, Announcement, AnnouncementInput } from '@ecotrivia/shared-utility';
import { http } from './http';

/** Storefront: only what is live right now (served from the `semantic.active_announcements` view). */
export const announcementsApi = {
  listActive: () => http<Announcement[]>('/announcements'),
};

/** Admin: every announcement, including off / scheduled / expired. Requires an ADMIN token. */
export const adminAnnouncementsApi = {
  list: () => http<AdminAnnouncement[]>('/admin/announcements'),
  create: (input: AnnouncementInput) => http<AdminAnnouncement>('/admin/announcements', 'POST', input),
  update: (id: string, input: Partial<AnnouncementInput>) =>
    http<AdminAnnouncement>(`/admin/announcements/${id}`, 'PATCH', input),
  remove: (id: string) => http<void>(`/admin/announcements/${id}`, 'DELETE'),
  reorder: (ids: string[]) => http<AdminAnnouncement[]>('/admin/announcements/order', 'PUT', { ids }),
};
