import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { ml_dsa44 } from "../packages/crypto/node_modules/@noble/post-quantum/ml-dsa.js";
import { bytesToHex, hexToBytes } from "../packages/crypto/node_modules/@noble/hashes/utils.js";

const seedHex = process.env.QVAULT_LOCAL_TEST_SEED;
if (!/^[0-9a-f]{64}$/i.test(seedHex ?? "")) throw Error("Missing ephemeral local test seed");
const seed = hexToBytes(seedHex);
const key = ml_dsa44.keygen(seed);
try {
  if (process.argv[2] === "blob") {
    const prepared = execFileSync(
      "python",
      [join(dirname(fileURLToPath(import.meta.url)), "vendor/evm-ml-dsa-verifier/prepare/prepare.py")],
      { input: bytesToHex(key.publicKey), encoding: "utf8", maxBuffer: 1024 * 1024 },
    ).trim();
    process.stdout.write(`0x${prepared}`);
  } else if (process.argv[2] === "sign") {
    const digest = process.argv[3];
    if (!/^0x[0-9a-f]{64}$/i.test(digest ?? "")) throw Error("Expected a 32-byte digest");
    process.stdout.write(`0x${bytesToHex(ml_dsa44.sign(hexToBytes(digest.slice(2)), key.secretKey))}`);
  } else {
    throw Error("Expected blob or sign");
  }
} finally {
  seed.fill(0);
  key.secretKey.fill(0);
}
