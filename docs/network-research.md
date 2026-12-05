# Elysium network research — 2026-12-05

Primary sources inspected directly:

- https://elysium.kinetiq.xyz/docs/connecting-to-elysium.md
- https://elysium.kinetiq.xyz/docs/building-on-elysium.md
- https://elysium.kinetiq.xyz/docs/what-is-elysium.md

The official connection table specifies mainnet 99901 and testnet 99801, HYPE gas, and the official explorer. Mainnet RPC `https://rpc.elysium.kinetiq.xyz` answered an actual `eth_chainId` request with `0x1863d` (99901). A subsequent latest block request returned block `0x1134e77`, base fee `0x1dcd6500`, and gasLimit `0x4000000000000`. That large Orbit header value must NOT be interpreted as practical per-transaction execution capacity. Effective transaction limits, sequencer input limits and sustained RPC reliability are not yet established.

Docs identify stock ArbOS 61, with opt-in HyperCore interfaces planned separately. They do not document an SLH-DSA or ML-DSA precompile. Absence of documentation is not proof of impossibility; do not borrow addresses or gas schedules from another chain. Generic EVM support is insufficient evidence of feasible PQ verification.

Alchemy is the documented recommended production provider. This app takes a server-only ELYSIUM_RPC_URL and validates chain ID at runtime. There is no fallback to HyperEVM. Public endpoints are shared infrastructure, not a reliability guarantee. No ERC-20 address is enabled until provenance and onchain metadata are verified.
