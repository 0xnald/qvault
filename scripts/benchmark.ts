import { ml_dsa65 } from "../packages/crypto/node_modules/@noble/post-quantum/ml-dsa.js";
import { slh_dsa_sha2_128s } from "../packages/crypto/node_modules/@noble/post-quantum/slh-dsa.js";
import { writeFileSync, mkdirSync } from "node:fs";
const results = [];
const message = new TextEncoder().encode(
  "QVault research benchmark: not an authorization",
);
for (const [algorithm, scheme] of [
  ["ML-DSA-65", ml_dsa65],
  ["SLH-DSA-SHA2-128s", slh_dsa_sha2_128s],
] as const) {
  const start = performance.now();
  const keys = scheme.keygen();
  const generated = performance.now();
  const signature = scheme.sign(message, keys.secretKey);
  const signed = performance.now();
  const valid = scheme.verify(signature, message, keys.publicKey);
  const verified = performance.now();
  if (!valid) throw Error("Benchmark signature failed");
  results.push({
    algorithm,
    publicKeyBytes: keys.publicKey.length,
    signatureBytes: signature.length,
    keygenMs: generated - start,
    signMs: signed - generated,
    verifyMs: verified - signed,
    onchainGas: null,
  });
  keys.secretKey.fill(0);
}
mkdirSync("research/results", { recursive: true });
const output = {
  runtime: process.version,
  platform: process.platform,
  library: "@noble/post-quantum 0.7.1",
  method:
    "Single cold local sample; not a statistical benchmark or onchain measurement",
  results,
};
writeFileSync(
  "research/results/offchain.json",
  JSON.stringify(output, null, 2) + "\n",
);
console.log(JSON.stringify(output, null, 2));
