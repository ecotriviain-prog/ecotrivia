import {
  formatPrice,
  MEDIA_ACCEPTED_TYPES,
  RETURN_LIMITS as L,
  RETURN_REASONS,
  returnReason,
  UPI_ID_PATTERN,
  type MediaAsset,
  type OrderReturns,
  type ReturnReason,
  type ReturnRequest,
  type ReturnResolution,
} from '@ecotrivia/shared-utility';
import { FormEvent, useRef, useState } from 'react';
import { Button, FormError, Icon, IconButton, Input, Modal, QuantityInput, TextArea } from '@/components';
import { returnsApi } from '@/services';
import { shortDate } from '../../../../orderProgress';
import { Body, Choice, Choices, Foot, Head, Line, Lines, Money, Note, PhotoAdd, Photos, Section, Tag } from './ReturnDialog.style';

interface Props {
  orderId: string;
  info: OrderReturns;
  onSent: (request: ReturnRequest) => void;
  onClose: () => void;
}

/**
 * "Return or report a problem": pick the items (and how many), why, replacement or refund for plants,
 * photos, a few words; see what comes back; send. Plants and other items go in separate requests.
 */
export function ReturnDialog({ orderId, info, onSent, onClose }: Props) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [reason, setReason] = useState<ReturnReason>();
  const [resolution, setResolution] = useState<ReturnResolution>('REPLACEMENT');
  const [details, setDetails] = useState('');
  const [upi, setUpi] = useState('');
  const [photos, setPhotos] = useState<MediaAsset[]>([]);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const fileRef = useRef<HTMLInputElement>(null);
  /** Uploaded in this sitting: dropped again if the form is closed without sending. */
  const fresh = useRef(new Set<string>());

  const chosen = info.lines.filter((l) => picked[l.lineNo]);
  const plants = chosen.some((l) => l.isPlant);
  const others = chosen.some((l) => !l.isPlant);
  const mixed = plants && others;
  const reasons = RETURN_REASONS.filter((r) => (!plants || r.plants) && (!others || r.others));
  const why = reason && reasons.some((r) => r.id === reason) ? returnReason(reason) : undefined;
  const plantsOnly = plants && !others;
  const outcome: ReturnResolution = plantsOnly ? resolution : 'REFUND';

  const itemsTotal = chosen.reduce((sum, l) => sum + l.unitPrice * picked[l.lineNo], 0);
  const fee = why?.fee ? Math.min(info.returnFee, itemsTotal) : 0;
  /** Cash on delivery: the refund goes to a UPI ID the customer gives. */
  const askUpi = !!why && outcome === 'REFUND' && !info.paidOnline;

  const toggle = (lineNo: number, on: boolean) =>
    setPicked((p) => {
      const next = { ...p };
      if (on) next[lineNo] = 1;
      else delete next[lineNo];
      return next;
    });

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(undefined);
    setUploading(true);
    try {
      for (const f of [...files].slice(0, L.photosMax - photos.length)) {
        const asset = await returnsApi.uploadPhoto(f);
        fresh.current.add(asset.id);
        setPhotos((p) => [...p, asset]);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const removePhoto = (id: string) => {
    setPhotos((p) => p.filter((x) => x.id !== id));
    if (fresh.current.delete(id)) void returnsApi.discardPhoto(id).catch(() => undefined);
  };

  const close = () => {
    for (const id of fresh.current) void returnsApi.discardPhoto(id).catch(() => undefined);
    onClose();
  };

  const problem = !chosen.length
    ? 'Choose the items this is about.'
    : mixed
      ? 'Plants and other items need separate requests. Choose one kind for now.'
      : !why
        ? 'Choose what went wrong.'
        : why.photos && !photos.length
          ? 'Please add at least one photo of the problem.'
          : askUpi && !UPI_ID_PATTERN.test(upi.trim())
            ? upi.trim()
              ? 'That doesn’t look like a UPI ID. It looks like name@bank.'
              : 'Tell us the UPI ID to send your refund to.'
            : undefined;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (problem || !why) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      const request = await returnsApi.create(orderId, {
        reason: why.id,
        resolution: outcome,
        details: details.trim() || undefined,
        items: chosen.map((l) => ({ lineNo: l.lineNo, quantity: picked[l.lineNo] })),
        photoIds: photos.map((p) => p.id),
        ...(askUpi && { refundUpi: upi.trim() }),
      });
      fresh.current.clear();
      onSent(request);
      onClose();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={busy ? undefined : close} labelledBy="return-title" size="md">
      <form onSubmit={submit} noValidate>
        <Head>
          <h2 id="return-title">Return or report a problem</h2>
          <p>Order #{orderId}</p>
        </Head>
        <Body>
          <Section>
            <legend>Which items?</legend>
            <Lines>
              {info.lines.map((l) => {
                const on = !!picked[l.lineNo];
                return (
                  <Line key={l.lineNo} $on={on} $off={!l.available}>
                    <label>
                      <input type="checkbox" checked={on} disabled={!l.available} onChange={(e) => toggle(l.lineNo, e.target.checked)} />
                      {l.imageUrl ? <img src={l.imageUrl} alt="" width={48} height={48} /> : <span aria-hidden><Icon name="sprout" size={20} /></span>}
                      <span>
                        <strong>{l.name}</strong>
                        <small>
                          {[l.variantName, `${formatPrice(l.unitPrice)} each`].filter(Boolean).join(' · ')}
                          {l.isPlant && <Tag>Plant</Tag>}
                        </small>
                        <small>{l.available ? l.until && `${l.isPlant ? 'Report by' : 'Return by'} ${shortDate(l.until)}` : l.why}</small>
                      </span>
                    </label>
                    {on && l.available > 1 && (
                      <QuantityInput compact value={picked[l.lineNo]} max={l.available} itemName={l.name}
                        onChange={(q) => setPicked((p) => ({ ...p, [l.lineNo]: q }))} />
                    )}
                  </Line>
                );
              })}
            </Lines>
          </Section>

          {chosen.length > 0 && !mixed && (
            <Section>
              <legend>What went wrong?</legend>
              <Choices>
                {reasons.map((r) => (
                  <Choice key={r.id} $on={reason === r.id}>
                    <input type="radio" name="return-reason" checked={reason === r.id} onChange={() => setReason(r.id)} />
                    {r.label}
                  </Choice>
                ))}
              </Choices>
              {plantsOnly && <Note>Live plants aren’t sent back. Tell us if one arrived damaged, dead or wrong, with a photo.</Note>}
            </Section>
          )}

          {plantsOnly && why && (
            <Section>
              <legend>What would you like?</legend>
              <Choices>
                <Choice $on={resolution === 'REPLACEMENT'}>
                  <input type="radio" name="return-outcome" checked={resolution === 'REPLACEMENT'} onChange={() => setResolution('REPLACEMENT')} />
                  A replacement plant
                </Choice>
                <Choice $on={resolution === 'REFUND'}>
                  <input type="radio" name="return-outcome" checked={resolution === 'REFUND'} onChange={() => setResolution('REFUND')} />
                  My money back
                </Choice>
              </Choices>
            </Section>
          )}

          {why && (
            <>
              <Section>
                <legend>Photos {why.photos ? <small>(at least one, up to {L.photosMax})</small> : <small>(optional, up to {L.photosMax})</small>}</legend>
                <Photos>
                  {photos.map((p, i) => (
                    <li key={p.id}>
                      <img src={p.variants[0]?.url} alt={`Your photo ${i + 1}`} />
                      <IconButton icon="close" size="sm" aria-label={`Remove photo ${i + 1}`} onClick={() => removePhoto(p.id)} disabled={busy} />
                    </li>
                  ))}
                  {photos.length < L.photosMax && (
                    <li>
                      <PhotoAdd>
                        <input ref={fileRef} type="file" accept={MEDIA_ACCEPTED_TYPES.join(',')} multiple
                          onChange={(e) => addFiles(e.target.files)} disabled={uploading || busy} aria-label="Add photos" />
                        <Icon name="image" size={22} />
                        <small>{uploading ? 'Uploading…' : 'Add photo'}</small>
                      </PhotoAdd>
                    </li>
                  )}
                </Photos>
                {why.photos && <Note>Show the problem clearly, and the box if it was damaged in delivery.</Note>}
              </Section>
              <Section as="label">
                <legend>Anything else? <small>(optional)</small></legend>
                <TextArea rows={2} maxLength={L.detailsMax} value={details} onChange={(e) => setDetails(e.target.value)}
                  placeholder="Tell us what happened" />
              </Section>

              {askUpi && (
                <Section as="label">
                  <legend>UPI ID for your refund</legend>
                  <Input value={upi} onChange={(e) => { setUpi(e.target.value); setError(undefined); }} maxLength={L.upiMax} placeholder="yourname@okhdfcbank"
                    autoComplete="off" autoCapitalize="none" spellCheck={false} inputMode="email" />
                  <Note>You paid cash on delivery, so we send the refund to this UPI ID. Find it in your UPI app’s profile.</Note>
                </Section>
              )}

              <Money>
                <Icon name={outcome === 'REPLACEMENT' ? 'sprout' : 'returns'} size={18} />
                <span>
                  {outcome === 'REPLACEMENT' ? (
                    <><strong>We’ll send a replacement</strong> at no cost once we’ve seen your photos.</>
                  ) : (
                    <>
                      <strong>Refund {formatPrice(itemsTotal - fee)}</strong>
                      {fee > 0 && <> ({formatPrice(itemsTotal)} less the {formatPrice(fee)} return fee)</>} {info.paidOnline ? 'to the account you paid from' : 'to your UPI ID'}, once approved
                      {plantsOnly ? '.' : ' and the items are back with us.'}
                    </>
                  )}
                  {!plantsOnly && ' Keep the items unused and in their original packing: we’ll tell you how to send them back.'}
                </span>
              </Money>
            </>
          )}
          {error && <FormError role="alert"><Icon name="alert" size={18} /> {error}</FormError>}
        </Body>
        <Foot>
          <Button type="button" variant="ghost" onClick={close} disabled={busy}>Cancel</Button>
          <Button type="submit" disabled={busy || uploading}>{busy ? 'Sending…' : 'Send request'}</Button>
        </Foot>
      </form>
    </Modal>
  );
}
