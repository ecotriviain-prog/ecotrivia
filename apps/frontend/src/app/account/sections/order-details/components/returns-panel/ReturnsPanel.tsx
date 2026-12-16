import type { OrderReturns, ReturnRequest } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { Button, Icon } from '@/components';
import { returnsApi } from '@/services';
import { shortDate } from '../../../../orderProgress';
import { ReturnCard } from '../return-card';
import { ReturnDialog } from '../return-dialog';
import { Head, List, Panel, Sent } from './ReturnsPanel.style';

/**
 * "Returns & problems" on a delivered order: until when each kind can be reported, the button to ask,
 * and the requests so far. Hidden when nothing can be asked and nothing was.
 */
export function ReturnsPanel({ orderId, autoOpen }: { orderId: string; autoOpen?: boolean }) {
  const [info, setInfo] = useState<OrderReturns>();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState<string>();

  useEffect(() => {
    let live = true;
    returnsApi.forOrder(orderId).then((i) => {
      if (!live) return;
      setInfo(i);
      if (autoOpen && i.lines.some((l) => l.available)) setOpen(true);
    }).catch(() => undefined);
    return () => {
      live = false;
    };
  }, [orderId, autoOpen]);

  if (!info) return null;
  const open_ = info.lines.filter((l) => l.available);
  if (!open_.length && !info.requests.length) return null;

  const plantBy = open_.filter((l) => l.isPlant).map((l) => l.until).sort()[0];
  const itemBy = open_.filter((l) => !l.isPlant).map((l) => l.until).sort()[0];

  const replace = (r: ReturnRequest) =>
    setInfo((i) => i && { ...i, requests: i.requests.map((x) => (x.id === r.id ? r : x)) });
  const refresh = (r: ReturnRequest) => {
    setSent(r.id);
    void returnsApi.forOrder(orderId).then(setInfo).catch(() => undefined);
  };

  return (
    <Panel id="returns" aria-labelledby="returns-title">
      <Head>
        <Icon name="returns" size={22} />
        <div>
          <h3 id="returns-title">Returns &amp; problems</h3>
          {open_.length > 0 ? (
            <p>
              {plantBy && <>Plant arrived damaged? Tell us by <strong>{shortDate(plantBy)}</strong>. </>}
              {itemBy && <>Other items can be returned until <strong>{shortDate(itemBy)}</strong>.</>}
            </p>
          ) : (
            <p>Your requests for this order.</p>
          )}
        </div>
        {open_.length > 0 && <Button variant="outlined" startIcon="returns" onClick={() => setOpen(true)}>Return or report a problem</Button>}
      </Head>
      {sent && (
        <Sent role="status"><Icon name="check" size={18} /> Request {sent} sent. We’ve emailed you a copy and will reply within 1–2 working days.</Sent>
      )}
      {info.requests.length > 0 && (
        <List>
          {info.requests.map((r) => <li key={r.id}><ReturnCard request={r} onChange={replace} /></li>)}
        </List>
      )}
      {open && <ReturnDialog orderId={orderId} info={info} onSent={refresh} onClose={() => setOpen(false)} />}
    </Panel>
  );
}
