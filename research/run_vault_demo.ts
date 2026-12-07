/** Runs the real local verifier and vault with an ephemeral test key. No secret is written. */
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const researchRoot = dirname(fileURLToPath(import.meta.url));
const seed = randomBytes(32);
try {
  const result = spawnSync(
    "forge",
    ["test", "--root", researchRoot, "--match-contract", "QVaultIntegrationTest", "--ffi", "-vv"],
    {
      cwd: resolve(researchRoot, ".."),
      env: { ...process.env, QVAULT_LOCAL_TEST_SEED: seed.toString("hex") },
      stdio: "inherit",
      windowsHide: true,
    },
  );
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  seed.fill(0);
}
