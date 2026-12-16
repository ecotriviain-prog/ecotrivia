import { formatPrice, returnReason, ReturnAction, ReturnRequest, returnSendsItemsBack } from '@ecotrivia/shared-utility';
import { Brand, C, Email, esc, heading, layout, panel, para, sectionTitle, button } from './layout';

/** Who asked, for the greeting and the team's line. */
export interface ReturnContact {
  orderId: string;
  name: string;
  email: string;
}

const first = (name: string) => name.trim().split(/\s+/)[0] || 'there';
const orderPage = (brand: Brand, orderId: string) => `${brand.site}/account/orders/${encodeURIComponent(orderId)}`;

function itemsList(r: ReturnRequest): string {
  const rows = r.items
    .map(
      (i) => `<tr>
        <td style="padding:6px 0;font-size:14px;color:${C.text}">${esc(i.name)}${i.variantName ? ` <span style="color:${C.muted}">· ${esc(i.variantName)}</span>` : ''}${i.isPlant ? ` <span style="color:${C.muted}">(plant)</span>` : ''}</td>
        <td style="padding:6px 0;font-size:14px;color:${C.text};text-align:right;white-space:nowrap">× ${i.quantity}</td>
      </tr>`,
    )
    .join('');
  return `${sectionTitle('Items')}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>`;
}

/** What the shopper gets back, in words. */
export function outcomeText(r: ReturnRequest): string {
  if (r.resolution === 'REPLACEMENT') return 'We’ll send a replacement at no cost.';
  const fee = r.fee > 0 ? ` (${formatPrice(r.itemsTotal)} less the ${formatPrice(r.fee)} return fee)` : '';
  return `Refund of ${formatPrice(r.refundAmount)}${fee}.`;
}

const textItems = (r: ReturnRequest) => r.items.map((i) => `- ${i.name}${i.variantName ? ` · ${i.variantName}` : ''} × ${i.quantity}`).join('\n');

/** To the shopper: we've got your request. */
export function returnRequested(brand: Brand, who: ReturnContact, r: ReturnRequest): Email {
  const plantsOnly = r.items.every((i) => i.isPlant);
  const next = plantsOnly
    ? 'We’ll look at your photos and reply within 1–2 working days. There’s no need to send the plant back.'
    : 'We’ll reply within 1–2 working days. Please keep the items unused and in their original packing; once we approve, we’ll tell you how to send them back.';
  return {
    subject: `Return request ${r.id} received · Order ${who.orderId} · EcoTrivia`,
    html: layout(brand, {
      preheader: `We’ve received your request about order ${who.orderId}.`,
      body: `
        ${heading('We’ve got your request')}
        ${para(`Hi ${esc(first(who.name))}, thanks for letting us know. Your request <strong>${esc(r.id)}</strong> about order ${esc(who.orderId)} is with our team.`)}
        ${panel(`<strong>${esc(returnReason(r.reason).label)}</strong><br>${esc(outcomeText(r))}`)}
        ${para(esc(next))}
        ${button('See your request', orderPage(brand, who.orderId))}
        ${itemsList(r)}`,
    }),
    text: `We've got your request ${r.id} about order ${who.orderId}.\n${returnReason(r.reason).label}. ${outcomeText(r)}\n${next}\n\n${textItems(r)}\n\n${orderPage(brand, who.orderId)}`,
  };
}

/** To the team: a new request to decide. */
export function adminReturnRequested(brand: Brand, who: ReturnContact, r: ReturnRequest): Email {
  const link = `${brand.site}/admin/orders/${encodeURIComponent(who.orderId)}#return-${encodeURIComponent(r.id)}`;
  const photos = r.photos.length
    ? `${sectionTitle(`Photos (${r.photos.length})`)}<p style="margin:0">${r.photos
        .map((p) => {
          const small = p.variants[0];
          const big = p.variants[p.variants.length - 1];
          return `<a href="${esc(big?.url)}"><img src="${esc(small?.url)}" width="120" alt="Photo" style="border-radius:6px;margin:0 6px 6px 0"></a>`;
        })
        .join('')}</p>`
    : '';
  return {
    subject: `Return request ${r.id} · ${returnReason(r.reason).label} · ${who.orderId}`,
    html: layout(brand, {
      preheader: `${who.name}: ${outcomeText(r)}`,
      body: `
        ${heading(`Return request ${esc(r.id)}`)}
        ${para(`${esc(who.name)} · ${esc(who.email)} · order ${esc(who.orderId)}`, { muted: true, size: 13 })}
        ${panel(`<strong>${esc(returnReason(r.reason).label)}</strong><br>${esc(outcomeText(r))}${r.details ? `<br><br>“${esc(r.details)}”` : ''}`)}
        ${para('Approve or reject it in admin.')}
        ${button('Open in admin', link)}
        ${itemsList(r)}
        ${photos}`,
    }),
    text: `Return request ${r.id} for ${who.orderId} (${who.name}, ${who.email})\n${returnReason(r.reason).label}. ${outcomeText(r)}\n${r.details ? `"${r.details}"\n` : ''}\n${textItems(r)}\n\nAdmin: ${link}`,
  };
}

