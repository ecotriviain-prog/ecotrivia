import { formatPrice, type NavMenuNode, type Product } from '@ecotrivia/shared-utility';
import { FormEvent, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import { PATHS } from '@/router/paths';
import { productsApi } from '@/services';
import { Icon } from '../icon';
import { IconButton } from '../icon-button';
import { MenuLink } from '../main-menu';
import { ProductImage } from '../product-image';
import { SearchInput } from '../search-input';
import {
  Backdrop,
  Body,
  Chip,
  Chips,
  Field,
  Hint,
  Panel,
  Result,
  ResultMeta,
  Results,
  SeeAll,
  SectionTitle,
} from './SearchPanel.style';

const MIN_CHARS = 2;
const DEBOUNCE_MS = 250;
const MAX_RESULTS = 6;

interface Props {
  open: boolean;
  onClose: () => void;
  /** The search already in the address bar, to start from. */
  initialTerm?: string;
  /** Top-level menu entries, offered as "Browse" shortcuts before anything is typed. */
  browse?: NavMenuNode[];
}

/** Phone search: drops over the page from the top, shows matching products as you type. */
export function SearchPanel({ open, onClose, initialTerm = '', browse }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const navigate = useNavigate();
  const [term, setTerm] = useState(initialTerm);
  const [results, setResults] = useState<Product[] | null>(null);
  const [loading, setLoading] = useState(false);
  useDialogFocus(panelRef, open, onClose, { initialFocus: 'field' });

  // Start from the current search each time it opens.
  useEffect(() => {
    if (open) setTerm(initialTerm);
  }, [open, initialTerm]);

  const query = term.trim();
  useEffect(() => {
    if (!open || query.length < MIN_CHARS) {
      setResults(null);
      setLoading(false);
      return;
    }
    let stale = false;
    setLoading(true);
    const timer = setTimeout(() => {
      productsApi
        .list({ search: query, pageSize: MAX_RESULTS })
        .then((page) => !stale && setResults(page.items))
        .catch(() => !stale && setResults([]))
        .finally(() => !stale && setLoading(false));
    }, DEBOUNCE_MS);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [open, query]);

  const seeAllHref = `${PATHS.shop}?search=${encodeURIComponent(query)}`;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigate(query ? seeAllHref : PATHS.shop);
    onClose();
  };

  const browseLinks = browse?.filter((n) => n.href) ?? [];

  return createPortal(
    <Backdrop $open={open} onMouseDown={(e) => e.target === e.currentTarget && onClose()} aria-hidden={!open}>
      <Panel ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={titleId} $open={open}>
        <h2 id={titleId} className="visually-hidden">Search</h2>
        <Field role="search" onSubmit={submit}>
          <SearchInput
            name="search"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search plants, pots, seeds…"
            aria-label="Search products"
            autoComplete="off"
            enterKeyHint="search"
          />
          <IconButton icon="close" aria-label="Close search" onClick={onClose} />
        </Field>

        <Body>
          {query.length < MIN_CHARS ? (
            browseLinks.length > 0 && (
              <>
                <SectionTitle>Browse</SectionTitle>
                <Chips>
                  {browseLinks.map((n) => (
                    <Chip key={n.id} as={MenuLink} href={n.href!} onClick={onClose}>
                      {n.emoji && <span aria-hidden>{n.emoji}</span>}
                      {n.label}
                    </Chip>
                  ))}
                </Chips>
              </>
            )
          ) : results === null || (loading && !results.length) ? (
            <Hint aria-live="polite">Searching…</Hint>
          ) : results.length === 0 ? (
            <Hint aria-live="polite">No products match “{query}”.</Hint>
          ) : (
            <>
              <SectionTitle aria-live="polite">Products</SectionTitle>
              <Results>
                {results.map((p) => (
                  <li key={p.id}>
                    <Result as={Link} to={PATHS.product(p.slug)} onClick={onClose}>
                      <ProductImage photo={p.photos[0]} sizes="56px" alt="" />
                      <ResultMeta>
                        <strong>{p.name}</strong>
                        <span>
                          {p.maxPrice > p.price && 'from '}
                          {formatPrice(p.price)}
                        </span>
                      </ResultMeta>
                    </Result>
                  </li>
                ))}
              </Results>
              <SeeAll as={Link} to={seeAllHref} onClick={onClose}>
                See all results for “{query}”
                <Icon name="arrowRight" size={18} />
              </SeeAll>
            </>
          )}
        </Body>
      </Panel>
    </Backdrop>,
    document.body,
  );
}
