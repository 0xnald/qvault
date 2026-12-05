# Contributing

Read AGENTS.md and the threat model. Use feature branches and small Conventional Commits. Run pnpm lint, pnpm typecheck, pnpm test, pnpm build and pnpm test:e2e. Record what actually ran. UI changes need desktop/mobile screenshots; security changes need negative tests and a trust-boundary explanation.

Draft PRs must describe behavior, tests and security impact. Do not submit secrets, real-user backups, invented benchmarks or an accepting verifier mock. Do not enable custody just to make an interface interactive. External verifier experiments remain isolated until their feasibility and security gates are satisfied.
