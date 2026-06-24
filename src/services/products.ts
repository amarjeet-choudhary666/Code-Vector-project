import { sql, desc, eq, and } from "drizzle-orm";
import { db } from "../db";
import { products, type Product } from "../db/schema";
import { type Cursor } from "../lib/cursor";

export type { Product };

export interface ListProductsOptions {
  category?: string;
  cursor?: Cursor;
  limit: number;
}

// Tuple comparison (created_at, id) < (cursor_ts, cursor_id) — not supported
// by Drizzle's query builder natively, so we drop to a sql`` template here.
function cursorCondition(cursor: Cursor) {
  return sql`(${products.createdAt}, ${products.id}) < (${cursor.created_at}::timestamptz, ${cursor.id})`;
}

export async function listProducts(opts: ListProductsOptions): Promise<Product[]> {
  const { category, cursor, limit } = opts;

  return db
    .select()
    .from(products)
    .where(and(
      category ? eq(products.category, category) : undefined,
      cursor   ? cursorCondition(cursor)         : undefined,
    ))
    .orderBy(desc(products.createdAt), desc(products.id))
    .limit(limit);
}

export async function listCategories(): Promise<string[]> {
  const rows = await db
    .selectDistinct({ category: products.category })
    .from(products)
    .orderBy(products.category);

  return rows.map((r) => r.category);
}
