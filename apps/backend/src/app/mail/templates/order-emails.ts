import { formatPrice, Order, PAYMENT_METHOD_LABEL } from '@ecotrivia/shared-utility';
import { Brand, button, C, Email, esc, FONT, heading, layout, panel, para, sectionTitle } from './layout';

const firstName = (order: Order) => order.shippingAddress.fullName.trim().split(/\s+/)[0] || 'there';
const orderLink = (brand: Brand, order: Order) => `${brand.site}/orders/${encodeURIComponent(order.id)}/success`;
const itemCount = (order: Order) => order.items.reduce((n, i) => n + i.quantity, 0);
const placedOn = (order: Order) =>
  new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

/** Paid online, or what's due on delivery. */
const paymentLine = (order: Order) =>
  order.paymentMethod === 'COD'
    ? `Cash on delivery · ${formatPrice(order.total)} to pay when it arrives`
    : `${PAYMENT_METHOD_LABEL[order.paymentMethod]} · paid ${formatPrice(order.total)}`;

/** Photo, name, option × quantity, line price. */
function itemsTable(order: Order): string {
  const rows = order.items.map((i) => {
    const img = i.imageUrl
      ? `<img class="thumb" src="${esc(i.imageUrl)}" width="64" height="64" alt="" style="display:block;width:64px;height:64px;object-fit:cover;border-radius:6px;border:1px solid ${C.line};">`
      : `<div class="thumb" style="width:64px;height:64px;border-radius:6px;background:${C.greenSoft};"></div>`;
    return `
    <tr>
      <td width="76" valign="top" style="padding:10px 12px 10px 0;border-top:1px solid ${C.line};">${img}</td>
      <td valign="top" style="padding:10px 8px 10px 0;border-top:1px solid ${C.line};font-family:${FONT};font-size:14px;line-height:1.45;color:${C.text};">
        <strong style="font-weight:600;">${esc(i.name)}</strong>
        ${i.variantName ? `<br><span style="color:${C.muted};">${esc(i.variantName)}</span>` : ''}
        <br><span style="color:${C.muted};">Qty ${i.quantity} × ${formatPrice(i.unitPrice)}</span>
      </td>
      <td valign="top" align="right" style="padding:10px 0;border-top:1px solid ${C.line};font-family:${FONT};font-size:14px;color:${C.text};white-space:nowrap;">${formatPrice(i.unitPrice * i.quantity)}</td>
    </tr>`;
  });
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows.join('')}</table>`;
}

function totalsTable(order: Order): string {
  const row = (label: string, value: string, strong = false) => `
    <tr>
      <td style="padding:4px 0;font-family:${FONT};font-size:${strong ? 16 : 14}px;color:${strong ? C.text : C.soft};${strong ? 'font-weight:700;' : ''}">${label}</td>
      <td align="right" style="padding:4px 0;font-family:${FONT};font-size:${strong ? 16 : 14}px;color:${C.text};${strong ? 'font-weight:700;' : ''}white-space:nowrap;">${value}</td>
    </tr>`;
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${C.line};padding-top:8px;">
    ${row('Subtotal', formatPrice(order.subtotal))}
    ${order.discount > 0 ? row(`Discount${order.couponCode ? ` (${esc(order.couponCode)})` : ''}`, `−${formatPrice(order.discount)}`) : ''}
    ${row('Delivery', order.shipping === 0 ? 'Free' : formatPrice(order.shipping))}
    ${row('Total', formatPrice(order.total), true)}
  </table>`;
}

function addressBlock(order: Order): string {
  const a = order.shippingAddress;
  return para(
    [esc(a.fullName), esc(a.line1), a.line2 ? esc(a.line2) : '', `${esc(a.city)}, ${esc(a.state)} ${esc(a.postalCode)}`, `Phone ${esc(a.phone)}`]
      .filter(Boolean)
      .join('<br>'),
    { size: 14 },
  );
}

const summaryLine = (order: Order) =>
  para(`Order <strong style="color:${C.text};">${esc(order.id)}</strong> · placed ${placedOn(order)} · ${itemCount(order)} item${itemCount(order) === 1 ? '' : 's'}`, { muted: true, size: 13 });

