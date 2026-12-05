import { MEDIA_ACCEPTED_TYPES, MEDIA_SPECS, MediaAsset, PRODUCT_LIMITS } from '@ecotrivia/shared-utility';
import { DragEvent, useRef, useState } from 'react';
import { Icon, IconButton } from '@/components';
import { adminMediaApi } from '@/services';
import { precheckImage } from '../../../shared/imageCheck';
import { AddButton, AddTile, AltInput, CreditLine, Grid, MainTag, Messages, PhotoNumber, Rules, Square, Tile, Tools } from './PhotoManager.style';

export interface PhotoDraft {
  image: MediaAsset;
  alt: string;
}

interface Props {
  photos: PhotoDraft[];
  onChange: (photos: PhotoDraft[]) => void;
  /** Each finished upload, so the form can delete it if it is never saved. */
  onUploaded: (asset: MediaAsset) => void;
  /** A photo taken off the list (the form decides whether its files can go). */
  onRemoved: (asset: MediaAsset) => void;
  /** Alt text new photos start with, usually the product name. */
  defaultAlt: string;
  /** Show empty alt texts as errors (after a save attempt). */
  showErrors?: boolean;
  disabled?: boolean;
}

const SPEC = MEDIA_SPECS.product;

/**
 * Square product photos: upload several at once (click or drop), drag to reorder (first = main photo),
 * alt text under each. Up to PRODUCT_LIMITS.maxImages.
 */
