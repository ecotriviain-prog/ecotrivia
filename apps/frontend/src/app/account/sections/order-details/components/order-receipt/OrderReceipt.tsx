import { formatPrice, type Order } from '@ecotrivia/shared-utility';
import { shortDate } from '../../../../orderProgress';
import { paymentInfo } from '../../paymentInfo';
import { PrintOnly, Receipt } from './OrderReceipt.style';

/**
 * A plain black-on-white receipt that only appears when printing (or saving as PDF) the order page.
 * It is an order receipt, not a GST tax invoice.
 */
export function OrderReceipt({ order }: { order: Order }) {
  const a = order.shippingAddress;
  const pay = paymentInfo(order);
  return (
    <>
      <PrintOnly />
      <Receipt data-receipt aria-hidden>
        <header>
          <div>
            <h1>EcoTrivia</h1>
            <p>Order receipt</p>
          </div>
          <dl>
            <div><dt>Order</dt><dd>{order.id}</dd></div>
            <div><dt>Date</dt><dd>{shortDate(order.createdAt)}</dd></div>
            <div><dt>Payment</dt><dd>{pay.method} · {pay.status}</dd></div>
          </dl>
        </header>
        <section>
          <h2>Deliver to</h2>
          <p>
            {a.fullName}<br />
            {a.line1}{a.line2 && <>, {a.line2}</>}<br />
            {a.city}, {a.state} {a.postalCode}<br />
            Phone {a.phone} · {order.email}
          </p>
        </section>
        <table>
          <thead>
            <tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr>
          </thead>
          <tbody>
            {order.items.map((i) => (
              <tr key={`${i.variantId}-${i.name}`}>
                <td>{i.name}{i.variantName && ` (${i.variantName})`}</td>
                <td>{i.quantity}</td>
                <td>{formatPrice(i.unitPrice)}</td>
                <td>{formatPrice(i.unitPrice * i.quantity)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={3}>Subtotal</td><td>{formatPrice(order.subtotal)}</td></tr>
            <tr><td colSpan={3}>Delivery</td><td>{order.shipping ? formatPrice(order.shipping) : 'Free'}</td></tr>
            {order.discount > 0 && <tr><td colSpan={3}>Discount{order.couponCode && ` (${order.couponCode})`}</td><td>−{formatPrice(order.discount)}</td></tr>}
            <tr><th colSpan={3}>Total</th><th>{formatPrice(order.total)}</th></tr>
          </tfoot>
        </table>
        <footer>Prices include all taxes. This is an order receipt, not a tax invoice. Thank you for shopping with EcoTrivia.</footer>
      </Receipt>
    </>
  );
}
