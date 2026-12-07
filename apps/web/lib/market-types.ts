export type MarketAssetSymbol = "HYPE" | "USDC" | "ETH" | "BTC" | "MONTRA";
export interface MarketAsset {
  symbol: MarketAssetSymbol;
  name: string;
  priceUsd: number | null;
  change24hPct: number | null;
  source: "CoinGecko" | "Montra" | "Hyperliquid";
}
export interface MontraMarket {
  address: string;
  name: string;
  symbol: string;
  priceUsd: number;
  change24hPct: number | null;
}
export interface MarketSnapshot {
  assets: MarketAsset[];
  topMarkets: MontraMarket[];
  updatedAt: string | null;
  hypeSpotCoin: string | null;
  sources: { coingecko: boolean; montra: boolean; hyperliquid: boolean };
}
