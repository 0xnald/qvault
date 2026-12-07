# QVault contracts

`QVaultFactory` creates one vault per calling wallet. A vault supports native Elysium asset and ERC-20 deposits, and withdrawals authorized by an ML-DSA-44 signature checked by the pinned Fireblocks EVM verifier. The signed digest binds the chain, vault, asset, recipient, amount, nonce and deadline.

The public key is prepared offchain, deployed as bytecode, and its code hash is committed at vault creation. The factory checks the supplied code hash through the vault constructor, but does not prove the key was honestly generated or that its preparation is nondegenerate. This is an unresolved deployment gate for mainnet custody.

Local integration: `pnpm research:local-vault` starts Anvil on chain 99901, deploys the real verifier and factory, then tests native and ERC-20 deposits and withdrawals over RPC. `tsx research/run_vault_demo.ts` runs the Forge tampering, replay, expiry and reentrancy suite with a disposable test key. Neither command deploys to mainnet.
