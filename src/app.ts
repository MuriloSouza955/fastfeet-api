import "dotenv/config";
import fastifyStatic from "@fastify/static";
import Fastify from "fastify";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ZodError } from "zod";
import { authPlugin } from "./plugins/auth.js";
import { authRoutes } from "./routes/auth.js";
import { deliverymenRoutes } from "./routes/deliverymen.js";
import { recipientsRoutes } from "./routes/recipients.js";
import { deliveriesRoutes } from "./routes/deliveries.js";
import { deliverymanDeliveriesRoutes } from "./routes/deliveryman-deliveries.js";
import { HttpError } from "./utils/http-error.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const referenceLayoutDir = path.join(__dirname, "..", "reference-layout");

export async function buildApp() {
  const app = Fastify();

  // Deve ser registrado antes dos plugins para aplicar a todas as rotas (encapsulamento do Fastify).
  app.setErrorHandler((error, _request, reply) => {
    // Duck-typing (issues[]) cobre cópias duplicadas do pacote zod; `instanceof` cobre ZodError "real".
    const maybeZod =
      typeof error === "object" &&
      error !== null &&
      (("issues" in error &&
        Array.isArray((error as ZodError).issues)) ||
        error instanceof ZodError)
        ? (error as ZodError)
        : null;

    if (maybeZod) {
      return reply.status(400).send({
        message: "Erro de validação.",
        issues: maybeZod.flatten(),
      });
    }

    const duck =
      typeof error === "object" &&
      error !== null &&
      "statusCode" in error &&
      typeof (error as { statusCode: unknown }).statusCode === "number" &&
      "message" in error &&
      "name" in error &&
      (error as unknown as { name: string }).name === "HttpError";

    const httpErr =
      error instanceof HttpError ? error : duck ? (error as unknown as HttpError) : null;

    if (httpErr) {
      return reply.status(httpErr.statusCode).send({ message: httpErr.message });
    }

    const message = error instanceof Error ? error.message : "Erro interno do servidor.";
    return reply.status(500).send({ message });
  });

  await app.register(authPlugin);
  await app.register(authRoutes);
  await app.register(deliverymenRoutes, { prefix: "/admin" });
  await app.register(recipientsRoutes, { prefix: "/admin" });
  await app.register(deliveriesRoutes, { prefix: "/admin" });
  await app.register(deliverymanDeliveriesRoutes);

  await app.register(fastifyStatic, {
    root: referenceLayoutDir,
    prefix: "/",
    index: "index.html",
  });

  return app;
}
