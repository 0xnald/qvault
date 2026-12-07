"use client";
import { useEffect, useState } from "react";
import type { MarketSnapshot } from "../lib/market-types";

const empty: MarketSnapshot = {
  assets: [],
  topMarkets: [],
  updatedAt: null,
  sources: { coingecko: false, montra: false },
};
export function useMarkets() {
  const [market, setMarket] = useState<MarketSnapshot>(empty);
  useEffect(() => {
    let active = true;
    const update = async () => {
      try {
        const response = await fetch("/api/markets", { cache: "no-store" });
        if (!response.ok) throw new Error("Market data unavailable");
        const data = (await response.json()) as MarketSnapshot;
        if (active) setMarket(data);
      } catch {
        if (active) setMarket(empty);
      }
    };
    void update();
    const timer = window.setInterval(() => {
      void update();
    }, 30000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);
  return market;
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
    </section>
  );
}
