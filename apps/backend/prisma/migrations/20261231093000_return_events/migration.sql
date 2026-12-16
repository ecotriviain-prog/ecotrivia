-- Each step of a return request (sent, approved, rejected, received, replaced, withdrawn), who took it
-- and the note given then: the team's history of the request.
CREATE TABLE "ingestdb"."return_events" (
    "id" UUID NOT NULL,
    "return_id" TEXT NOT NULL,
    "status" "ingestdb"."ReturnStatus" NOT NULL,
    "note" TEXT,
    "actor" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "return_events_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "return_events_return_id_created_at_idx" ON "ingestdb"."return_events"("return_id", "created_at");
ALTER TABLE "ingestdb"."return_events" ADD CONSTRAINT "return_events_return_id_fkey"
    FOREIGN KEY ("return_id") REFERENCES "ingestdb"."return_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Requests sent before this table existed get their "sent" step.
INSERT INTO "ingestdb"."return_events" ("id", "return_id", "status", "actor", "created_at")
SELECT gen_random_uuid(), "id", 'REQUESTED', 'Customer', "created_at" FROM "ingestdb"."return_requests";
