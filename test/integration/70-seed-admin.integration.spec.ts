import { afterAll, beforeAll, describe, it } from "vitest";
import {
  bootstrapThroughAdminCleanup,
  closeCtx,
  runSeedAdminRecreate,
  type FastFeetCtx,
} from "./helpers/fastfeet-scenario.js";

describe.sequential("integração — seed admin (recriação)", () => {
  let ctx: FastFeetCtx;

  beforeAll(async () => {
    ctx = await bootstrapThroughAdminCleanup();
  });

  afterAll(async () => {
    await closeCtx(ctx);
  });

  it("POST /seed-admin cria admin quando não há nenhum", async () => {
    await runSeedAdminRecreate(ctx);
  });
});
