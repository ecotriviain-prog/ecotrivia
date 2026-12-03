import { RefObject, useEffect, useRef } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface Options {
  /** `field` = first input (forms); `first` = first focusable (menus); `panel` = the panel itself. */
  initialFocus?: 'field' | 'first' | 'panel';
}

/**
 * Shared dialog behaviour for Modal and Drawer while `open`: focus moves inside,
 * Tab is trapped, Esc calls onClose, the page behind can't scroll, and focus
 * returns to whatever opened it on close.
 */
export function useDialogFocus(
  panelRef: RefObject<HTMLElement | null>,
  open: boolean,
  onClose: (() => void) | undefined,
  { initialFocus = 'field' }: Options = {},
) {
  // A ref, so an inline onClose doesn't re-run the effect (which would steal focus while typing).
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    const t = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const target =
        initialFocus === 'panel'
          ? panel
          : (panel.querySelector<HTMLElement>(
              initialFocus === 'field' ? 'input:not([disabled]), textarea, select' : FOCUSABLE,
            ) ?? panel);
      target.focus({ preventScroll: true });
    }, 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current?.();
      if (e.key !== 'Tab' || !panelRef.current) return;
      const items = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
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
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, panelRef, initialFocus]);
}
