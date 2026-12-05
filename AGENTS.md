# QVault engineering rules

- This is a non-custodial research prototype targeting Elysium 99901. Never substitute chain 999.
- No production custody, verifier stub, ECDSA fallback, upgrade/admin drain, or mainnet deployment.
- A passing onchain verifier feasibility gate, independent audit, and separate human authorization are required before custody.
- Never log, persist in browser storage, transmit, or commit private keys or backups.
- Use strict TypeScript, pnpm, Conventional Commits, feature branches, and draft PRs.
- Run lint, typecheck, unit tests, build, Playwright and relevant Forge tests before reporting success.
- Distinguish measured offchain results from onchain gas. Never invent benchmarks or balances.
