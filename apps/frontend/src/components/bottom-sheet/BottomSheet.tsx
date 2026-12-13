import { ReactNode, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import { IconButton } from '../icon-button';
import { Backdrop, Body, Foot, Grip, Head, Panel } from './BottomSheet.style';

interface Props {
  open: boolean;
  onClose: () => void;
  /** Heading, and the dialog's name when `header` replaces it. */
  title: string;
  /** Shown in place of the plain heading (e.g. a product name with a link). */
  header?: ReactNode;
  /** Pinned under the scrolling body (e.g. a Confirm button). */
  footer?: ReactNode;
  children: ReactNode;
}

/** A panel that slides up from the bottom over a dimmed page: short phone choices such as Sort. */
export function BottomSheet({ open, onClose, title, header, footer, children }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useDialogFocus(panelRef, open, onClose, { initialFocus: 'panel' });

  return createPortal(
    <Backdrop $open={open} onMouseDown={(e) => e.target === e.currentTarget && onClose()} aria-hidden={!open}>
      <Panel ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={header ? undefined : titleId} aria-label={header ? title : undefined} tabIndex={-1} $open={open}>
        <Grip aria-hidden />
        <Head>
          {header ?? <h2 id={titleId}>{title}</h2>}
          <IconButton icon="close" aria-label={`Close ${title.toLowerCase()}`} onClick={onClose} />
        </Head>
        <Body>{open && children}</Body>
        {open && footer && <Foot>{footer}</Foot>}
      </Panel>
    </Backdrop>,
    document.body,
  );
}
