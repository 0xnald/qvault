"use client";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { MarketSnapshot } from "../lib/market-types";
const empty: MarketSnapshot = {
  assets: [],
  topMarkets: [],
  updatedAt: null,
  hypeSpotCoin: null,
  sources: { coingecko: false, montra: false, hyperliquid: false },
};
export function useMarkets(streaming = false) {
  const client = useQueryClient();
  const query = useQuery<MarketSnapshot>({
    queryKey: ["market-snapshot"],
    queryFn: async () => {
      const response = await fetch("/api/markets", { cache: "no-store" });
      if (!response.ok) throw Error("Markets unavailable");
      return response.json() as Promise<MarketSnapshot>;
    },
    refetchInterval: 30000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    staleTime: 20000,
    retry: 1,
  });
  const market = query.data ?? empty;
  const spotCoin = market.hypeSpotCoin;
  const usdcUsd = market.assets.find(
    (asset) => asset.symbol === "USDC",
  )?.priceUsd;
  useEffect(() => {
    if (!streaming || !spotCoin || !usdcUsd || usdcUsd <= 0) return;
    let socket: WebSocket | null = null;
    let retry: ReturnType<typeof setTimeout> | null = null;
    let attempt = 0,
      disposed = false;
    const connect = () => {
      if (disposed || document.hidden) return;
      try {
        socket = new WebSocket("wss://api.hyperliquid.xyz/ws");
        socket.onopen = () => {
          attempt = 0;
          socket?.send(
            JSON.stringify({
              method: "subscribe",
              subscription: { type: "allMids" },
            }),
          );
        };
        socket.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data) as {
              channel?: string;
              data?: { mids?: Record<string, string> };
            };
            if (message.channel !== "allMids") return;
            const quote = Number(message.data?.mids?.[spotCoin]);
            if (!Number.isFinite(quote) || quote <= 0) return;
            client.setQueryData<MarketSnapshot>(
              ["market-snapshot"],
              (previous) =>
                previous
                  ? {
                      ...previous,
                      updatedAt: new Date().toISOString(),
                      assets: previous.assets.map((asset) =>
                        asset.symbol === "HYPE"
                          ? {
                              ...asset,
                              priceUsd: quote * usdcUsd,
                              source: "Hyperliquid",
                            }
                          : asset,
                      ),
                    }
                  : previous,
            );
          } catch {
            /* ignore malformed external message */
          }
        };
        socket.onerror = () => socket?.close();
        socket.onclose = () => {
          if (!disposed && !document.hidden)
            retry = setTimeout(connect, Math.min(30000, 1000 * 2 ** attempt++));
        };
      } catch {
        /* HTTP polling remains active */
      }
    };
    const visibility = () => {
      if (document.hidden) {
        socket?.close();
        if (retry) clearTimeout(retry);
      } else connect();
    };
    connect();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", visibility);
      if (retry) clearTimeout(retry);
      socket?.close();
    };
  }, [client, streaming, spotCoin, usdcUsd]);
  const stale =
    !market.updatedAt ||
    Date.now() - new Date(market.updatedAt).getTime() > 120000;
  return {
    ...market,
    stale,
    stream: streaming && spotCoin ? "streaming or polling" : "polling",
  };
}
export function formatUsd(value: number | null): string {
  if (value === null) return "Unavailable";
  if (value === 0) return "$0.00";
  if (value < 0.01) return "$" + value.toPrecision(3);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}
export function MarketTicker() {
  const market = useMarkets();
  if (!market.topMarkets.length)
    return (
      <section className="market-ticker ticker-unavailable" role="status">
        Montra market prices temporarily unavailable
      </section>
    );
  const items = market.topMarkets.map((token) => (
    <span className="ticker-token" key={token.address}>
      <strong>{token.symbol}</strong> <span>{formatUsd(token.priceUsd)}</span>
      {token.change24hPct !== null && (
        <span className={token.change24hPct >= 0 ? "price-up" : "price-down"}>
          {token.change24hPct >= 0 ? "+" : ""}
          {token.change24hPct.toFixed(2)}%
        </span>
      )}
    </span>
  ));
  return (
    <section
      className="market-ticker"
      aria-label="Top Montra tokens, live market prices"
    >
      <span className="ticker-label">
        MONTRA MARKETS <span className="live-dot" />
      </span>
      <div className="ticker-window">
        <div className="ticker-track">
          <div className="ticker-group">{items}</div>
          <div className="ticker-group" aria-hidden="true">
            {items}
          </div>
        </div>
      </div>
      {market.stale && <span className="market-stale">STALE</span>}
    </section>
  );
}
