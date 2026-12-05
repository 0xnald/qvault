# Threat model

## Intended protection

An independently verified PQ withdrawal policy is intended to resist an attacker who can forge conventional wallet signatures but does not possess the PQ private key. All withdrawal fields, including operation, chain, vault, nonce and deadline, must be signed. An untrusted relayer cannot alter them. This prototype does not yet provide that onchain protection.

## Unprotected threats

Malware, malicious browser extensions, phishing, compromised build delivery, leaked backups with weak passwords, loss of the only backup, compromised destination wallets, token admin freezes/mints/upgrades, bridge failure, sequencer censorship, settlement attacks and chain reorganization remain risks. Quantum-safe authorization does not make Elysium or its dependencies quantum-safe. Hash-based signatures and lattice signatures also depend on cryptographic assumptions.

## Key compromise and recovery

The conventional wallet must never recover or rotate the PQ key by itself. No support operator can reset it. Loss of the key and backup may permanently remove access. Rotation is omitted until an equally strong authorization scheme is implemented and tested. In-memory JavaScript buffers are cleared where possible, but garbage collection and copies prevent a guarantee of forensic erasure.

## Hostile inputs

Reject malformed signatures, oversized imports, unrecognized algorithm/version/KDF, modified ciphertext, invalid instruction fields and incorrect network IDs. Bound RPC response size, request time and event ranges. UI must distinguish missing data from zero balances. No success notification is evidence of a settled transaction.

## Release blockers

Independent verifier review and standardized onchain vectors; full custody/reentrancy/ERC-20/replay invariants; gas and transaction-size headroom; backup review; browser/mobile wallet testing; supply-chain review; independent audit; human authorization. No production deposits before all gates pass.
