import { db } from ".";

// Creates the table and indexes if they don't exist.
// Used by the seed script — production uses drizzle-kit migrations instead.
export async function setupSchema(): Promise<void> {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS products (
      id         BIGSERIAL PRIMARY KEY,
      name       TEXT          NOT NULL,
      category   TEXT          NOT NULL,
      price      NUMERIC(10,2) NOT NULL,
      created_at TIMESTAMPTZ   NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ   NOT NULL DEFAULT now()
    )
  `);

  await db.execute(`
    CREATE INDEX IF NOT EXISTS idx_products_cursor
      ON products (created_at DESC, id DESC)
  `);

  await db.execute(`
    CREATE INDEX IF NOT EXISTS idx_products_category_cursor
      ON products (category, created_at DESC, id DESC)
  `);
}
