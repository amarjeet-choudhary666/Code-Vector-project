import { FastifyInstance } from "fastify";
import { encodeCursor, decodeCursor, InvalidCursorError } from "../lib/cursor";
import { listProducts, listCategories } from "../services/products";

interface ListQuerystring {
  category?: string;
  cursor?: string;
  limit?: number;
}

export async function productsRoutes(app: FastifyInstance) {
  app.get<{ Querystring: ListQuerystring }>("/products", async (req, reply) => {
    const { category, cursor: cursorToken, limit: rawLimit } = req.query;
    const limit = Math.min(Math.max(Number(rawLimit) || 20, 1), 100);

    let cursor;
    try {
      cursor = cursorToken ? decodeCursor(cursorToken) : undefined;
    } catch (err) {
      if (err instanceof InvalidCursorError) {
        return reply.status(400).send({ error: err.message });
      }
      throw err;
    }

    const items = await listProducts({ category, cursor, limit });
    const last  = items.at(-1);

    const next_cursor = items.length === limit && last
      ? encodeCursor({ created_at: last.createdAt.toISOString(), id: last.id })
      : null;

    return reply.send({ data: items, next_cursor });
  });

  app.get("/categories", async (_req, reply) => {
    const categories = await listCategories();
    return reply.send({ data: categories });
  });
}
