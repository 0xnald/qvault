# Security status

Unaudited research preview. No custody deployment, production authorization or audit claims. The intended withdrawal policy is described in architecture.md; it is not yet enforced by a deployed QVault contract.

Key generation/signing use @noble/post-quantum 0.7.1. Encryption uses browser WebCrypto. This is not a FIPS-validated module claim. Source delivery, browser/extension/OS integrity, random generation and passphrase strength are trusted. No analytics or third-party key service is included. Only theme preference is deliberately persisted by the app; wallet connection libraries may persist public connection metadata.

Local keys are kept in a ref rather than rendered state, cleared on lock, account change, disconnect and page exit. Best-effort overwriting does not guarantee erasure from a JavaScript runtime or OS memory. Passwords are cleared from the form after use and on dialog close. Backup import is local and bounded; a corrupt file, altered metadata, unsupported KDF/version or wrong password fails closed.

The read-only RPC gateway validates chain ID and permits only chain ID, block number, gas price and native wallet balance. It does not accept arbitrary eth_call or sendRawTransaction requests. Deploy behind infrastructure-level rate limits before public hosting to avoid public RPC abuse. Production CSP and wallet-extension compatibility need dedicated review before secrets protecting value are handled.

Report suspected issues privately using GitHub's security advisory flow if enabled: https://github.com/0xnald/qvault/security/advisories/new. If unavailable, contact the repository owner privately through an established verified channel; do not publish exploit details or key material. No unverified security contact address is invented here.
