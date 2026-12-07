"use client";
import { useQuery } from "@tanstack/react-query";
import { useMarkets, formatUsd } from "./market-ticker";
import { useNetwork } from "./network-telemetry";
import { qVaultFactory } from "../lib/factory";
import { valueVaultBalances, type TvlSnapshot } from "../lib/tvl";
export function LiveSignals() {
  const vaultConfigured = !!qVaultFactory;
  const market = useMarkets();
  const network = useNetwork();
  const hype = market.assets.find((asset) => asset.symbol === "HYPE");
  const tvl = useQuery<TvlSnapshot>({
    queryKey: ["qvault-tvl"],
    queryFn: async () => {
      const response = await fetch("/api/tvl", { cache: "no-store" });
      if (!response.ok) throw Error("TVL unavailable");
      return response.json() as Promise<TvlSnapshot>;
    },
    refetchInterval: 30000,
    staleTime: 20000,
    retry: 1,
  });
  const totalUsd = tvl.data
    ? valueVaultBalances(tvl.data.balances, market.assets)
    : null;
  return (
    <section
      className="live-signals wrap"
      aria-label="Live market and network references"
    >
      <div>
        <span>HYPE / USD</span>
        <strong className="mono">{formatUsd(hype?.priceUsd ?? null)}</strong>
      </div>
      <div>
        <span>QVAULT TVL / USD</span>
        <strong className="mono">{formatUsd(totalUsd)}</strong>
      </div>
      <div>
        <span>ELYSIUM BLOCK</span>
        <strong className="mono">
          {network.blockNumber?.toLocaleString() ?? "Unavailable"}
        </strong>
      </div>
      <div>
        <span>QVAULT ACCESS</span>
        <strong>{vaultConfigured ? "Onchain vault" : "Public app"}</strong>
      </div>
    </section>
  );
}
