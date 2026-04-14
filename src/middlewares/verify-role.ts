import { FastifyReply, FastifyRequest } from "fastify";
import { UserRole } from "@prisma/client";

export function verifyRole(role: UserRole) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (request.user.role !== role) {
      return reply.status(403).send({ message: "Sem permissão." });
    }
  };
}
