# Architecture and feasibility gate

QVault is a research prototype, not a released custody product. Browser → read-only Next.js RPC gateway → Elysium. Wallet connection grants no vault authorization. Local signing and encrypted recovery run entirely in the browser; there is no secret-handling backend, analytics, or key storage service.

## Trust boundaries

The browser, extensions, OS, dependencies and delivered JavaScript can compromise keys. An encrypted export protects a file at rest, not an unlocked device. A wallet pays network fees; an independent PQ key would authorize exact withdrawals. An RPC can lie or censor. Elysium settlement, sequencer, DA, bridges and token administrators remain external trust assumptions.

## Intended withdrawal sequence

1. Read chain, vault, nonce, token balance and gas estimate from a validated endpoint.
2. User confirms exact token, amount, recipient and deadline.
3. Locally encode the domain-separated instruction (see SDK), then sign with a PQ key.
4. An untrusted fee payer submits the same instruction and signature.
5. An immutable vault verifies the signature onchain, validates deadline/nonce/balance, increments nonce, then transfers using reentrancy protection and SafeERC20.
6. UI tracks submission, inclusion and confirmations separately; sequencer inclusion is not settlement finality.

## Custody gate

QVaultFactory, QVault and the pinned ML-DSA-44 verifier are deployed on Elysium mainnet. The deployment manifest records their addresses and runtime hashes. The browser app can create a vault, deposit and withdraw with local ML-DSA-44 authorization. Independent review and prepared-key registration validation remain open work; see `docs/cryptography.md`.

## Components

- apps/web: Next.js pages, wallet hooks, bounded read gateway, encrypted wallet backup and vault transactions.
- packages/crypto: standard-library signing, bounded encrypted backup/import and fingerprints.
- packages/sdk: chain definitions, strict instruction encoding, bounded event pagination.
- packages/ui: shared logo and button primitives.
- packages/contracts: QVault and QVaultFactory with native and exact-transfer ERC-20 deposit and ML-DSA-44 withdrawal verification.
- scripts: reproducible network checks, offchain benchmarks and deployment preflight.

No indexer or database is required before custody is enabled. Future events must be queried in bounded pages; direct token transfers and forced native transfers cannot be inferred solely from vault deposit events.
