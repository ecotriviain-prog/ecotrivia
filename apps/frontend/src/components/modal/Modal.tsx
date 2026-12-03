import { ReactNode, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { IconButton } from '../icon-button';
import { Backdrop, CloseSlot, Panel } from './Modal.style';

export type ModalSize = 'sm' | 'md' | 'lg';

interface Props {
  open: boolean;
  /** Omit to make the modal non-dismissible (no ✕, Esc or backdrop click). */
  onClose?: () => void;
  /** Accessible name; rendered by the caller inside the content. */
  labelledBy?: string;
  size?: ModalSize;
  /** Extra backdrop treatment, e.g. the admin login's full-screen brand backdrop. */
  backdrop?: 'dim' | 'brand';
  children: ReactNode;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/** Accessible dialog: portal, focus trap, Esc to close, body scroll lock, focus restored on close. */
export function Modal({ open, onClose, labelledBy, size = 'md', backdrop = 'dim', children }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const fallbackId = useId();
  // Kept in a ref so an inline onClose doesn't re-run the effect (which would steal focus while typing).
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    // Focus the first field (or the panel) once the content has rendered.
    const t = window.setTimeout(() => {
      const panel = panelRef.current;
      const first = panel?.querySelector<HTMLElement>('input:not([disabled]), textarea, select') ?? panel;
      first?.focus();
    }, 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current?.();
      if (e.key !== 'Tab' || !panelRef.current) return;
      const items = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const [first, last] = [items[0], items[items.length - 1]];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);

    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <Backdrop $variant={backdrop} onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <Panel
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy ?? fallbackId}
        tabIndex={-1}
        $size={size}
      >
        {onClose && (
          <CloseSlot>
            <IconButton icon="close" aria-label="Close" size="sm" onClick={onClose} />
          </CloseSlot>
        )}
        {children}
      </Panel>
    </Backdrop>,
    document.body,
  );
}
