import { describe, it, expect } from "vitest";
import {
  createKey,
  eraseKey,
  sign,
  verify,
  exportBackup,
  importBackup,
  fingerprint,
  proveRecovery,
} from "../packages/crypto/src/index";
describe("local ML-DSA-44 authorization", () => {
  it("rejects altered messages, alternate keys, malformed and modified signatures", () => {
    const key = createKey();
    const other = createKey();
    const message = new TextEncoder().encode("QVault withdrawal research");
    const signature = sign(message, key);
    expect(verify(signature, message, key.publicKey)).toBe(true);
    expect(verify(signature, new Uint8Array(32), key.publicKey)).toBe(false);
    expect(verify(signature, message, other.publicKey)).toBe(false);
    expect(verify(signature.slice(1), message, key.publicKey)).toBe(false);
    signature[30] ^= 1;
    expect(verify(signature, message, key.publicKey)).toBe(false);
    eraseKey(key);
    eraseKey(other);
  });
  it("encrypts a seed with fresh randomness and proves recovery", async () => {
    const key = createKey();
    const password = "a sufficiently long test password";
    const first = await exportBackup(key, password);
    const second = await exportBackup(key, password);
    expect(JSON.parse(first)).toMatchObject({
      version: 2,
      algorithm: "ML-DSA-44",
    });
    expect(key.publicKey).toHaveLength(1312);
    expect(sign(new Uint8Array(32), key)).toHaveLength(2420);
    expect(first).not.toBe(second);
    expect(first).not.toContain(Array.from(key.seed).join(","));
    const restored = await importBackup(first, password);
    expect(fingerprint(restored.publicKey)).toBe(fingerprint(key.publicKey));
    expect(proveRecovery(restored, fingerprint(key.publicKey))).toBe(true);
    expect(proveRecovery(restored, "wrong")).toBe(false);
    eraseKey(key);
    eraseKey(restored);
    expect(key.seed.every((b) => b === 0)).toBe(true);
  }, 15000);
  it("rejects incorrect passwords and tampered backups", async () => {
    const key = createKey();
    const backup = await exportBackup(key, "a sufficiently long test password");
    await expect(
      importBackup(backup, "a different long password"),
    ).rejects.toThrow("Cannot restore");
    const parsed = JSON.parse(backup);
    parsed.ciphertext =
      (parsed.ciphertext[0] === "0" ? "1" : "0") + parsed.ciphertext.slice(1);
    await expect(
      importBackup(JSON.stringify(parsed), "a sufficiently long test password"),
    ).rejects.toThrow();
    parsed.iterations = 999999999;
    await expect(
      importBackup(JSON.stringify(parsed), "a sufficiently long test password"),
    ).rejects.toThrow();
    await expect(importBackup("x".repeat(4097), "anything")).rejects.toThrow(
      "too large",
    );
    await expect(exportBackup(key, "short")).rejects.toThrow("16");
    await expect(
      importBackup(
        JSON.stringify({
          format: "qvault-backup",
          version: 1,
          algorithm: "ML-DSA-65",
        }),
        "a sufficiently long test password",
      ),
    ).rejects.toThrow("cannot authorize ML-DSA-44 withdrawals");
    eraseKey(key);
  }, 15000);
});
