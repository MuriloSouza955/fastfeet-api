import { beforeAll, afterAll, describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";
let app;
describe("auth flow (e2e)", () => {
    beforeAll(async () => {
        app = await buildApp();
        await app.ready();
    });
    afterAll(async () => {
        await app.close();
    });
    it("should seed admin and login", async () => {
        const seedResponse = await app.inject({
            method: "POST",
            url: "/seed-admin",
        });
        expect([200, 201]).toContain(seedResponse.statusCode);
        const loginResponse = await app.inject({
            method: "POST",
            url: "/sessions",
            payload: {
                cpf: "00000000000",
                password: "123456",
            },
        });
        expect(loginResponse.statusCode).toBe(200);
        expect(loginResponse.json()).toHaveProperty("token");
    });
});
//# sourceMappingURL=auth.e2e.spec.js.map