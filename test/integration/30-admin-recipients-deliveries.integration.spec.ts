import { afterAll, beforeAll, describe, it } from "vitest";
import {
  bootstrapThroughRbac,
  closeCtx,
  runAdminRecipientsAndDeliveriesStep,
  type FastFeetCtx,
} from "./helpers/fastfeet-scenario.js";

describe.sequential("integração — admin: destinatários e encomendas", () => {
  let ctx: FastFeetCtx;

  beforeAll(async () => {
    ctx = await bootstrapThroughRbac();
  });

  afterAll(async () => {
    await closeCtx(ctx);
  });

  it("CRUD destinatário e encomenda", async () => {
    await runAdminRecipientsAndDeliveriesStep(ctx);
  });
});