/** Plain-text copy of the order, for every order email. */
function orderText(brand: Brand, order: Order): string {
  const a = order.shippingAddress;
  return [
    `Order ${order.id} (placed ${placedOn(order)})`,
    '',
    ...order.items.map((i) => `- ${i.name}${i.variantName ? ` (${i.variantName})` : ''} × ${i.quantity}: ${formatPrice(i.unitPrice * i.quantity)}`),
    '',
    `Subtotal: ${formatPrice(order.subtotal)}`,
    ...(order.discount > 0 ? [`Discount${order.couponCode ? ` (${order.couponCode})` : ''}: -${formatPrice(order.discount)}`] : []),
    `Delivery: ${order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}`,
    `Total: ${formatPrice(order.total)}`,
    `Payment: ${paymentLine(order)}`,
    '',
    'Delivering to:',
    a.fullName, a.line1, ...(a.line2 ? [a.line2] : []), `${a.city}, ${a.state} ${a.postalCode}`, `Phone ${a.phone}`,
    '',
    `View your order: ${orderLink(brand, order)}`,
  ].join('\n');
}

/** Full order details: items, totals, payment, address, gift note. */
function orderDetails(order: Order): string {
  return `
    ${sectionTitle('Your items')}
    ${itemsTable(order)}
    ${totalsTable(order)}
    ${sectionTitle('Payment')}
    ${para(esc(paymentLine(order)), { size: 14 })}
    ${sectionTitle('Delivering to')}
    ${addressBlock(order)}
    ${order.giftMessage ? `${sectionTitle('Gift message')}${panel(`<em>“${esc(order.giftMessage).replace(/\n/g, '<br>')}”</em><br><span style="color:${C.muted};font-size:13px;">We’ll pack this note with your order.</span>`)}` : ''}`;
}

export function orderConfirmed(brand: Brand, order: Order): Email {
  const paid = order.paymentMethod !== 'COD';
  return {
    subject: `Order ${order.id} confirmed · EcoTrivia`,
    html: layout(brand, {
      preheader: `Thanks for your order! ${itemCount(order)} item(s), ${formatPrice(order.total)}.`,
      body: `
        ${heading(`Thanks, ${esc(firstName(order))}! Your order is confirmed.`)}
        ${summaryLine(order)}
        ${para(paid
          ? 'We’ve received your payment and are getting your plants and goodies ready. We’ll email you again when it ships.'
          : 'We’re getting your plants and goodies ready. Please keep the amount ready for cash on delivery. We’ll email you again when it ships.')}
        ${button('View your order', orderLink(brand, order))}
        ${orderDetails(order)}`,
    }),
    text: `Thanks, ${firstName(order)}! Your order is confirmed.\n\n${orderText(brand, order)}`,
  };
}

export function orderShipped(brand: Brand, order: Order): Email {
  const tracking = order.courier || order.trackingNumber
    ? panel(`${order.courier ? `<strong>Courier:</strong> ${esc(order.courier)}<br>` : ''}${order.trackingNumber ? `<strong>Tracking number:</strong> ${esc(order.trackingNumber)}` : ''}`)
    : '';
  return {
    subject: `Your order ${order.id} is on its way · EcoTrivia`,
    html: layout(brand, {
      preheader: `Good news: your order has shipped${order.courier ? ` with ${order.courier}` : ''}.`,
      body: `
        ${heading('Your order is on its way!')}
        ${summaryLine(order)}
        ${para(`Good news, ${esc(firstName(order))}: your order has left us and is heading to you.${order.paymentMethod === 'COD' ? ` Please keep ${formatPrice(order.total)} ready for cash on delivery.` : ''}`)}
        ${tracking}
        ${button('View your order', orderLink(brand, order))}
        ${orderDetails(order)}`,
    }),
    text: `Your order is on its way!\n${order.courier ? `Courier: ${order.courier}\n` : ''}${order.trackingNumber ? `Tracking number: ${order.trackingNumber}\n` : ''}\n${orderText(brand, order)}`,
  };
}

export function orderDelivered(brand: Brand, order: Order): Email {
  return {
    subject: `Order ${order.id} delivered · EcoTrivia`,
    html: layout(brand, {
      preheader: 'Your order has been delivered. Happy gardening!',
      body: `
        ${heading('Delivered. Happy gardening!')}
        ${summaryLine(order)}
        ${para(`Your order has been delivered, ${esc(firstName(order))}. We hope everything arrived healthy and happy. If anything isn’t right, just reply to this email and we’ll sort it out.`)}
        ${para('Loved it? A quick review on the product page helps other gardeners choose.', { size: 14 })}
        ${button('Shop again', brand.site)}`,
    }),
    text: `Your order ${order.id} has been delivered. Happy gardening!\nIf anything isn't right, just reply to this email.\n\n${brand.site}`,
  };
}

