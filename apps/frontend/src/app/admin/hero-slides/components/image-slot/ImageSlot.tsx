import { MEDIA_ACCEPTED_TYPES, MEDIA_MAX_BYTES, MEDIA_SPECS, MediaAsset, MediaKind } from '@ecotrivia/shared-utility';
import { DragEvent, useId, useRef, useState } from 'react';
import { Button, Icon } from '@/components';
import { adminMediaApi } from '@/services';
import { Bar, Busy, DropButton, Frame, Label, Note, Rules, Wrapper } from './ImageSlot.style';

interface Props {
  kind: MediaKind;
  value?: MediaAsset;
  /** Called with the stored (cropped + resized) image once the upload finishes. */
  onUploaded: (asset: MediaAsset) => void;
  disabled?: boolean;
}

/** Checks a file in the browser first, so obvious problems show instantly instead of after an upload. */
async function precheck(file: File, kind: MediaKind): Promise<{ error?: string; note?: string }> {
  const spec = MEDIA_SPECS[kind];
  if (!MEDIA_ACCEPTED_TYPES.includes(file.type)) return { error: 'Use a JPG, PNG or WebP image.' };
  if (file.size > MEDIA_MAX_BYTES) return { error: `This file is ${(file.size / 1048576).toFixed(1)} MB. The limit is 10 MB.` };
  try {
    const bmp = await createImageBitmap(file);
    const { width, height } = bmp;
    bmp.close();
    const crop = width / height > spec.ratio
      ? { w: Math.round(height * spec.ratio), h: height }
      : { w: width, h: Math.round(width / spec.ratio) };
    if (crop.w < spec.minWidth || crop.h < spec.minHeight) {
      return {
        error: `This image is ${width} × ${height} px, too small. Use at least ${spec.minWidth} × ${spec.minHeight} px (best ${spec.idealWidth} × ${spec.idealHeight}).`,
      };
    }
    if (Math.abs(width / height - spec.ratio) / spec.ratio > 0.02) {
      return { note: `This image is ${width} × ${height} px, so its edges were trimmed to ${spec.ratioLabel}. Check the preview.` };
    }
    return {};
  } catch {
    return {}; // the server checks again
  }
}

/** Upload box for one banner image, drawn in the banner's shape; shows the stored result. */
export function ImageSlot({ kind, value, onUploaded, disabled }: Props) {
  const spec = MEDIA_SPECS[kind];
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState<string>();
  const [note, setNote] = useState<string>();

  const handle = async (file?: File) => {
    if (!file || busy) return;
    setError(undefined);
    setNote(undefined);
    const check = await precheck(file, kind);
    if (check.error) return setError(check.error);
    setBusy(true);
    try {
      onUploaded(await adminMediaApi.upload(file, kind));
      setNote(check.note);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    if (!disabled) handle(e.dataTransfer.files[0]);
  };

  // Preview the second-largest size: sharp enough, light to load.
  const preview = value?.variants[Math.max(0, value.variants.length - 2)];
  const pick = () => inputRef.current?.click();

  return (
    <Wrapper>
      <Label>
        {spec.label}
        <small>{spec.ratioLabel}</small>
      </Label>

      <Frame
        $ratio={spec.ratio}
        $drag={drag}
        $filled={!!value}
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
      >
        {preview ? (
          <img src={preview.url} alt={`${spec.label} preview`} />
        ) : (
          <DropButton type="button" onClick={pick} disabled={busy || disabled} aria-describedby={hintId}>
            <Icon name="upload" size={28} />
            <strong>Choose or drop an image</strong>
            <span>{spec.idealWidth} × {spec.idealHeight} px</span>
          </DropButton>
        )}
        {busy && (
          <Busy role="status">
            <Icon name="upload" size={24} />
            Uploading and resizing…
          </Busy>
        )}
      </Frame>

      {value ? (
        <Bar>
          <span>Saved as {value.width} × {value.height} px (+ {value.variants.length - 1} smaller sizes)</span>
          <Button type="button" size="sm" variant="ghost" startIcon="image" onClick={pick} disabled={busy || disabled}>
            Replace
          </Button>
        </Bar>
      ) : (
        <Rules id={hintId}>
          <li>Best size <strong>{spec.idealWidth} × {spec.idealHeight} px</strong> ({spec.ratioLabel})</li>
          <li>At least {spec.minWidth} × {spec.minHeight} px · JPG, PNG or WebP · up to 10 MB</li>
          <li>Other shapes are trimmed from the centre</li>
        </Rules>
      )}
      {error && <Note $tone="error" role="alert">{error}</Note>}
      {note && !error && <Note $tone="info">{note}</Note>}

      <input
        ref={inputRef}
        type="file"
        accept={MEDIA_ACCEPTED_TYPES.join(',')}
        hidden
        onChange={(e) => handle(e.target.files?.[0])}
      />
    </Wrapper>
  );
}
