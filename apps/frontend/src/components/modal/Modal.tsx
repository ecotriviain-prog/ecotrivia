import { ReactNode, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useDialogFocus } from '@/hooks/useDialogFocus';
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

/** Accessible dialog: portal, focus trap, Esc to close, body scroll lock, focus restored on close. */
export function Modal({ open, onClose, labelledBy, size = 'md', backdrop = 'dim', children }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const fallbackId = useId();
  useDialogFocus(panelRef, open, onClose);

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