/** `refund`: it had been paid online, so the money goes back. */
export function orderCancelled(brand: Brand, order: Order, opts: { reason?: string; refund: boolean }): Email {
  const { reason } = opts;
  const refund = opts.refund
    ? 'Your payment will be refunded to the same account or card within 5–7 working days.'
    : order.paymentMethod === 'COD' ? 'Nothing was charged.' : 'No payment was taken.';
  return {
    subject: `Order ${order.id} cancelled · EcoTrivia`,
    html: layout(brand, {
      preheader: `Your order ${order.id} has been cancelled.`,
      body: `
        ${heading('Your order has been cancelled')}
        ${summaryLine(order)}
        ${para(`Hi ${esc(firstName(order))}, your order ${esc(order.id)} has been cancelled.${reason ? ` ${esc(reason)}` : ''}`)}
        ${panel(esc(refund))}
        ${para('Still want these? You can place the order again any time.', { size: 14 })}
        ${button('Back to the shop', brand.site)}`,
    }),
    text: `Your order ${order.id} has been cancelled.${reason ? ` ${reason}` : ''}\n${refund}\n\n${brand.site}`,
  };
}

/** The refund went through at Razorpay: the money is on its way back to the shopper's account. */
export function refundProcessed(brand: Brand, order: Order, amount: number): Email {
  // Razorpay refunds to where the money came from, which may not be the method picked at checkout.
  const where = 'the account you paid from';
  const link = order.userId ? `${brand.site}/account/orders/${encodeURIComponent(order.id)}` : orderLink(brand, order);
  return {
    subject: `Refund of ${formatPrice(amount)} processed · Order ${order.id} · EcoTrivia`,
    html: layout(brand, {
      preheader: `We’ve sent ${formatPrice(amount)} back to ${where}.`,
      body: `
        ${heading('Your refund is on its way')}
        ${summaryLine(order)}
        ${para(`Hi ${esc(firstName(order))}, we’ve sent ${formatPrice(amount)} for your cancelled order ${esc(order.id)} back to ${where}.`)}
        ${panel(esc('Banks usually show it within 5–7 working days. If it isn’t there after that, reply to this email and we’ll help.'))}
        ${button('View your order', link)}`,
    }),
    text: `Your refund of ${formatPrice(amount)} for order ${order.id} has been sent back to ${where}. Banks usually show it within 5–7 working days.\n\n${link}`,
  };
}

/** To the team: a new order to pack. */
export function adminNewOrder(brand: Brand, order: Order): Email {
  const link = `${brand.site}/admin/orders/${encodeURIComponent(order.id)}`;
  return {
    subject: `New order ${order.id} · ${formatPrice(order.total)} · ${order.paymentMethod === 'COD' ? 'COD' : 'Paid online'}`,
    html: layout(brand, {
      preheader: `${order.shippingAddress.fullName}, ${order.shippingAddress.city}: ${itemCount(order)} item(s)`,
      body: `
        ${heading(`New order ${esc(order.id)}`)}
        ${para(`${esc(order.shippingAddress.fullName)} · ${esc(order.email)} · ${esc(order.shippingAddress.city)}`, { muted: true, size: 13 })}
        ${button('Open in admin', link)}
        ${orderDetails(order)}`,
    }),
    text: `New order ${order.id}\n${order.email}\n\n${orderText(brand, order)}\n\nAdmin: ${link}`,
  };
}

/** To the team: the shopper cancelled from their account. */
export function adminShopperCancelled(brand: Brand, order: Order, opts: { reason: string; refund: 'none' | 'started' | 'failed' }): Email {
  const link = `${brand.site}/admin/orders/${encodeURIComponent(order.id)}`;
  const todo = {
    none: 'Nothing was paid online, so there is nothing to refund.',
    started: `It was paid online: the refund of ${formatPrice(order.total)} has been started automatically through Razorpay.`,
    failed: `It was paid online, but the automatic refund of ${formatPrice(order.total)} failed: refund it in the Razorpay dashboard.`,
  }[opts.refund];
  return {
    subject: `Cancelled by customer: ${order.id} · ${formatPrice(order.total)}${opts.refund === 'failed' ? ' · REFUND BY HAND' : ''}`,
    html: layout(brand, {
      preheader: opts.reason,
      body: `
        ${heading(`Order ${esc(order.id)} was cancelled`)}
        ${para(`${esc(order.shippingAddress.fullName)} · ${esc(order.email)} · ${esc(order.shippingAddress.city)}`, { muted: true, size: 13 })}
        ${para(esc(opts.reason))}
        ${panel(esc(`Don’t pack or ship it. The stock is back on the shelf. ${todo}`))}
        ${button('Open in admin', link)}
        ${orderDetails(order)}`,
    }),
    text: `Order ${order.id} was cancelled.\n${opts.reason}\nDon’t pack or ship it. ${todo}\n\nAdmin: ${link}`,
  };
}
