import { afterEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../../src/app.js";
import { HttpError } from "../../src/utils/http-error.js";

/**
 * Cada `it` sobe e derruba seu próprio `buildApp()` — sem ordem nem estado compartilhado entre casos.
 */
describe("integração — error handler (HttpError e fallbacks)", () => {
  let app: FastifyInstance | undefined;

  afterEach(async () => {
    if (app) {
      await app.close();
      app = undefined;
    }
  });

  it("retorna status e mensagem ao lançar HttpError na rota", async () => {
    app = await buildApp();
    app.post("/__test-http-error", async () => {
      throw new HttpError(422, "Regra de negocio violada");
    });
    await app.ready();

    const res = await app.inject({
      method: "POST",
      url: "/__test-http-error",
    });

    expect(res.statusCode).toBe(422);
    expect(res.json()).toEqual({ message: "Regra de negocio violada" });
  });

  it("aceita objeto estilo HttpError (duck typing) sem instanceof", async () => {
    app = await buildApp();
    app.post("/__test-http-error-duck", async () => {
      throw {
        name: "HttpError",
        message: "Sem instanceof",
        statusCode: 418,
      };
    });
    await app.ready();

    const res = await app.inject({
      method: "POST",
      url: "/__test-http-error-duck",
    });

    expect(res.statusCode).toBe(418);
    expect(res.json()).toEqual({ message: "Sem instanceof" });
  });

  it("valor não-Error retorna 500 com mensagem genérica", async () => {
    app = await buildApp();
    app.post("/__test-non-error", async () => {
      throw "falha opaca";
    });
    await app.ready();

    const res = await app.inject({
      method: "POST",
      url: "/__test-non-error",
    });

    expect(res.statusCode).toBe(500);
    expect(res.json()).toEqual({ message: "Erro interno do servidor." });
  });

  it("Error genérico retorna 500 com message da exceção", async () => {
    app = await buildApp();
    app.post("/__test-plain-error", async () => {
      throw new Error("Falha interna explicita");
    });
    await app.ready();

    const res = await app.inject({
      method: "POST",
      url: "/__test-plain-error",
    });

    expect(res.statusCode).toBe(500);
    expect(res.json()).toEqual({ message: "Falha interna explicita" });
  });
});
