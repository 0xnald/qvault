# Cryptography decision record — research gate

Status: **deployed on Elysium mainnet; independent review and prepared-key registration validation remain open** (2026-12-08). The deployed verifier uses ML-DSA-44.

## Standard and local key path

The local key flow uses `@noble/post-quantum` 0.7.1 to generate and sign with ML-DSA-44 (NIST FIPS 204). Its public key is 1,312 bytes; its signature is 2,420 bytes. Version 2 encrypted backups retain the 32-byte KeyGen seed under PBKDF2-SHA-256 (600,000 iterations) and AES-256-GCM with a version- and algorithm-bound AAD. Version 1 ML-DSA-65 backups are rejected with an explicit rekey message; the seed is never silently reinterpreted as an ML-DSA-44 key. Local round-trip and official ACVP verification tests pass, but this is neither a validated cryptographic module nor onchain authorization.

## EVM candidate

The isolated Fireblocks research verifier at commit `cca262b537a5ac2ee55efb427e5c61de0308e566` accepts **ML-DSA-44** signatures (1,312-byte public key, 2,420-byte signature), pure mode with empty context. A local public-only vector generated from the same SDK withdrawal digest passes the real EVM verifier; changing chain, vault, token, recipient, amount, nonce, or deadline fails. This proves message-format interoperability in the local harness only. It does not validate key registration or custody safety.

Our local Forge research harness ran 18 public ACVP-derived cases against the real EVM verifier: 3 empty-context valid cases accepted, 15 context-bound cases rejected at this interface. It also ran malformed-key rejection and 256 wrong-sized-key fuzz cases. Three valid verifier calls recorded 2,141,659, 2,804,429 and 2,224,564 gas in the local Cancun EVM. The test-body gas includes expensive fixture parsing/deployment and is **not** normal verification gas. These figures exclude calldata, key registration, QVault policy checks, token transfers, L2 fee accounting and settlement. The upstream 1,226,311-gas headline is a different fixture/toolchain measurement; neither figure establishes Elysium transaction feasibility.

The upstream verifier is unaudited. Its 20,545-byte prepared-key data contract must be validated byte for byte against the original canonical public key, bound by `EXTCODEHASH`, and rechecked at use. Its safety report documents key-free-forgeable degenerate keys. Proof of possession and proofs about the secret key do not reject that class. A complete registration path must bind the key to FIPS 204 KeyGen seed generation, or provide an independently reviewed equivalent proof while never exposing the seed. A coefficient heuristic alone is insufficient. See the pinned upstream `docs/SAFETY.md` section 3.1.

## Alternative

SLH-DSA-SHA2-128s (NIST FIPS 205) is also locally benchmarked with a 32-byte public key and 7,856-byte signature. Official ACVP vectors pass in the JavaScript library. No audited or verified Elysium onchain implementation has been integrated. Large calldata and actual gas need measurement.

## Gate to custody contracts

1. Choose one parameter set shared end to end by signer, backup, verifier and UI; pin formats and context/domain rules.
2. Validate official positive/negative ACVP vectors onchain, plus changed amounts, recipient, chain, vault, nonce, deadline and malformed signatures.
3. Implement and independently review registration, prepared-key validation, code-hash binding and anti-degeneracy proof. Never rely on a server verdict.
4. Measure full transaction and calldata costs on a target-equivalent isolated environment, then confirm practical Elysium RPC/sequencer limits with the network provider. Header `gasLimit` is not a transaction allowance.
5. Only then implement immutable QVault/Factory custody and its fuzz/invariant suite, followed by audit and separate mainnet authorization.

Sources: [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final), [FIPS 205](https://csrc.nist.gov/pubs/fips/205/final), [candidate verifier](https://github.com/fireblocks-labs/evm-ml-dsa-verifier/tree/cca262b537a5ac2ee55efb427e5c61de0308e566), [Elysium connection guide](https://elysium.kinetiq.xyz/docs/connecting-to-elysium.md).
