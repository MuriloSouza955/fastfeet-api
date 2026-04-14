import { afterAll, beforeAll, describe, it } from "vitest";
import {
  bootstrapThroughDeliverymenPassword,
  closeCtx,
  runDeliverymanMainFlow,
  runDeliverymanWithdrawUnavailable,
  type FastFeetCtx,
} from "./helpers/fastfeet-scenario.js";

describe.sequential("integração — entregador: fluxo completo", () => {
  let ctx: FastFeetCtx;

  beforeAll(async () => {
    ctx = await bootstrapThroughDeliverymenPassword();
  });

  afterAll(async () => {
    await closeCtx(ctx);
  });

  it("próximas, retirada, entrega e devolução", async () => {
    await runDeliverymanMainFlow(ctx);
  });

  it("retirada indisponível quando status não permite", async () => {
    await runDeliverymanWithdrawUnavailable(ctx);
  });
});
