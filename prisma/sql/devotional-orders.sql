-- Adds the two tables behind /devotionals/order. Only creates; never changes existing tables.
-- Run once: npx prisma db execute --file prisma/sql/devotional-orders.sql --schema prisma/schema.prisma
CREATE TABLE IF NOT EXISTS "devotional_orders" (
  "id" SERIAL PRIMARY KEY,
  "reference" TEXT NOT NULL,
  "fullname" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "email" TEXT NOT NULL DEFAULT '',
  "edition" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL,
  "unit_price" INTEGER NOT NULL,
  "total" INTEGER NOT NULL,
  "method" TEXT NOT NULL,
  "address" TEXT NOT NULL DEFAULT '',
  "city" TEXT NOT NULL DEFAULT '',
  "state" TEXT NOT NULL DEFAULT '',
  "country" TEXT NOT NULL DEFAULT '',
  "note" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'new',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "devotional_orders_reference_key" ON "devotional_orders"("reference");
CREATE INDEX IF NOT EXISTS "devotional_orders_phone_created_at_idx" ON "devotional_orders"("phone", "created_at");

CREATE TABLE IF NOT EXISTS "devotional_order_settings" (
  "id" INTEGER NOT NULL DEFAULT 1 PRIMARY KEY,
  "edition" TEXT NOT NULL,
  "price" INTEGER NOT NULL,
  "open" BOOLEAN NOT NULL DEFAULT true,
  "updated_at" TIMESTAMP(3) NOT NULL
);

-- Orders hold names, phones and addresses: block Supabase's public REST API from reading them.
-- (The site connects as the table owner, so it is not affected.)
ALTER TABLE "devotional_orders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "devotional_order_settings" ENABLE ROW LEVEL SECURITY;
