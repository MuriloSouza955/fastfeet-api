import { afterAll, beforeAll, describe, it } from "vitest";
import {
  bootstrapThroughAuth,
  closeCtx,
  runRbacStep,
  type FastFeetCtx,
} from "./helpers/fastfeet-scenario.js";

describe.sequential("integração — RBAC (entregador vs admin)", () => {
  let ctx: FastFeetCtx;

  beforeAll(async () => {
    ctx = await bootstrapThroughAuth();
  });

  afterAll(async () => {
    await closeCtx(ctx);
  });

  it("entregador não acessa rotas admin", async () => {
    await runRbacStep(ctx);
  });
});
