import Fastify from "fastify";
import cors from "@fastify/cors";
import "dotenv/config";
import { productsRoutes } from "./routes/products";

const app = Fastify({ logger: true });

app.register(cors, { origin: "*" });
app.register(productsRoutes);

app.get("/health", async () => ({ status: "ok" }));

const PORT = Number(process.env.PORT) || 3000;

app.listen({ port: PORT, host: "0.0.0.0" }, (err) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }
});
