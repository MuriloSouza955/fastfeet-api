import { afterAll, beforeAll, describe, it } from "vitest";
import {
  closeCtx,
  createEmptyCtx,
  runAuthStep401WithoutToken,
  runAuthStepInvalidPassword,
  runAuthStepLoginAdmin,
  runAuthStepStaticHome,
  runAuthStepUnknownCpf,
  runAuthStepZod400,
  type FastFeetCtx,
} from "./helpers/fastfeet-scenario.js";

describe.sequential("integração — estático e autenticação", () => {
  let ctx: FastFeetCtx;

  beforeAll(async () => {
    ctx = await createEmptyCtx();
  });

  afterAll(async () => {
    await closeCtx(ctx);
  });

  it("GET / deve servir HTML do protótipo", async () => {
    await runAuthStepStaticHome(ctx);
  });

  it("rejeita rotas admin sem token", async () => {
    await runAuthStep401WithoutToken(ctx);
  });

  it("rejeita login com senha inválida", async () => {
    await runAuthStepInvalidPassword(ctx);
  });

  it("rejeita login com CPF inexistente", async () => {
    await runAuthStepUnknownCpf(ctx);
  });

  it("faz login admin e retorna JWT", async () => {
    await runAuthStepLoginAdmin(ctx);
  });

  it("validação Zod retorna 400", async () => {
    await runAuthStepZod400(ctx);
  });
});
