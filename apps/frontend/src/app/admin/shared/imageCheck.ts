import { MEDIA_ACCEPTED_TYPES, MEDIA_MAX_BYTES, MEDIA_SPECS, MediaKind } from '@ecotrivia/shared-utility';

/**
 * Checks a file in the browser before uploading, so obvious problems show instantly.
 * `error` = refuse it; `note` = it will be trimmed to shape. The server checks again either way.
 */
export async function precheckImage(file: File, kind: MediaKind): Promise<{ error?: string; note?: string }> {
  const spec = MEDIA_SPECS[kind];
  if (!MEDIA_ACCEPTED_TYPES.includes(file.type)) return { error: `${file.name}: use a JPG, PNG or WebP image.` };
  if (file.size > MEDIA_MAX_BYTES) {
    return { error: `${file.name} is ${(file.size / 1048576).toFixed(1)} MB. The limit is 10 MB.` };
  }
  try {
    const bmp = await createImageBitmap(file);
    const { width, height } = bmp;
    bmp.close();
    const crop = width / height > spec.ratio
      ? { w: Math.round(height * spec.ratio), h: height }
      : { w: width, h: Math.round(width / spec.ratio) };
    if (crop.w < spec.minWidth || crop.h < spec.minHeight) {
      return {
        error: `${file.name} is ${width} × ${height} px, too small. Use at least ${spec.minWidth} × ${spec.minHeight} px (best ${spec.idealWidth} × ${spec.idealHeight}).`,
      };
    }
    if (Math.abs(width / height - spec.ratio) / spec.ratio > 0.02) {
      return { note: `${file.name} is ${width} × ${height} px, so its edges were trimmed to ${spec.ratioLabel}. Check the preview.` };
    }
    return {};
  } catch {
    return {};
  }
}
