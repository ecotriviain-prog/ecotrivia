import { ReactNode, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import { IconButton } from '../icon-button';
import { Backdrop, Body, Foot, Head, Panel } from './SideDrawer.style';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Small line under the title, e.g. "138 products". */
  subtitle?: ReactNode;
  /** Pinned at the bottom (e.g. Apply, or the cart total and Checkout). */
  footer?: ReactNode;
  /** Title centred (filters) or on the left (cart). */
  centered?: boolean;
  width?: number;
  children: ReactNode;
}

/** A panel that slides in from the right over a dimmed page: the filter drawer and the cart. */
export function SideDrawer({ open, onClose, title, subtitle, footer, centered = false, width = 450, children }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useDialogFocus(panelRef, open, onClose, { initialFocus: 'panel' });

  return createPortal(
    <Backdrop $open={open} onMouseDown={(e) => e.target === e.currentTarget && onClose()} aria-hidden={!open}>
      <Panel ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} $open={open} $width={width}>
        <Head $centered={centered}>
          <div>
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <IconButton icon="close" aria-label={`Close ${title.toLowerCase()}`} onClick={onClose} />
        </Head>
        <Body>{open && children}</Body>
        {footer && <Foot>{footer}</Foot>}
      </Panel>
    </Backdrop>,
    document.body,
  );
}
