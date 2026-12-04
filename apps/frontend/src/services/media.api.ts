import type { MediaAsset, MediaKind } from '@ecotrivia/shared-utility';
import { http } from './http';

export const adminMediaApi = {
  /** Uploads one image; the server checks, crops and resizes it. */
  upload: (file: File, kind: MediaKind) => {
    const form = new FormData();
    form.append('kind', kind);
    form.append('file', file);
    return http<MediaAsset>('/admin/media', 'POST', form);
  },
  /** Drops an upload that was never saved (banner or product). */
  discard: (id: string) => http<void>(`/admin/media/${id}`, 'DELETE'),
};
