import { bigserial, numeric, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const products = pgTable("products", {
  id:        bigserial("id", { mode: "number" }).primaryKey(),
  name:      text("name").notNull(),
  category:  text("category").notNull(),
  price:     numeric("price", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Product = typeof products.$inferSelect;
