import { formatUnits } from "viem";
import type { MarketAsset } from "./market-types";
import { vaultAssets, type VaultAssetSymbol } from "./vault-assets";

export type VaultBalances = Record<VaultAssetSymbol, string>;

export interface TvlSnapshot {
  balances: VaultBalances;
  vaultCount: number;
  blockNumber: string;
  updatedAt: string;
}

export function valueVaultBalances(
  balances: VaultBalances,
  prices: MarketAsset[],
): number | null {
  let total = 0;
  for (const asset of vaultAssets) {
    const raw = BigInt(balances[asset.symbol]);
    if (raw === 0n) continue;
    const price = prices.find((item) => item.symbol === asset.symbol)?.priceUsd;
    if (
      price === null ||
      price === undefined ||
      !Number.isFinite(price) ||
      price <= 0
    )
      return null;
    total += Number(formatUnits(raw, asset.decimals)) * price;
  }
  return Number.isFinite(total) ? total : null;
}
