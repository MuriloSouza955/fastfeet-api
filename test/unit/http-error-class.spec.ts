import { describe, expect, it } from "vitest";
import { HttpError } from "../../src/utils/http-error.js";

describe("unit — HttpError", () => {
  it("expoe statusCode, message e herda Error", () => {
    const err = new HttpError(404, "Recurso nao encontrado");

    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(HttpError);
    expect(err.name).toBe("HttpError");
    expect(err.statusCode).toBe(404);
    expect(err.message).toBe("Recurso nao encontrado");
    expect(err.stack).toBeDefined();
  });

  it("permite status 4xx e 5xx", () => {
    expect(new HttpError(400, "bad").statusCode).toBe(400);
    expect(new HttpError(422, "unprocessable").statusCode).toBe(422);
    expect(new HttpError(503, "unavailable").statusCode).toBe(503);
  });
});
