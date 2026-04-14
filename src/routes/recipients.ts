import { FastifyInstance } from "fastify";
import { z } from "zod";
import { verifyJWT } from "../middlewares/verify-jwt.js";
import { verifyRole } from "../middlewares/verify-role.js";
import { prisma } from "../lib/prisma.js";

export async function recipientsRoutes(app: FastifyInstance) {
  app.addHook("preHandler", verifyJWT);
  app.addHook("preHandler", verifyRole("ADMIN"));

  const recipientSchema = z.object({
    name: z.string().min(2),
    street: z.string().min(2),
    number: z.string().min(1),
    complement: z.string().optional(),
    city: z.string().min(2),
    state: z.string().length(2),
    zipCode: z.string().min(8),
    latitude: z.number(),
    longitude: z.number(),
  });

  app.get("/recipients", async () => prisma.recipient.findMany());

  app.post("/recipients", async (request, reply) => {
    const body = recipientSchema.parse(request.body);
    const recipient = await prisma.recipient.create({ data: body });
    return reply.status(201).send(recipient);
  });

  app.put("/recipients/:id", async (request) => {
    const paramsSchema = z.object({ id: z.string().cuid() });
    const { id } = paramsSchema.parse(request.params);
    const body = recipientSchema.parse(request.body);
    return prisma.recipient.update({ where: { id }, data: body });
  });

  app.delete("/recipients/:id", async (request, reply) => {
    const paramsSchema = z.object({ id: z.string().cuid() });
    const { id } = paramsSchema.parse(request.params);
    await prisma.recipient.delete({ where: { id } });
    return reply.status(204).send();
  });
}
