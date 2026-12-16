import { User } from '@ecotrivia/shared-utility';
import { Brand, button, Email, esc, heading, layout, para } from './layout';

export function welcome(brand: Brand, user: User): Email {
  const name = user.name?.trim().split(/\s+/)[0] || 'there';
  return {
    subject: 'Welcome to EcoTrivia 🌱',
    html: layout(brand, {
      preheader: 'Plants, pots, seeds and everything your garden needs.',
      body: `
        ${heading(`Welcome, ${esc(name)}!`)}
        ${para('Thanks for joining EcoTrivia. Plants, pots, seeds and everything your garden needs, delivered across India.')}
        ${para('You can track your orders and save your details for faster checkout from your account.', { size: 14 })}
        ${button('Start shopping', brand.site)}`,
    }),
    text: `Welcome, ${name}! Thanks for joining EcoTrivia.\n\n${brand.site}`,
  };
}