/** To the shopper: the team took a step on their request (approved, not accepted, items received, replacement sent). */
export function returnUpdated(brand: Brand, who: ReturnContact, r: ReturnRequest, action: ReturnAction): Email {
  const plantsOnly = !returnSendsItemsBack(r);
  const refund = formatPrice(r.refundAmount);
  const copy: Record<ReturnAction, { subject: string; title: string; body: string }> = {
    APPROVE: {
      subject: `Return request ${r.id} approved`,
      title: 'Your request is approved',
      body:
        r.resolution === 'REPLACEMENT'
          ? 'We’re preparing a replacement at no cost and will email you when it’s on its way.'
          : plantsOnly
            ? `Your refund of ${refund} will follow, and we’ll email you when it has been sent.`
            : `Please keep the items unused and in their original packing: we’ll contact you about sending them back. Your refund of ${refund} follows once they reach us.`,
    },
    REJECT: {
      subject: `About your return request ${r.id}`,
      title: 'We couldn’t accept your request',
      body: 'Sorry, we couldn’t accept this request. Our team’s note explains why. Reply to this email if you’d like to talk it through.',
    },
    RECEIVED: {
      subject: `We’ve received your return ${r.id}`,
      title: 'Your items are back with us',
      body: `Thanks for sending them back. Your refund of ${refund} will follow, and we’ll email you when it has been sent.`,
    },
    REPLACED: {
      subject: `Your replacement is on its way · ${r.id}`,
      title: 'Your replacement is on its way',
      body: 'We’ve sent your replacement at no cost. We hope it settles in well.',
    },
    REFUND: {
      subject: `Your refund for ${r.id} has started`,
      title: 'Your refund has started',
      body: `We’ve started your refund of ${refund}. It reaches the account you paid from within 5–7 working days, and we’ll email you when it’s done.`,
    },
    REFUND_BY_HAND: {
      subject: `Your refund for ${r.id} has been sent`,
      title: 'Your refund has been sent',
      body: `We’ve sent your refund of ${refund}${r.refundUpi ? ` to your UPI ID ${r.refundUpi}` : ''}.${
        r.refund?.method === 'BY_HAND' && r.refund.reference && r.refund.reference !== '-' ? ` The transaction reference is ${r.refund.reference}.` : ''
      }`,
    },
  };
  const c = copy[action];
  const note = r.teamNote ? panel(`<strong>From our team</strong><br>${esc(r.teamNote)}`) : '';
  return {
    subject: `${c.subject} · Order ${who.orderId} · EcoTrivia`,
    html: layout(brand, {
      preheader: c.body,
      body: `
        ${heading(c.title)}
        ${para(`Hi ${esc(first(who.name))}, an update on your request <strong>${esc(r.id)}</strong> (${esc(returnReason(r.reason).label.toLowerCase())}) about order ${esc(who.orderId)}.`)}
        ${para(esc(c.body))}
        ${note}
        ${button('See your request', orderPage(brand, who.orderId))}
        ${itemsList(r)}`,
    }),
    text: `${c.title}\nRequest ${r.id} about order ${who.orderId}.\n${c.body}\n${r.teamNote ? `\nFrom our team: ${r.teamNote}\n` : ''}\n${textItems(r)}\n\n${orderPage(brand, who.orderId)}`,
  };
}

/** To the shopper: a return's Razorpay refund has gone through. */
export function returnRefunded(brand: Brand, who: ReturnContact, r: ReturnRequest): Email {
  const amount = formatPrice(r.refund?.amount ?? r.refundAmount);
  const body = `Your refund of ${amount} for request ${r.id} has been processed and sent back to the account you paid from. Banks can take a few days to show it.`;
  const ref = r.refund?.reference ? para(`Refund reference: ${esc(r.refund.reference)}`, { muted: true, size: 13 }) : '';
  return {
    subject: `Refund of ${amount} processed · ${r.id} · Order ${who.orderId} · EcoTrivia`,
    html: layout(brand, {
      preheader: body,
      body: `
        ${heading('Your refund is done')}
        ${para(`Hi ${esc(first(who.name))}, ${esc(body)}`)}
        ${ref}
        ${button('See your request', orderPage(brand, who.orderId))}
        ${itemsList(r)}`,
    }),
    text: `Your refund is done\n${body}${r.refund?.reference ? `\nRefund reference: ${r.refund.reference}` : ''}\n\n${orderPage(brand, who.orderId)}`,
  };
}
