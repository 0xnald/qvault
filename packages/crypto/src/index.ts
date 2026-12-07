import { ml_dsa44 } from "@noble/post-quantum/ml-dsa.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, hexToBytes } from "@noble/hashes/utils.js";
import { z } from "zod";
export { preparePublicKey } from "./prepare-key";
export const ALGORITHM = "ML-DSA-44" as const;
const aad = new TextEncoder().encode(
  "QVault encrypted seed backup v2 | ML-DSA-44 | PBKDF2-SHA256-600000 | AES-256-GCM",
);
const hex = (bytes: number) =>
  z.string().regex(new RegExp(`^[0-9a-f]{${bytes * 2}}$`));
const backupSchema = z
  .object({
    format: z.literal("qvault-backup"),
    version: z.literal(2),
    algorithm: z.literal(ALGORITHM),
    kdf: z.literal("PBKDF2-SHA256"),
    iterations: z.literal(600000),
    cipher: z.literal("AES-256-GCM"),
    salt: hex(32),
    iv: hex(12),
    ciphertext: hex(48),
  })
  .strict();
export interface LocalKey {
  seed: Uint8Array;
  publicKey: Uint8Array;
  secretKey: Uint8Array;
}
export function createKey(): LocalKey {
  const seed = crypto.getRandomValues(new Uint8Array(32));
  return { seed, ...ml_dsa44.keygen(seed) };
}
export function fingerprint(publicKey: Uint8Array) {
  return bytesToHex(sha256(publicKey));
}
export function eraseKey(key: LocalKey) {
  key.seed.fill(0);
  key.secretKey.fill(0);
}
export function sign(message: Uint8Array, key: LocalKey) {
  return ml_dsa44.sign(message, key.secretKey);
}
export function verify(
  signature: Uint8Array,
  message: Uint8Array,
  publicKey: Uint8Array,
) {
  try {
    return ml_dsa44.verify(signature, message, publicKey);
  } catch {
    return false;
  }
}
async function encryptionKey(password: string, salt: Uint8Array) {
  if (password.length < 16 || password.length > 1024)
    throw Error("Use a password of 16–1024 characters.");
  const encoded = new TextEncoder().encode(password);
  try {
    const material = await crypto.subtle.importKey(
      "raw",
      encoded,
      "PBKDF2",
      false,
      ["deriveKey"],
    );
    return await crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        hash: "SHA-256",
        salt: new Uint8Array(salt),
        iterations: 600000,
      },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  } finally {
    encoded.fill(0);
  }
}
export async function exportBackup(key: LocalKey, password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encryption = await encryptionKey(password, salt);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: aad, tagLength: 128 },
    encryption,
    new Uint8Array(key.seed),
  );
  return JSON.stringify(
    {
      format: "qvault-backup",
      version: 2,
      algorithm: ALGORITHM,
      kdf: "PBKDF2-SHA256",
      iterations: 600000,
      cipher: "AES-256-GCM",
      salt: bytesToHex(salt),
      iv: bytesToHex(iv),
      ciphertext: bytesToHex(new Uint8Array(ciphertext)),
    },
    null,
    2,
  );
}
export async function importBackup(
  text: string,
  password: string,
): Promise<LocalKey> {
  if (text.length > 4096) throw Error("Backup file is too large.");
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw Error("Cannot restore: damaged or unsupported backup file.");
  }
  if (
    parsed &&
    typeof parsed === "object" &&
    "format" in parsed &&
    parsed.format === "qvault-backup" &&
    "version" in parsed &&
    parsed.version === 1 &&
    "algorithm" in parsed &&
    parsed.algorithm === "ML-DSA-65"
  )
    throw Error(
      "This ML-DSA-65 backup cannot authorize ML-DSA-44 withdrawals. Generate a new key and save a version 2 backup.",
    );
  let seed: Uint8Array | undefined;
  try {
    const backup = backupSchema.parse(parsed);
    const encryption = await encryptionKey(password, hexToBytes(backup.salt));
    seed = new Uint8Array(
      await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: new Uint8Array(hexToBytes(backup.iv)),
          additionalData: aad,
          tagLength: 128,
        },
        encryption,
        new Uint8Array(hexToBytes(backup.ciphertext)),
      ),
    );
    if (seed.length !== 32) throw Error("Invalid seed");
    return { seed, ...ml_dsa44.keygen(seed) };
  } catch {
    seed?.fill(0);
    throw Error(
      "Cannot restore: incorrect password, damaged file, or unsupported backup format.",
    );
  }
}
export function proveRecovery(key: LocalKey, expectedFingerprint?: string) {
  if (expectedFingerprint && fingerprint(key.publicKey) !== expectedFingerprint)
    return false;
  const challenge = crypto.getRandomValues(new Uint8Array(32));
  return verify(sign(challenge, key), challenge, key.publicKey);
}
