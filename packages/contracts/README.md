# Contract feasibility gate

No custody contracts are implemented or deployed. The build specification explicitly requires a sound onchain verifier before QVault and QVaultFactory. IPQVerifier is an interface, not a cryptographic implementation. Do not deposit assets to it or treat compilation as verification.

Candidate verifier benchmarks live under research. Vendor experiments are excluded from application imports. Custody unit/fuzz/invariant tests, transfer edge cases, replay enforcement and gas exhaustion remain blocked until a verifier passes the gate. There is deliberately no mock accepting verifier or wallet-only withdrawal substitute.
