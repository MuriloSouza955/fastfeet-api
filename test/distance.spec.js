import { describe, expect, it } from "vitest";
import { getDistanceInKm } from "../src/utils/distance.js";
describe("distance utility", () => {
    it("should calculate distance between coordinates", () => {
        const distance = getDistanceInKm(-23.5505, -46.6333, -23.5613, -46.6565);
        expect(distance).toBeGreaterThan(2);
        expect(distance).toBeLessThan(3.5);
    });
});
//# sourceMappingURL=distance.spec.js.map