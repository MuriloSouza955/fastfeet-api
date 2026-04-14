import { afterAll, beforeAll, describe, it } from "vitest";
import {
  bootstrapThroughDeliverymanWithdrawRepeat,
  closeCtx,
  runAdminCleanup,
  type FastFeetCtx,
} from "./helpers/fastfeet-scenario.js";

describe.sequential("integração — admin: limpeza", () => {
  let ctx: FastFeetCtx;

  beforeAll(async () => {
    ctx = await bootstrapThroughDeliverymanWithdrawRepeat();
  });

  afterAll(async () => {
    await closeCtx(ctx);
  });

  it("remove encomenda distante e entregador sem vínculo", async () => {
    await runAdminCleanup(ctx);
  });
});
