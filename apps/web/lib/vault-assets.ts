import type { Address } from "viem";

// Chain 99901 contracts, verified against symbol(), decimals(), and code on 2026-12-07.
// ETH and BTC here are Unit tokens (UETH and UBTC), not native assets.
export const vaultAssets = [
  { symbol: "HYPE", label: "HYPE", address: "0x0000000000000000000000000000000000000000", decimals: 18 },
  { symbol: "USDC", label: "USDC", address: "0xb47c4c8f73f009cc0c0d3f92b388d13e293f0b65", decimals: 6 },
  { symbol: "ETH", label: "ETH (UETH)", address: "0x7a66a75fe41bc26867c17fe1bc7d1c076ebd4ecd", decimals: 18 },
  { symbol: "BTC", label: "BTC (UBTC)", address: "0xe9c29585eae4b9a55b02a9605aea892b40d972e8", decimals: 8 },
] as const satisfies readonly { symbol: string; label: string; address: Address; decimals: number }[];

export type VaultAsset = (typeof vaultAssets)[number];
export type VaultAssetSymbol = VaultAsset["symbol"];
export const vaultAsset = (symbol: VaultAssetSymbol) => vaultAssets.find((asset) => asset.symbol === symbol)!;
