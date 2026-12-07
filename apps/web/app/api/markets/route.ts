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
const HYPERLIQUID_URL = "https://api.hyperliquid.xyz/info";
function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}
function finite(value: unknown): number | null {
  const numeric =
    typeof value === "number" || typeof value === "string"
      ? Number(value)
      : NaN;
  return Number.isFinite(numeric) ? numeric : null;
}
async function readJson(url: string, body?: unknown): Promise<unknown> {
  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: body
      ? { Accept: "application/json", "Content-Type": "application/json" }
      : { Accept: "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    next: { revalidate: 30 },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error("Market provider unavailable");
  const text = await response.text();
  if (text.length > 750000) throw Error("Market response too large");
  return JSON.parse(text) as unknown;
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
      const priceUsd = finite(token.priceUsd);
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
          change24hPct: finite(token.change24hPct),
        },
      ];
    })
    .slice(0, 10);
}
function hypeSpot(value: unknown, usdcUsd: number | null) {
  if (
    !Array.isArray(value) ||
    value.length !== 2 ||
    usdcUsd === null ||
    usdcUsd <= 0
  )
    return null;
  const meta = record(value[0]);
  const tokens = Array.isArray(meta.tokens) ? meta.tokens : [];
  const universe = Array.isArray(meta.universe) ? meta.universe : [];
  const contexts = Array.isArray(value[1]) ? value[1] : [];
  const hype = tokens.map(record).find((token) => token.name === "HYPE");
  const usdc = tokens.map(record).find((token) => token.name === "USDC");
  if (
    !hype ||
    !usdc ||
    typeof hype.index !== "number" ||
    typeof usdc.index !== "number"
  )
    return null;
  const pair = universe
    .map(record)
    .find(
      (item) =>
        Array.isArray(item.tokens) &&
        item.tokens[0] === hype.index &&
        item.tokens[1] === usdc.index,
    );
  if (!pair || typeof pair.index !== "number" || typeof pair.name !== "string")
    return null;
  const context = record(contexts[pair.index]);
  const spotPrice = finite(context.midPx) ?? finite(context.markPx);
  const previous = finite(context.prevDayPx);
  if (spotPrice === null || spotPrice <= 0) return null;
  return {
    coin: pair.name,
    priceUsd: spotPrice * usdcUsd,
    change24hPct:
      previous && previous > 0 ? (spotPrice / previous - 1) * 100 : null,
  };
}
export async function GET() {
  const [coinResult, montraResult, hypeResult] = await Promise.allSettled([
    readJson(COINGECKO_URL),
    readJson(MONTRA_URL),
    readJson(HYPERLIQUID_URL, { type: "spotMetaAndAssetCtxs" }),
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
  const usdcUsd = finite(record(coin["usd-coin"]).usd);
  const hype =
    hypeResult.status === "fulfilled"
      ? hypeSpot(hypeResult.value, usdcUsd)
      : null;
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
      priceUsd: finite(quote.usd),
      change24hPct: finite(quote.usd_24h_change),
      source: "CoinGecko",
    };
  });
  if (hype)
    assets[0] = {
      ...assets[0],
      priceUsd: hype.priceUsd,
      change24hPct: hype.change24hPct,
      source: "Hyperliquid",
    };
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
    hypeSpotCoin: hype?.coin ?? null,
    updatedAt:
      coinResult.status === "fulfilled" ||
      montraResult.status === "fulfilled" ||
      hypeResult.status === "fulfilled"
        ? new Date().toISOString()
        : null,
    sources: {
      coingecko: coinResult.status === "fulfilled",
      montra: montraResult.status === "fulfilled",
      hyperliquid: hype !== null,
    },
  };
  return NextResponse.json(snapshot, {
    headers: {
      "Cache-Control": "public, s-maxage=25, stale-while-revalidate=20",
    },
  });
}
