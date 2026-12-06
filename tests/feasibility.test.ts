import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ALGORITHM } from "../packages/crypto/src/index";

const candidate = JSON.parse(
  readFileSync(
    new URL("../research/fixtures/acvp-mldsa44.json", import.meta.url),
    "utf8",
  ),
) as { cases: { pk: string; signature: string }[] };

describe("custody feasibility gate", () => {
  it("records the candidate and browser parameter mismatch", () => {
    expect(ALGORITHM).toBe("ML-DSA-65");
    expect((candidate.cases[0].pk.length - 2) / 2).toBe(1312);
    expect((candidate.cases[0].signature.length - 2) / 2).toBe(2420);
    expect(ALGORITHM).not.toBe("ML-DSA-44");
  });
});
