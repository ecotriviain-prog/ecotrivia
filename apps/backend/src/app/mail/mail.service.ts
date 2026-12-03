import { Injectable, Logger } from '@nestjs/common';
import { Order, User, formatPrice } from '@ecotrivia/shared-utility';

/**
 * Mail stub — logs instead of sending. Swap the body of `send` for a real
 * provider (SMTP / SES / Resend) later; callers don't need to change.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  async sendWelcome(user: User) {
    await this.send(user.email, 'Welcome to EcoTrivia 🌱', `Hi ${user.name}, happy gardening!`);
  }

  async sendOrderConfirmation(order: Order) {
    await this.send(
      order.email,
      `Order ${order.id} confirmed`,
      `Thanks for your order of ${order.items.length} item(s), total ${formatPrice(order.total)}.`,
    );
  }

  async sendAdminLoginCode(email: string, code: string, validMinutes: number) {
    await this.send(
      email,
      `Your EcoTrivia admin sign-in code: ${code}`,
      `Your code is ${code}. It expires in ${validMinutes} minutes. If you didn't try to sign in, ignore this email.`,
    );
  }

  private async send(to: string, subject: string, body: string) {
    this.logger.log(`[mail] to=${to} subject="${subject}" body="${body}"`);
  }
}
