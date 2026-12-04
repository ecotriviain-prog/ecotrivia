import { PrismaService } from '../../database/prisma.service';
import { NewsletterService } from './newsletter.service';

describe('NewsletterService', () => {
  let service: NewsletterService;
  let db: Record<string, jest.Mock>;

  beforeEach(() => {
    db = { upsert: jest.fn(), findMany: jest.fn().mockResolvedValue([]) };
    service = new NewsletterService({ newsletterSubscriber: db } as unknown as PrismaService);
  });

  it('adds a new email and switches an unsubscribed one back on', async () => {
    await service.subscribe({ email: 'asha@example.com', source: 'FOOTER' });
    expect(db.upsert).toHaveBeenCalledWith({
      where: { email: 'asha@example.com' },
      create: { email: 'asha@example.com', source: 'FOOTER' },
      update: { status: 'SUBSCRIBED', unsubscribedAt: null },
    });
  });

  it('exports CSV with a header, and defuses cells a spreadsheet would run as formulas', async () => {
    const at = new Date('2026-12-01T10:00:00Z');
    db.findMany.mockResolvedValue([
      { email: 'a@b.co', status: 'SUBSCRIBED', source: 'HOME', createdAt: at, unsubscribedAt: null },
      { email: '=cmd@x.io', status: 'UNSUBSCRIBED', source: 'FOOTER', createdAt: at, unsubscribedAt: at },
    ]);
    const lines = (await service.csv({})).trim().split('\n');
    expect(lines[0]).toBe('email,status,source,signed_up,unsubscribed');
    expect(lines[1]).toBe('a@b.co,SUBSCRIBED,HOME,2026-12-01T10:00:00.000Z,');
    expect(lines[2].startsWith(`"'=cmd@x.io"`)).toBe(true);
  });
});
