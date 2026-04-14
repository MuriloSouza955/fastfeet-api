import fp from "fastify-plugin";
import jwt from "@fastify/jwt";
import { env } from "../env.js";

export const authPlugin = fp(async (app) => {
  await app.register(jwt, { secret: env.JWT_SECRET });
});
