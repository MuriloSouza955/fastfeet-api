import "dotenv/config";
import Fastify from "fastify";
import { ZodError } from "zod";
import { authPlugin } from "./plugins/auth.js";
import { authRoutes } from "./routes/auth.js";
import { deliverymenRoutes } from "./routes/deliverymen.js";
import { recipientsRoutes } from "./routes/recipients.js";
import { deliveriesRoutes } from "./routes/deliveries.js";
import { deliverymanDeliveriesRoutes } from "./routes/deliveryman-deliveries.js";

export async function buildApp() {
  const app = Fastify();

  await app.register(authPlugin);
  await app.register(authRoutes);
  await app.register(deliverymenRoutes, { prefix: "/admin" });
  await app.register(recipientsRoutes, { prefix: "/admin" });
  await app.register(deliveriesRoutes, { prefix: "/admin" });
  await app.register(deliverymanDeliveriesRoutes);

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError) {
      return reply.status(400).send({
        message: "Erro de validação.",
        issues: error.flatten(),
      });
    }

    const message = error instanceof Error ? error.message : "Erro interno do servidor.";
    return reply.status(500).send({ message });
  });

  return app;
}
