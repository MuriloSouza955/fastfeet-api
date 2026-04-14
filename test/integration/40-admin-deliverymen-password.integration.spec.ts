import { afterAll, beforeAll, describe, it } from "vitest";
import {
  bootstrapThroughRecipients,
  closeCtx,
  runAdminDeliverymenPasswordStep,
  type FastFeetCtx,
} from "./helpers/fastfeet-scenario.js";

describe.sequential("integração — admin: entregadores e senha", () => {
  let ctx: FastFeetCtx;

  beforeAll(async () => {
    ctx = await bootstrapThroughRecipients();
  });

  afterAll(async () => {
    await closeCtx(ctx);
  });

  it("lista entregadores e atualiza senha", async () => {
    await runAdminDeliverymenPasswordStep(ctx);
  });
});
