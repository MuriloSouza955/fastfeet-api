import { FastifyInstance } from "fastify";
import { z } from "zod";
import { compare, hash } from "bcryptjs";
import { prisma } from "../lib/prisma.js";

export async function authRoutes(app: FastifyInstance) {
  app.post("/sessions", async (request, reply) => {
    const bodySchema = z.object({
      cpf: z.string().min(11),
      password: z.string().min(6),
    });

    const { cpf, password } = bodySchema.parse(request.body);

    const user = await prisma.user.findUnique({ where: { cpf } });
    if (!user) {
      return reply.status(401).send({ message: "CPF ou senha inválidos." });
    }

    const passwordMatches = await compare(password, user.passwordHash);
    if (!passwordMatches) {
      return reply.status(401).send({ message: "CPF ou senha inválidos." });
    }

    const token = await reply.jwtSign({ role: user.role }, { sign: { sub: user.id } });

    return reply.send({ token });
  });

  app.post("/seed-admin", async (_request, reply) => {
    const admin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
    if (admin) {
      return reply.send({ id: admin.id, cpf: admin.cpf });
    }

    const user = await prisma.user.create({
      data: {
        name: "Admin FastFeet",
        cpf: "00000000000",
        role: "ADMIN",
        passwordHash: await hash("123456", 8),
      },
    });

    return reply.status(201).send({ id: user.id, cpf: user.cpf, password: "123456" });
  });
}
