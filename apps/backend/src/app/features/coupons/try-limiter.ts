import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Allows `max` tries per key (e.g. an IP address) in each `windowMs`; then 429 until the window passes.
 * In memory, so per server process: enough to stop someone guessing codes one after another.
 */
export class TryLimiter {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private readonly max: number,
    private readonly windowMs: number,
  ) {}

  take(key: string, now = Date.now()) {
    if (this.hits.size > 10_000) for (const [k, v] of this.hits) if (v.resetAt <= now) this.hits.delete(k);
    const entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
      return;
    }
    if (++entry.count > this.max) {
      throw new HttpException('Too many tries. Please wait a minute and try again.', HttpStatus.TOO_MANY_REQUESTS);
    }
  }
}