export function PhotoManager({ photos, onChange, onUploaded, onRemoved, defaultAlt, showErrors, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<{ done: number; total: number }>();
  const [fileDrag, setFileDrag] = useState(false);
  const [dragIndex, setDragIndex] = useState<number>();
  const [overIndex, setOverIndex] = useState<number>();
  const [messages, setMessages] = useState<{ tone: 'error' | 'info'; text: string }[]>([]);
  // Uploads finish one by one; keep the latest list so each addition builds on the previous one.
  const latest = useRef(photos);
  latest.current = photos;

  const room = PRODUCT_LIMITS.maxImages - photos.length;

  const upload = async (files: File[]) => {
    if (!files.length || uploading || disabled) return;
    const out: typeof messages = [];
    if (files.length > room) {
      out.push({ tone: 'error', text: `Only ${PRODUCT_LIMITS.maxImages} photos per product: the first ${room} were added.` });
      files = files.slice(0, Math.max(0, room));
    }
    setMessages(out);
    setUploading({ done: 0, total: files.length });
    for (const [i, file] of files.entries()) {
      const check = await precheckImage(file, 'product');
      if (check.error) {
        out.push({ tone: 'error', text: check.error });
      } else {
        try {
          const asset = await adminMediaApi.upload(file, 'product');
          onUploaded(asset);
          const next = [...latest.current, { image: asset, alt: defaultAlt.trim() }];
          latest.current = next;
          onChange(next);
          if (check.note) out.push({ tone: 'info', text: check.note });
        } catch (err) {
          out.push({ tone: 'error', text: `${file.name}: ${(err as Error).message}` });
        }
      }
      setUploading({ done: i + 1, total: files.length });
      setMessages([...out]);
    }
    setUploading(undefined);
    if (inputRef.current) inputRef.current.value = '';
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= photos.length || from === to) return;
    const next = [...photos];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  const remove = (index: number) => {
    onRemoved(photos[index].image);
    onChange(photos.filter((_, i) => i !== index));
  };

  const setAlt = (index: number, alt: string) => onChange(photos.map((p, i) => (i === index ? { ...p, alt } : p)));

  // One drop handler for both: files from the computer, or a tile being moved.
  const isFileDrag = (e: DragEvent) => Array.from(e.dataTransfer.types).includes('Files');
  const onDropAt = (e: DragEvent, index?: number) => {
    e.preventDefault();
    setFileDrag(false);
    setOverIndex(undefined);
    if (isFileDrag(e)) return upload(Array.from(e.dataTransfer.files));
    if (dragIndex !== undefined && index !== undefined) move(dragIndex, index);
    setDragIndex(undefined);
  };

  const busy = !!uploading || !!disabled;

  return (
    <div>
      <Grid
        onDragOver={(e) => { if (isFileDrag(e)) { e.preventDefault(); setFileDrag(true); } }}
        onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFileDrag(false); }}
        onDrop={(e) => onDropAt(e)}
      >
        {photos.map((p, i) => {
          const preview = p.image.variants[0];
          const altId = `photo-alt-${p.image.id}`;
          const altBad = !!showErrors && p.alt.trim().length < PRODUCT_LIMITS.altMin;
          return (
            <Tile
              key={p.image.id}
              $dragging={dragIndex === i}
              $over={overIndex === i && dragIndex !== i}
              onDragOver={(e) => { if (dragIndex !== undefined) { e.preventDefault(); setOverIndex(i); } }}
              onDrop={(e) => { e.stopPropagation(); onDropAt(e, i); }}
            >
              <Square
                draggable={!busy}
                onDragStart={(e) => { setDragIndex(i); e.dataTransfer.effectAllowed = 'move'; }}
                onDragEnd={() => { setDragIndex(undefined); setOverIndex(undefined); }}
                title="Drag to change the order"
              >
                <img src={preview?.url} alt="" />
                {i === 0 ? <MainTag>Main photo</MainTag> : <PhotoNumber>{i + 1}</PhotoNumber>}
                <Tools>
                  <div>
                    <IconButton icon="chevronLeft" size="sm" aria-label={`Move photo ${i + 1} earlier`} disabled={busy || i === 0} onClick={() => move(i, i - 1)} />
                    <IconButton icon="chevronRight" size="sm" aria-label={`Move photo ${i + 1} later`} disabled={busy || i === photos.length - 1} onClick={() => move(i, i + 1)} />
                  </div>
                  <IconButton icon="trash" size="sm" aria-label={`Remove photo ${i + 1}`} disabled={busy} onClick={() => remove(i)} />
                </Tools>
              </Square>
              <AltInput
                id={altId}
                aria-label={`Describe photo ${i + 1} (for screen readers and search)`}
                value={p.alt}
                onChange={(e) => setAlt(i, e.target.value)}
                placeholder="Describe the photo"
                maxLength={PRODUCT_LIMITS.altMax}
                aria-invalid={altBad}
                disabled={disabled}
              />
              {p.image.credit && (
                <CreditLine title="Shown under the photo on the store, as its licence requires">
                  Photo: <a href={p.image.credit.sourceUrl} target="_blank" rel="noopener noreferrer">{p.image.credit.author}</a> · {p.image.credit.license}
                </CreditLine>
              )}
            </Tile>
          );
        })}

        {room > 0 && (
          <AddTile>
            <AddButton type="button" $drag={fileDrag} onClick={() => inputRef.current?.click()} disabled={busy}>
              <Icon name="upload" size={26} />
              {uploading ? (
                <strong role="status">Uploading {uploading.done + 1 > uploading.total ? uploading.total : uploading.done + 1} of {uploading.total}…</strong>
              ) : (
                <>
                  <strong>{photos.length ? 'Add more photos' : 'Add photos'}</strong>
                  <span>Click or drop · {room} left</span>
                </>
              )}
            </AddButton>
          </AddTile>
        )}
      </Grid>

      <Rules>
        Square photos, best <strong>{SPEC.idealWidth} × {SPEC.idealHeight} px</strong>, at least {SPEC.minWidth} × {SPEC.minHeight}.
        JPG, PNG or WebP, up to 10 MB each. Other shapes are trimmed from the centre. Drag to reorder: the first photo
        is the main one, the second shows when a shopper hovers the card.
      </Rules>
      {messages.length > 0 && (
        <Messages role="alert">
          {messages.map((m, i) => <li key={i} data-tone={m.tone}>{m.text}</li>)}
        </Messages>
      )}

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={MEDIA_ACCEPTED_TYPES.join(',')}
        hidden
        onChange={(e) => upload(Array.from(e.target.files ?? []))}
      />
    </div>
  );
}
