-- Net banking and wallets become their own choices at checkout (they were folded into CARD).
ALTER TYPE "ingestdb"."PaymentMethod" ADD VALUE IF NOT EXISTS 'NETBANKING';
ALTER TYPE "ingestdb"."PaymentMethod" ADD VALUE IF NOT EXISTS 'WALLET';
