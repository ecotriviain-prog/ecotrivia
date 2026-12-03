import type { Prisma } from '../../generated/prisma/client';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Ids are Postgres UUIDs; checking first turns a malformed id into a clean 404 instead of a DB error. */
export const isUuid = (value: string): boolean => UUID_RE.test(value);

/** Decimal columns come back as Prisma.Decimal; the API speaks plain numbers. */
export const toNumber = (value: Prisma.Decimal | null | undefined): number | undefined =>
  value == null ? undefined : value.toNumber();
