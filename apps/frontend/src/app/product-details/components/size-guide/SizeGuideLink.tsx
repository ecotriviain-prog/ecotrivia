import type { SizeGuide } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { Icon, Modal, SizeGuideTable } from '@/components';
import { Link, Sheet, Title } from './SizeGuideLink.style';

interface Props {
  guide: SizeGuide;
  /** The chosen size (e.g. "Medium"): its row is highlighted. */
  current?: string;
}

/** "Size guide" link that opens the product's chart in a dialog (a bottom sheet on phones). */
export function SizeGuideLink({ guide, current }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Link type="button" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Icon name="ruler" size={18} /> Size guide
      </Link>
      <Modal open={open} onClose={() => setOpen(false)} labelledBy="size-guide-title" size="lg">
        <Sheet>
          <Title id="size-guide-title">{guide.name}</Title>
          <SizeGuideTable guide={guide} current={current} caption={guide.name} />
        </Sheet>
      </Modal>
    </>
  );
}
