import { NextResponse } from "next/server";
import type {
  MarketAsset,
  MarketSnapshot,
  MontraMarket,
} from "../../../lib/market-types";

const MONTRA_ADDRESS = "0x063f7cc5339f92a5fd7baf3d22233044fda1f327";
const COINGECKO_URL =
  "https://api.coingecko.com/api/v3/simple/price?ids=hyperliquid,usd-coin,ethereum,bitcoin&vs_currencies=usd&include_24hr_change=true";
const MONTRA_URL =
  "https://api.montramarkets.xyz/api/tokens?sort=mcap&limit=10";

async function readJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    next: { revalidate: 30 },
    signal: AbortSignal.timeout(8000),
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("Market provider unavailable");
  const content = await response.text();
  if (content.length > 250000) throw new Error("Market response too large");
  return JSON.parse(content) as unknown;
}
function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}
function number(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function montraMarkets(value: unknown): MontraMarket[] {
  const tokens = record(value).tokens;
  if (!Array.isArray(tokens)) return [];
  const seen = new Set<string>();
  return tokens
    .flatMap((entry) => {
      const token = record(entry);
      const address =
        typeof token.address === "string" ? token.address.toLowerCase() : "";
      const symbol =
        typeof token.symbol === "string" ? token.symbol.slice(0, 16) : "";
      const name =
        typeof token.name === "string" ? token.name.slice(0, 60) : "";
      const priceUsd = number(token.priceUsd);
      if (
        !/^0x[0-9a-f]{40}$/.test(address) ||
        !symbol ||
        !name ||
        priceUsd === null ||
        priceUsd < 0 ||
        seen.has(address)
      )
        return [];
      seen.add(address);
      return [
        {
          address,
          symbol,
          name,
          priceUsd,
          change24hPct: number(token.change24hPct),
        },
      ];
    })
    .slice(0, 10);
}
export async function GET() {
  const [coinResult, montraResult] = await Promise.allSettled([
    readJson(COINGECKO_URL),
    readJson(MONTRA_URL),
  ]);
  const coin =
    coinResult.status === "fulfilled" ? record(coinResult.value) : {};
  const topMarkets =
    montraResult.status === "fulfilled"
      ? montraMarkets(montraResult.value)
      : [];
  const montra = topMarkets.find(
    (token) =>
      token.address === MONTRA_ADDRESS &&
      token.symbol.toUpperCase() === "MONTRA",
  );
  const definitions = [
    ["HYPE", "Hyperliquid", "hyperliquid"],
    ["USDC", "USD Coin", "usd-coin"],
    ["ETH", "Ethereum", "ethereum"],
    ["BTC", "Bitcoin", "bitcoin"],
  ] as const;
  const assets: MarketAsset[] = definitions.map(([symbol, name, id]) => {
    const quote = record(coin[id]);
    return {
      symbol,
      name,
      priceUsd: number(quote.usd),
      change24hPct: number(quote.usd_24h_change),
      source: "CoinGecko",
    };
  });
  assets.push({
    symbol: "MONTRA",
    name: "Montra",
    priceUsd: montra?.priceUsd ?? null,
    change24hPct: montra?.change24hPct ?? null,
    source: "Montra",
  });
  const snapshot: MarketSnapshot = {
    assets,
    topMarkets,
    updatedAt:
      coinResult.status === "fulfilled" || montraResult.status === "fulfilled"
        ? new Date().toISOString()
        : null,
    sources: {
      coingecko: coinResult.status === "fulfilled",
      montra: montraResult.status === "fulfilled",
    },
  };
  return NextResponse.json(snapshot, {
    headers: {
      "Cache-Control": "public, s-maxage=25, stale-while-revalidate=20",
    },
  });
}
