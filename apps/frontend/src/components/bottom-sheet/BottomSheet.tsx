import { ReactNode, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import { IconButton } from '../icon-button';
import { Backdrop, Body, Grip, Head, Panel } from './BottomSheet.style';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/** A panel that slides up from the bottom over a dimmed page: short phone choices such as Sort. */
export function BottomSheet({ open, onClose, title, children }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useDialogFocus(panelRef, open, onClose, { initialFocus: 'panel' });

  return createPortal(
    <Backdrop $open={open} onMouseDown={(e) => e.target === e.currentTarget && onClose()} aria-hidden={!open}>
      <Panel ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} $open={open}>
        <Grip aria-hidden />
        <Head>
          <h2 id={titleId}>{title}</h2>
          <IconButton icon="close" aria-label={`Close ${title.toLowerCase()}`} onClick={onClose} />
        </Head>
        <Body>{open && children}</Body>
      </Panel>
    </Backdrop>,
    document.body,
  );
}
