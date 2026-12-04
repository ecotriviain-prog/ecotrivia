import {
  MyReviewState, ProductDetail, RatingSummary, Review, REVIEW_SORT_LABEL, REVIEW_SORTS, ReviewSort,
} from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, FormError, Modal, Select } from '@/components';
import { useAuth, useAuthModal } from '@/context';
import { reviewsApi } from '@/services';
import { ReviewCard } from './ReviewCard';
import { ReviewForm } from './ReviewForm';
import { Bars, Big, Empty, Head, List, More, Note, Section, Summary, Tools } from './ReviewsSection.style';
import { Stars } from './Stars';

/**
 * "Ratings & reviews": the star summary, then the reviews a page at a time.
 * Only customers who received the product can write one (one each, editable).
 */
export function ReviewsSection({ product }: { product: ProductDetail }) {
  const { user } = useAuth();
  const { openAuth } = useAuthModal();
  const [summary, setSummary] = useState<RatingSummary | undefined>(product.ratingSummary);
  const [sort, setSort] = useState<ReviewSort>('recent');
  const [items, setItems] = useState<Review[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [mine, setMine] = useState<MyReviewState>();
  const [formOpen, setFormOpen] = useState(false);
  const [notAllowed, setNotAllowed] = useState(false);

  const load = useCallback(async (nextSort: ReviewSort, nextPage: number) => {
    setLoading(true);
    setError(undefined);
    try {
      const r = await reviewsApi.list(product.slug, nextSort, nextPage);
      setItems((prev) => (nextPage === 1 ? r.items : [...prev, ...r.items]));
      setTotal(r.total);
      setPage(nextPage);
      setSummary(r.summary);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [product.slug]);

  useEffect(() => { void load(sort, 1); }, [load, sort]);

  // Signed in: may they review, and have they already?
  useEffect(() => {
    if (!user) return setMine(undefined);
    let live = true;
    reviewsApi.mine(product.slug).then((m) => live && setMine(m)).catch(() => live && setMine(undefined));
    return () => { live = false; };
  }, [user, product.slug]);

  // From "Review …" in My orders (?review=1): open the form once we know they may write.
  const [params, setParams] = useSearchParams();
  const asked = useRef(params.get('review') === '1');
  useEffect(() => {
    if (!asked.current || !mine) return;
    asked.current = false;
    setParams((p) => { p.delete('review'); return p; }, { replace: true, preventScrollReset: true });
    if (mine.review || mine.canReview) setFormOpen(true);
    else setNotAllowed(true);
  }, [mine, setParams]);

  const write = () => {
    if (!user) return openAuth('login');
    if (mine?.review || mine?.canReview) setFormOpen(true);
    else setNotAllowed(true);
  };

  const saved = (next?: MyReviewState) => {
    setFormOpen(false);
    setMine(next ?? { canReview: true });
    void load(sort, 1);
  };

  const count = summary?.count ?? 0;
  const writeLabel = mine?.review ? 'Edit your review' : 'Write a review';

  return (
    <Section id="reviews" aria-labelledby="reviews-title">
      <Head>
        <h2 id="reviews-title">Ratings &amp; reviews</h2>
      </Head>

      {summary && count > 0 ? (
        <Summary>
          <Big>
            <strong>{summary.average.toFixed(1)}</strong>
            <Stars value={summary.average} size={20} />
            <span>Based on {count} {count === 1 ? 'review' : 'reviews'}</span>
          </Big>
          <Bars aria-label="Reviews by stars">
            {summary.stars.map((n, i) => (
              <li key={i} aria-label={`${5 - i} stars: ${n} ${n === 1 ? 'review' : 'reviews'}`}>
                <span aria-hidden>{5 - i} ★</span>
                <i aria-hidden><b style={{ width: `${(n / count) * 100}%` }} /></i>
                <span aria-hidden>{n}</span>
              </li>
            ))}
          </Bars>
          <Button onClick={write}>{writeLabel}</Button>
        </Summary>
      ) : (
        <Empty>
          <p>No reviews yet. Bought this? Tell other plant lovers how it went.</p>
          <Button onClick={write}>{writeLabel}</Button>
        </Empty>
      )}

      {mine?.review?.status === 'HIDDEN' && (
        <FormError role="status">Our team has hidden your review from the store. You can edit it or delete it.</FormError>
      )}

      {count > 0 && (
        <>
          <Tools>
            <span>{total} {sort === 'photos' ? 'with photos' : total === 1 ? 'review' : 'reviews'}</span>
            <Select value={sort} onChange={(e) => setSort(e.target.value as ReviewSort)} aria-label="Sort reviews">
              {REVIEW_SORTS.filter((s) => s !== 'photos' || (summary?.photoCount ?? 0) > 0).map((s) => (
                <option key={s} value={s}>{REVIEW_SORT_LABEL[s]}</option>
              ))}
            </Select>
          </Tools>
          <List>
            {items.map((r) => <li key={r.id}><ReviewCard review={r} /></li>)}
          </List>
          {error && <FormError role="alert">{error}</FormError>}
          {items.length < total && (
            <More>
              <Button variant="outlined" onClick={() => load(sort, page + 1)} disabled={loading}>
                {loading ? 'Loading…' : 'Show more reviews'}
              </Button>
            </More>
          )}
        </>
      )}

      {formOpen && (
        <ReviewForm
          slug={product.slug}
          productName={product.name}
          current={mine?.review}
          onClose={() => setFormOpen(false)}
          onSaved={saved}
        />
      )}

      <Modal open={notAllowed} onClose={() => setNotAllowed(false)} size="sm" labelledBy="review-wait-title">
        <Note>
          <h2 id="review-wait-title">Reviews come from buyers</h2>
          <p>Only customers who received this product can review it, so every review here is real. Once your order with it is delivered, come back and tell us how it went.</p>
          <Button onClick={() => setNotAllowed(false)}>OK</Button>
        </Note>
      </Modal>
    </Section>
  );
}
