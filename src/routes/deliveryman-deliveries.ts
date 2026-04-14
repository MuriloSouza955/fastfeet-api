import { DeliveryStatus } from "@prisma/client";
import { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { verifyJWT } from "../middlewares/verify-jwt.js";
import { verifyRole } from "../middlewares/verify-role.js";
import { getDistanceInKm } from "../utils/distance.js";
import { registerDeliveryStatusChange } from "../services/delivery-status.js";

export async function deliverymanDeliveriesRoutes(app: FastifyInstance) {
  app.addHook("preHandler", verifyJWT);
  app.addHook("preHandler", verifyRole("DELIVERYMAN"));

  app.get("/deliveryman/deliveries", async (request) => {
    return prisma.delivery.findMany({
      where: { deliverymanId: request.user.sub },
      include: { recipient: true },
    });
  });

  app.get("/deliveryman/nearby-deliveries", async (request) => {
    const querySchema = z.object({
      latitude: z.coerce.number(),
      longitude: z.coerce.number(),
      radiusKm: z.coerce.number().default(10),
    });

    const { latitude, longitude, radiusKm } = querySchema.parse(request.query);

    const availableDeliveries = await prisma.delivery.findMany({
      where: { status: "AWAITING_PICKUP" },
      include: { recipient: true },
    });

    return availableDeliveries.filter((delivery) => {
      const distance = getDistanceInKm(
        latitude,
        longitude,
        delivery.recipient.latitude,
        delivery.recipient.longitude,
      );

      return distance <= radiusKm;
    });
  });

  app.patch("/deliveryman/deliveries/:id/withdraw", async (request) => {
    const paramsSchema = z.object({ id: z.string().cuid() });
    const { id } = paramsSchema.parse(request.params);

    const delivery = await prisma.delivery.findUnique({ where: { id } });
    if (!delivery || delivery.status !== "AWAITING_PICKUP") {
      return { message: "Entrega não disponível para retirada." };
    }

    await prisma.delivery.update({
      where: { id },
      data: { deliverymanId: request.user.sub, withdrawnAt: new Date() },
    });

    await registerDeliveryStatusChange(id, DeliveryStatus.PICKED_UP, request.user.sub);
    return prisma.delivery.findUnique({ where: { id } });
  });

  app.patch("/deliveryman/deliveries/:id/deliver", async (request, reply) => {
    const paramsSchema = z.object({ id: z.string().cuid() });
    const bodySchema = z.object({ photoPath: z.string().min(3) });
    const { id } = paramsSchema.parse(request.params);
    const { photoPath } = bodySchema.parse(request.body);

    const delivery = await prisma.delivery.findUnique({ where: { id } });
    if (!delivery || delivery.deliverymanId !== request.user.sub) {
      return reply.status(403).send({
        message: "Apenas o entregador que retirou pode concluir a entrega.",
      });
    }

    await prisma.delivery.update({
      where: { id },
      data: {
        deliveryPhotoPath: photoPath,
        deliveredAt: new Date(),
      },
    });

    await registerDeliveryStatusChange(id, DeliveryStatus.DELIVERED, request.user.sub);
    return prisma.delivery.findUnique({ where: { id } });
  });

  app.patch("/deliveryman/deliveries/:id/return", async (request, reply) => {
    const paramsSchema = z.object({ id: z.string().cuid() });
    const { id } = paramsSchema.parse(request.params);

    const delivery = await prisma.delivery.findUnique({ where: { id } });
    if (!delivery || delivery.deliverymanId !== request.user.sub) {
      return reply.status(403).send({ message: "Entrega não pertence ao entregador." });
    }

    await prisma.delivery.update({
      where: { id },
      data: {
        returnedAt: new Date(),
      },
    });

    await registerDeliveryStatusChange(id, DeliveryStatus.RETURNED, request.user.sub);
    return prisma.delivery.findUnique({ where: { id } });
  });
}
