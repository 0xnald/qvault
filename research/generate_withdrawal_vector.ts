/** Local research only: create a public ML-DSA-44 withdrawal vector; never write keys. */
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { ml_dsa44 } from "../packages/crypto/node_modules/@noble/post-quantum/ml-dsa.js";
import {
  hexToBytes,
  bytesToHex,
} from "../packages/crypto/node_modules/@noble/hashes/utils.js";
import {
  withdrawalDigest,
  type Withdrawal,
} from "../packages/sdk/src/index.ts";

const root = dirname(fileURLToPath(import.meta.url));
const withdrawal: Withdrawal = {
  chainId: 99901n,
  vault: "0x1111111111111111111111111111111111111111",
  token: "0x0000000000000000000000000000000000000000",
  recipient: "0x2222222222222222222222222222222222222222",
  amount: 100n,
  nonce: 0n,
  deadline: 1800000000n,
};
const variants: Withdrawal[] = [
  { ...withdrawal, chainId: 99801n },
  { ...withdrawal, vault: "0x3333333333333333333333333333333333333333" },
  { ...withdrawal, token: "0x3333333333333333333333333333333333333333" },
  { ...withdrawal, recipient: "0x3333333333333333333333333333333333333333" },
  { ...withdrawal, amount: 101n },
  { ...withdrawal, nonce: 1n },
  { ...withdrawal, deadline: 1800000001n },
];
const seed = new Uint8Array(randomBytes(32));
const key = ml_dsa44.keygen(seed);
try {
  const message = hexToBytes(withdrawalDigest(withdrawal).slice(2));
  const signature = ml_dsa44.sign(message, key.secretKey);
  if (!ml_dsa44.verify(signature, message, key.publicKey))
    throw Error("Local signature verification failed");
  const altered = variants.map((value) => withdrawalDigest(value));
  if (
    altered.some((digest) =>
      ml_dsa44.verify(signature, hexToBytes(digest.slice(2)), key.publicKey),
    )
  )
    throw Error("Signature accepted an altered withdrawal");
  const blob = execFileSync(
    "python",
    [join(root, "vendor/evm-ml-dsa-verifier/prepare/prepare.py")],
    {
      input: bytesToHex(key.publicKey),
      encoding: "utf8",
      maxBuffer: 1024 * 1024,
    },
  ).trim();
  writeFileSync(
    join(root, "fixtures/local-withdrawal.json"),
    JSON.stringify({
      purpose:
        "Local ML-DSA-44 verifier research only; no custody or registered key",
      message: `0x${bytesToHex(message)}`,
      alteredMessages: altered,
      signature: `0x${bytesToHex(signature)}`,
      publicKey: `0x${bytesToHex(key.publicKey)}`,
      blob: `0x${blob}`,
    }),
  );
  console.log(
    "Generated public-only local withdrawal vector. Private key erased from working buffers.",
  );
} finally {
  seed.fill(0);
  key.secretKey.fill(0);
}
