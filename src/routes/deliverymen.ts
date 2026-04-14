import { FastifyInstance } from "fastify";
import { hash } from "bcryptjs";
import { z } from "zod";
import { verifyJWT } from "../middlewares/verify-jwt.js";
import { verifyRole } from "../middlewares/verify-role.js";
import { prisma } from "../lib/prisma.js";

export async function deliverymenRoutes(app: FastifyInstance) {
  app.addHook("preHandler", verifyJWT);
  app.addHook("preHandler", verifyRole("ADMIN"));

  app.get("/deliverymen", async () => {
    return prisma.user.findMany({
      where: { role: "DELIVERYMAN" },
      select: { id: true, name: true, cpf: true, createdAt: true },
    });
  });

  app.post("/deliverymen", async (request, reply) => {
    const bodySchema = z.object({
      name: z.string().min(2),
      cpf: z.string().min(11),
      password: z.string().min(6),
    });

    const { name, cpf, password } = bodySchema.parse(request.body);

    const user = await prisma.user.create({
      data: {
        name,
        cpf,
        role: "DELIVERYMAN",
        passwordHash: await hash(password, 8),
      },
      select: { id: true, name: true, cpf: true },
    });

    return reply.status(201).send(user);
  });

  app.put("/deliverymen/:id", async (request) => {
    const paramsSchema = z.object({ id: z.string().cuid() });
    const bodySchema = z.object({ name: z.string().min(2), cpf: z.string().min(11) });
    const { id } = paramsSchema.parse(request.params);
    const { name, cpf } = bodySchema.parse(request.body);

    return prisma.user.update({
      where: { id, role: "DELIVERYMAN" },
      data: { name, cpf },
      select: { id: true, name: true, cpf: true },
    });
  });

  app.delete("/deliverymen/:id", async (request, reply) => {
    const paramsSchema = z.object({ id: z.string().cuid() });
    const { id } = paramsSchema.parse(request.params);

    await prisma.user.delete({ where: { id, role: "DELIVERYMAN" } });
    return reply.status(204).send();
  });

  app.patch("/users/:id/password", async (request, reply) => {
    const paramsSchema = z.object({ id: z.string().cuid() });
    const bodySchema = z.object({ password: z.string().min(6) });
    const { id } = paramsSchema.parse(request.params);
    const { password } = bodySchema.parse(request.body);

    await prisma.user.update({
      where: { id },
      data: { passwordHash: await hash(password, 8) },
    });

    return reply.status(204).send();
  });
}
