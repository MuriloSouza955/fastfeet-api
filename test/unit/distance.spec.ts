import { describe, expect, it } from "vitest";
import { getDistanceInKm } from "../../src/utils/distance.js";

describe("unit — getDistanceInKm", () => {
  it("calcula distância aproximada entre dois pontos", () => {
    const distance = getDistanceInKm(-23.5505, -46.6333, -23.5613, -46.6565);

    expect(distance).toBeGreaterThan(2);
    expect(distance).toBeLessThan(3.5);
  });
});
