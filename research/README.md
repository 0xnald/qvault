# Reproducible verifier research

The web application uses the local QVault ABI and key preparation code. The pinned external Solidity verifier is used in local integration tests; it is not bundled into the web application.

## Local withdrawal authorization proof

Run `pnpm research:withdrawal` after the pinned vendor checkout below is available. It generates a fresh disposable ML-DSA-44 key in memory, signs the SDK's domain-separated withdrawal digest, prepares the public key for the actual EVM research verifier, and runs Forge tests. The valid message must pass; changing chain, vault, token, recipient, amount, nonce, or deadline must fail. The generated file `fixtures/local-withdrawal.json` contains only public material and is ignored by Git. No funds, vault contract, wallet, or mainnet RPC are involved.

The local application key flow uses ML-DSA-44. `pnpm research:local-vault` runs the full vault flow against Anvil on chain 99901. `tsx research/run_vault_demo.ts` runs the Forge integration and rejection tests with an ephemeral key. Both are local only. Mainnet deployment, key registration validation, and Elysium transaction cost remain separate work.

```sh
git clone https://github.com/fireblocks-labs/evm-ml-dsa-verifier.git research/vendor/evm-ml-dsa-verifier
git -C research/vendor/evm-ml-dsa-verifier checkout cca262b537a5ac2ee55efb427e5c61de0308e566
python research/prepare_benchmark.py
forge test --root research --gas-report -vv
pnpm benchmark
```

The pinned upstream source is MIT licensed, unaudited, and has an explicit public-key registration assumption. Its license stays in the ignored clone. Source provenance is https://github.com/fireblocks-labs/evm-ml-dsa-verifier/tree/cca262b537a5ac2ee55efb427e5c61de0308e566. This is not an endorsement or a production selection.

`fixtures/acvp-mldsa44.json` is a public-only extraction of 15 official sigVer and 3 empty-context sigGen cases from the pinned upstream NIST corpus. Private fields are explicitly excluded. Standard context-aware Noble verification uses each case's official verdict. The EVM verifier accepts only empty context, so nonempty-context cases correctly reject at that interface. Do not count those context rejections as full adversarial signature coverage.

`fixtures/ml-dsa-official.json` and `slh-dsa-official.json` come directly from NIST ACVP-Server. They contain public verification data only, with source URLs and whole-source SHA-256 digests. `scripts/fetch-vectors.py` refreshes them explicitly; review any change rather than silently updating CI vectors.

The local Forge harness compiles solc 0.8.30 with via-IR, optimization 10,000 and Cancun execution rules. It deploys real helper/key bytecode using CREATE inside Forge; no `vm.etch` substitute and no accepting mock are used. It never contacts or transacts on mainnet. The reported function-call gas is `vm.lastCallGas().gasTotalUsed`; test-body gas includes JSON parsing, fixture memory and deployments and is not withdrawal gas. The gas-report aggregate mixes early rejection cases and valid signatures; do not quote its average as normal verification cost.

`results/offchain.json` is a single cold local timing sample for each candidate. It is neither a statistical performance study nor onchain gas. `results/onchain.txt` records actual local EVM verifier tests. Elysium-specific sequencer limits, fee calculation, registration validation and full custody integration remain release blockers.
