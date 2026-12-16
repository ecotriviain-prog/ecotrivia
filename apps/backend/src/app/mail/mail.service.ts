import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SendEmailCommand, SESv2Client } from '@aws-sdk/client-sesv2';
import { mkdir, writeFile } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { Order, ReturnAction, ReturnRequest, User } from '@ecotrivia/shared-utility';
import { Brand, Email } from './templates/layout';
import { adminNewOrder, adminShopperCancelled, orderCancelled, refundProcessed, orderConfirmed, orderDelivered, orderShipped } from './templates/order-emails';
import { welcome } from './templates/welcome';
import { adminReturnRequested, returnRefunded, returnRequested, ReturnContact, returnUpdated } from './templates/return-emails';
import type { RefundOutcome } from '../features/payments/refunds.service';

/**
 * Sends the store's emails through Amazon SES (with the server's IAM role, no keys) when MAIL_FROM
 * is set. Without it (local dev), each email is logged and saved as an HTML file to preview.
 * Sending never holds up or fails the action that caused it: problems are only logged.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly brand: Brand;
  private readonly from?: string;
  private readonly replyTo?: string;
  private readonly teamEmails: string[];
  private readonly ses?: SESv2Client;
  private readonly previewDir = join(tmpdir(), 'ecotrivia-mail');

  constructor(config: ConfigService) {
    this.brand = { site: (config.get<string>('frontendUrl') ?? 'http://localhost:3000').replace(/\/+$/, '') };
    this.from = config.get<string>('mail.from');
    this.replyTo = config.get<string>('mail.replyTo');
    this.teamEmails = config.get<string[]>('mail.teamEmails') ?? [];
    if (this.from) {
      this.ses = new SESv2Client({ region: config.get<string>('mail.region') });
      this.logger.log(`Email: Amazon SES (${config.get<string>('mail.region')}) from ${this.from}`);
    } else {
      this.logger.warn(`Email not sent (MAIL_FROM unset): previews are saved in ${this.previewDir}`);
    }
  }

  sendWelcome(user: User) {
    this.deliver(user.email, welcome(this.brand, user));
  }

  /** Order placed (COD) or paid (online): confirmation to the shopper, a copy to the team. */
  sendOrderPlaced(order: Order) {
    this.deliver(order.email, orderConfirmed(this.brand, order));
    for (const to of this.teamEmails) this.deliver(to, adminNewOrder(this.brand, order));
  }

  sendOrderShipped(order: Order) {
    this.deliver(order.email, orderShipped(this.brand, order));
  }

  sendOrderDelivered(order: Order) {
    this.deliver(order.email, orderDelivered(this.brand, order));
  }

  sendOrderCancelled(order: Order, opts: { reason?: string; refund: boolean }) {
    this.deliver(order.email, orderCancelled(this.brand, order, opts));
  }

  /** The refund of a cancelled order has gone through. */
  sendRefundProcessed(order: Order, amount: number) {
    this.deliver(order.email, refundProcessed(this.brand, order, amount));
  }

  /** A new return request: a receipt to the shopper, and to the team to decide. */
  sendReturnRequested(who: ReturnContact, request: ReturnRequest) {
    this.deliver(who.email, returnRequested(this.brand, who, request));
    for (const to of this.teamEmails) this.deliver(to, adminReturnRequested(this.brand, who, request));
  }

  /** To the shopper: the team approved, rejected, received or replaced their request. */
  sendReturnUpdated(who: ReturnContact, request: ReturnRequest, action: ReturnAction) {
    this.deliver(who.email, returnUpdated(this.brand, who, request, action));
  }

  /** To the shopper: a return's refund went through at Razorpay. */
  sendReturnRefunded(who: ReturnContact, request: ReturnRequest) {
    this.deliver(who.email, returnRefunded(this.brand, who, request));
  }

  /** To the team: a shopper cancelled from their account (stop packing; refund if it was paid). */
  sendShopperCancelledToTeam(order: Order, opts: { reason: string; refund: RefundOutcome }) {
    for (const to of this.teamEmails) this.deliver(to, adminShopperCancelled(this.brand, order, opts));
  }

  /** Sends in the background; never throws. */
  private deliver(to: string, email: Email) {
    void this.send(to, email).catch((err) => this.logger.error(`Email "${email.subject}" to ${to} failed: ${(err as Error).message}`));
  }

  private async send(to: string, email: Email) {
    if (!this.ses || !this.from) {
      await mkdir(this.previewDir, { recursive: true });
      const file = join(this.previewDir, `${Date.now()}-${email.subject.replace(/[^\w]+/g, '-').slice(0, 60)}.html`);
      await writeFile(file, email.html);
      this.logger.log(`[mail preview] to=${to} subject="${email.subject}" → ${file}`);
      return;
    }
    await this.ses.send(
      new SendEmailCommand({
        FromEmailAddress: this.from,
        Destination: { ToAddresses: [to] },
        ReplyToAddresses: this.replyTo ? [this.replyTo] : undefined,
        Content: {
          Simple: {
            Subject: { Data: email.subject, Charset: 'UTF-8' },
            Body: { Html: { Data: email.html, Charset: 'UTF-8' }, Text: { Data: email.text, Charset: 'UTF-8' } },
          },
        },
      }),
    );
    this.logger.log(`Email sent: "${email.subject}" to ${to}`);
  }
}
