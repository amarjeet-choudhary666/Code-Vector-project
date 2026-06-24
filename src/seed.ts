import "dotenv/config";
import { sql } from "drizzle-orm";
import { db } from "./db";
import { products } from "./db/schema";
import { setupSchema } from "./db/setup";

const CATEGORIES = [
  "Electronics", "Clothing", "Books", "Home & Garden", "Sports",
  "Toys", "Automotive", "Food & Grocery", "Health & Beauty", "Office Supplies",
];
const ADJECTIVES = ["Premium", "Classic", "Ultra", "Pro", "Lite", "Smart", "Eco", "Deluxe", "Basic", "Advanced"];
const NOUNS      = ["Widget", "Gadget", "Tool", "Kit", "Set", "Pack", "Bundle", "Item", "Unit", "Device"];

const BATCH_SIZE = 5_000;
const MS_PER_DAY = 86_400_000;

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(daysBack: number): Date {
  return new Date(Date.now() - Math.random() * daysBack * MS_PER_DAY);
}

type NewProduct = typeof products.$inferInsert;

function generateBatch(start: number, size: number): NewProduct[] {
  return Array.from({ length: size }, (_, offset) => ({
    name:      `${pick(ADJECTIVES)} ${pick(NOUNS)} #${start + offset}`,
    category:  pick(CATEGORIES),
    price:     (Math.random() * 999 + 1).toFixed(2),
    createdAt: randomDate(730),
    updatedAt: randomDate(30),
  }));
}

async function seedProducts(total: number): Promise<void> {
  for (let inserted = 0; inserted < total; inserted += BATCH_SIZE) {
    const size = Math.min(BATCH_SIZE, total - inserted);
    await db.insert(products).values(generateBatch(inserted + 1, size));
    process.stdout.write(`\r  ${inserted + size} / ${total}`);
  }
  process.stdout.write("\n");
}

async function main() {
  console.log("Setting up schema...");
  await setupSchema();

  console.log("Seeding 200,000 products...");
  await seedProducts(200_000);

  const result = await db.execute<{ count: string }>(
    sql`SELECT COUNT(*)::text AS count FROM products`
  );
  console.log(`Done. Total rows: ${result.rows[0].count}`);

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
