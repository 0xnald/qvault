import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bytesToHex, hexToBytes } from "../packages/crypto/node_modules/@noble/hashes/utils.js";
import { preparePublicKey } from "../packages/crypto/src/prepare-key";

const corpus = JSON.parse(
  readFileSync(new URL("../research/fixtures/acvp-mldsa44.json", import.meta.url), "utf8"),
) as { cases: { pk: string; blob: string }[] };

describe("browser ML-DSA-44 public-key preparation", () => {
  for (const index of [0, 4, 15]) {
    it(`matches the pinned independent Python preparation for official key ${index}`, () => {
      const input = corpus.cases[index];
      expect(bytesToHex(preparePublicKey(hexToBytes(input.pk.slice(2))))).toBe(input.blob.slice(2));
    });
  }
  it("rejects keys of another parameter set", () => {
    expect(() => preparePublicKey(new Uint8Array(1952))).toThrow("1312-byte");
  });
});
