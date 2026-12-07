# QVault V2 implementation notes

## Scope

The V2 frontend introduces a near-black design system, responsive sticky navigation, an interactive SVG lattice, a live market reference chart, Elysium RPC telemetry, and a Quantum Lab. Wallet connection, local ML-DSA-44 version 2 key backup, chain ID 99901, and custody gates remain in place. The public app no longer collects waitlist email addresses.

The SVG lattice is an illustrative geometric model. It does not run a quantum computation. It pauses when offscreen or when the tab is hidden and respects reduced motion. Motion is used only for the interactive authorization story transition.

## Market data

- The market API fetches CoinGecko USD reference quotes, Montra's public top-token feed, and Hyperliquid spot metadata. The HYPE/USDC spot pair is found from live token and pair metadata rather than assumed from a hardcoded index.
- HYPE/USDC is converted to USD with the current CoinGecko USDC/USD quote. If either input is missing, the HYPE CoinGecko quote is the fallback. USDC is never fixed to $1.
- The dashboard subscribes to Hyperliquid's allMids WebSocket feed for the verified spot pair. TanStack Query shares the 30-second HTTP polling result with the ticker. The socket reconnects with backoff and closes when the page is hidden.
- The market history API fetches Hyperliquid candleSnapshot data for HYPE/USDC. The chart is a market price chart, not a portfolio value or return chart.
- Market data is indicative. It is not an executable Elysium trading quote. Failed providers produce unavailable or stale states.

References: [Hyperliquid info endpoint](https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/info-endpoint), [Hyperliquid spot metadata](https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/info-endpoint/spot), [Hyperliquid WebSocket subscriptions](https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/websocket/subscriptions), [Montra public API](https://github.com/Montra-XYZ/montra-docs-hub/blob/main/docs/for-builders/api.md).

## Network and custody boundaries

The network API reads chain ID, latest block, and gas price from the configured Elysium RPC. It rejects a chain other than 99901. The UI reports latency and data freshness; it does not synthesize vault transactions or verification events.

The deployed factory creates one vault per wallet on Elysium mainnet. The dashboard reads native HYPE, USDC, UETH and UBTC balances from the wallet and vault, and estimates vault USD value from live reference prices. Deposit and withdrawal forms use verified token addresses, balances and MAX controls. Withdrawal decrypts the wallet's locally saved backup with its password, checks the prepared-key hash against the vault and signs a nonce-bound request. The displayed USD value is indicative; market data is separate from onchain balances.

The Quantum Lab uses disposable local ECDSA P-256 and ML-DSA-44 keys on test messages. It measures local verification time, signature size, SHA-256 digest and public-key fingerprint. It neither uses a real wallet nor simulates a real quantum attack. Keys are not exported or persisted; the ML-DSA secret is erased after the run.

## Visual review

- [Before: app](screenshots/v2-before-app.png)
- [After: landing](screenshots/v2-after-landing.png)
- [After: desktop app](screenshots/v2-after-app-desktop.png)
- [After: mobile app](screenshots/v2-after-app-mobile.png)
- [After: Quantum Lab](screenshots/v2-after-lab.png)

Screenshots were captured in Chromium. Live external feeds can be unavailable in a capture; the UI displays that state honestly.
