# Deployment runbook

## Current gate

No mainnet custody deployment is authorized or available. `pnpm exec tsx scripts/deployment-preflight.ts` reports blockers and exits nonzero. It has no broadcast option. `deployments/elysium-mainnet.json` intentionally contains null addresses. Do not publish a guessed address or enable a deposit transaction.

## Local setup

Use Node 24 LTS, pnpm 11.25.0 and Foundry. Copy `.env.example` to `apps/web/.env.local`, then `pnpm install --frozen-lockfile`, `pnpm dev`. Environment files are ignored. The server uses ELYSIUM_RPC_URL; keep provider secrets server-only. Never put deployer keys in application configuration. Public RPC is acceptable for development, not an SLA.

## Isolated research

Clone the pinned verifier as described in research/README.md. Run its public ACVP benchmark only in the local Forge VM. No real funds are required. A local Anvil chain would use chain ID 31337; a staging network must have its own manifests and verified RPC. Elysium testnet uses 99801 and must never inherit mainnet addresses.

## Mainnet release checklist

1. Select the production parameter set only after onchain standard-vector, malformed-input, gas-exhaustion and key-registration validation. Obtain independent cryptographic review.
2. Implement immutable QVault/Factory using reviewed OpenZeppelin transfer and reentrancy guards. No ECDSA-only recovery, admin drain, fees or upgrade proxy.
3. Complete unit, fuzz and invariant tests for replay, cross-chain/vault, expiry, amounts, recipients, ERC-20 edge cases, reentrancy, forced balances, deployment collisions and denial of service.
4. Integrate actual chain reads, gas simulation, explicit recipient confirmation, transaction failure and confirmation states. Treat Orbit sequencer receipts separately from settlement finality.
5. Audit contracts, key generation/backup/recovery, build delivery and dependency provenance; resolve findings and pin exact code hashes and compiler settings.
6. Revalidate Elysium RPC via eth_chainId (99901), latest blocks and provider-specific reliability. Obtain verified transaction/calldata/gas limits from infrastructure operators; header gasLimit alone is insufficient.
7. Verify supported token provenance, bytecode, decimals and upgrade/admin behavior. Keep unsupported tokens out of the UI.
8. Obtain separate explicit human authorization after audit. Record approval evidence in the release process without credentials.
9. Add a separately reviewed broadcast script that checks chain and reviewed manifest, simulates all deployments, reports gas and signs using an external secure signer. This prototype intentionally has no broadcast implementation.
10. Verify source with exact compiler, optimization and constructor arguments using current official explorer settings. Compare deployed runtime hashes; verify factory/verifier immutability and absence of privileged withdrawal paths.
11. Record deployment transactions and block, then run read-only smoke checks. Only after release approval expose deposits. Never use real funds in automated tests.

## Rollback and incident response

Immutable vaults cannot be rolled back or silently patched. Disable frontend actions and publish verified facts during an incident. Do not promise administrator recovery. Migration requires a correctly PQ-authorized withdrawal to a reviewed destination, if the old policy still functions. Frontend rollback does not change existing contract state or eliminate chain, token or bridge risk.
