"use client";
import { useMarkets, formatUsd } from "./market-ticker";
import { useNetwork } from "./network-telemetry";
export function LiveSignals() {
  const market = useMarkets();
  const network = useNetwork();
  const hype = market.assets.find((asset) => asset.symbol === "HYPE");
  const montra = market.assets.find((asset) => asset.symbol === "MONTRA");
  return (
    <section
      className="live-signals wrap"
      aria-label="Live market and network references"
    >
      <div>
        <span>HYPE / USD</span>
        <strong className="mono">{formatUsd(hype?.priceUsd ?? null)}</strong>
        <small>{hype?.source ?? "Market feed unavailable"}</small>
      </div>
      <div>
        <span>MONTRA / USD</span>
        <strong className="mono">{formatUsd(montra?.priceUsd ?? null)}</strong>
        <small>Montra market reference</small>
      </div>
      <div>
        <span>ELYSIUM BLOCK</span>
        <strong className="mono">
          {network.blockNumber?.toLocaleString() ?? "Unavailable"}
        </strong>
        <small>{network.stale ? "RPC unavailable" : "Live chain 99901"}</small>
      </div>
      <div>
        <span>QVAULT ACCESS</span>
        <strong>Private beta</strong>
        <small>Deposits and withdrawals waitlisted</small>
      </div>
    </section>
  );
}
