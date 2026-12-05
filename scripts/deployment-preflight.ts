import { existsSync, readFileSync } from "node:fs";
const manifest = JSON.parse(
  readFileSync("deployments/elysium-mainnet.json", "utf8"),
);
const blockers = [];
if (manifest.chainId !== 99901) blockers.push("Incorrect target chain");
if (!manifest.auditReport) blockers.push("Independent audit is absent");
if (!manifest.verifierCommit)
  blockers.push("Reviewed verifier is not selected");
if (!manifest.humanAuthorization)
  blockers.push("Separate mainnet authorization is absent");
if (!existsSync("packages/contracts/src/QVault.sol"))
  blockers.push("Reviewed custody implementation is absent");
if (!existsSync("packages/contracts/src/QVaultFactory.sol"))
  blockers.push("Reviewed factory implementation is absent");
console.log("QVault deployment preflight — read-only, never broadcasts.");
for (const blocker of blockers) console.log(`BLOCKED: ${blocker}`);
console.log("This prototype does not contain a production broadcast command.");
process.exitCode = blockers.length ? 1 : 0;
