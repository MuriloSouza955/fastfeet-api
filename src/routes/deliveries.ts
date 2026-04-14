import { FastifyInstance } from "fastify";
import { z } from "zod";
import { DeliveryStatus } from "@prisma/client";
import { verifyJWT } from "../middlewares/verify-jwt.js";
import { verifyRole } from "../middlewares/verify-role.js";
import { prisma } from "../lib/prisma.js";
import { registerDeliveryStatusChange } from "../services/delivery-status.js";

export async function deliveriesRoutes(app: FastifyInstance) {
  app.addHook("preHandler", verifyJWT);
  app.addHook("preHandler", verifyRole("ADMIN"));

  app.get("/deliveries", async () => {
    return prisma.delivery.findMany({ include: { recipient: true, deliveryman: true } });
  });

  app.post("/deliveries", async (request, reply) => {
    const bodySchema = z.object({
      product: z.string().min(2),
      recipientId: z.string().cuid(),
    });
    const { product, recipientId } = bodySchema.parse(request.body);

    const delivery = await prisma.delivery.create({
      data: { product, recipientId },
      include: { recipient: true },
    });

    await registerDeliveryStatusChange(delivery.id, DeliveryStatus.PENDING, request.user.sub);
    return reply.status(201).send(delivery);
  });

  app.put("/deliveries/:id", async (request) => {
    const paramsSchema = z.object({ id: z.string().cuid() });
    const bodySchema = z.object({
      product: z.string().min(2).optional(),
      recipientId: z.string().cuid().optional(),
    });
    const { id } = paramsSchema.parse(request.params);
    const body = bodySchema.parse(request.body);

    return prisma.delivery.update({ where: { id }, data: body });
  });

  app.delete("/deliveries/:id", async (request, reply) => {
    const paramsSchema = z.object({ id: z.string().cuid() });
    const { id } = paramsSchema.parse(request.params);

    await prisma.delivery.delete({ where: { id } });
    return reply.status(204).send();
  });

  app.patch("/deliveries/:id/awaiting-pickup", async (request) => {
    const paramsSchema = z.object({ id: z.string().cuid() });
    const { id } = paramsSchema.parse(request.params);

    await registerDeliveryStatusChange(id, DeliveryStatus.AWAITING_PICKUP, request.user.sub);
    return prisma.delivery.findUnique({ where: { id } });
  });
}
