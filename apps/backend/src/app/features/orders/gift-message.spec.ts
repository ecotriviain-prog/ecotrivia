import { cleanGiftMessage } from '@ecotrivia/shared-utility';
import { OrdersService } from './orders.service';

const service = (giftNotes: boolean) => {
  const settings = { get: jest.fn().mockResolvedValue({ giftNotes }) };
  const s = new OrdersService({} as never, {} as never, {} as never, {} as never, {} as never, settings as never, {} as never, {} as never);
  return (raw?: string) => (s as unknown as { giftMessage(r?: string): Promise<string | null> }).giftMessage(raw);
};

describe('gift messages', () => {
  it('tidies line breaks, control characters and blank lines', () => {
    expect(cleanGiftMessage('  Happy birthday!\r\n\r\n\r\n\r\nLove,\u0007 Asha  \n')).toBe('Happy birthday!\n\nLove,  Asha');
  });

  it('no message is fine even while gift notes are off', async () => {
    await expect(service(false)(undefined)).resolves.toBeNull();
    await expect(service(false)('   \n ')).resolves.toBeNull();
  });

  it('is refused while gift notes are off', async () => {
    await expect(service(false)('Happy birthday')).rejects.toThrow('Gift notes aren’t available');
  });

  it('is kept (tidied) while on, up to 250 characters', async () => {
    await expect(service(true)(' Happy birthday \r\n')).resolves.toBe('Happy birthday');
    await expect(service(true)('x'.repeat(250))).resolves.toHaveLength(250);
    await expect(service(true)('x'.repeat(251))).rejects.toThrow('up to 250 characters');
  });
});
