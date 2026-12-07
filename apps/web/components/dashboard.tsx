"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useAccount, useBalance } from "wagmi";
import { formatEther } from "viem";
import {
  KeyRound,
  Activity,
  Vault,
  Info,
  ArrowRight,
} from "lucide-react";
import { Lattice } from "./lattice";
import { Onboarding } from "./onboarding";
import { useKeys } from "./key-context";
import { VaultOperations } from "./vault-operations";
import { useMarkets, formatUsd } from "./market-ticker";
import { NetworkTelemetry } from "./network-telemetry";
import { MarketChart } from "./market-chart";
import { qVaultFactory } from "../lib/factory";

function WalletGas({ hypeUsd }: { hypeUsd: number | null }) {
  const { address } = useAccount();
  const balance = useBalance({
    address,
    chainId: 99901,
    query: { enabled: !!address },
  });
  if (!address)
    return <p>Connect a wallet to read its live Elysium gas balance.</p>;
  if (balance.isPending)
    return <span className="skeleton" aria-label="Reading wallet balance" />;
  if (balance.isError)
    return (
      <p className="error">
        Balance unavailable.{" "}
        <button className="inline-link" onClick={() => balance.refetch()}>
          Retry
        </button>
      </p>
    );
  if (!balance.data) return <p>Balance unavailable.</p>;
  const amount = Number(formatEther(balance.data.value));
  return (
    <>
      <strong className="wallet-gas-value mono">
        {amount.toLocaleString(undefined, { maximumFractionDigits: 5 })} HYPE
      </strong>
      <p>
        {hypeUsd === null
          ? "USD reference unavailable"
          : "≈ " +
            formatUsd(amount * hypeUsd) +
            " at the current reference price"}
      </p>
    </>
  );
}
export function Dashboard({ vaultPage = false }: { vaultPage?: boolean }) {
  const vaultConfigured = !!qVaultFactory;
  const { fingerprint, restored, saved } = useKeys();
  const market = useMarkets(true);
  const [vaultUsd, setVaultUsd] = useState<number | null>(0);
  const prices = useMemo(() => Object.fromEntries(
    market.assets.filter((item) => ["HYPE", "USDC", "ETH", "BTC"].includes(item.symbol))
      .map((item) => [item.symbol, item.priceUsd]),
  ), [market.assets]);
  const hypePrice =
    market.assets.find((item) => item.symbol === "HYPE")?.priceUsd ?? null;
  return (
    <>
      <div className="page-title v2-page-title">
        <div>
          <span className="eyebrow">ELYSIUM MAINNET / PUBLIC APP</span>
          <h1>{vaultPage ? "My vault" : "Your vault, at a glance."}</h1>
          <p>
            {vaultPage
              ? "Your assets and authorization, in one place."
              : "A precise view of your access, your key and the market."}
          </p>
        </div>
        <span className="status-tag">
          <span className="dot" /> {vaultConfigured ? "Vault access" : "Vault transactions unavailable"}
        </span>
      </div>
      <div className="dashboard-grid v2-dashboard-grid">
        <section className="panel balance-panel valuation-panel">
          <div className="balance-art">
            <Lattice decorative />
          </div>
          <div className="valuation-topline">
            <span className="eyebrow">01 / VAULT POSITION</span>
            <span className="status-tag">{vaultConfigured ? "VAULT ACCESS" : "NO DEPLOYED VAULT"}</span>
          </div>
          <div className="balance-label">
            Total vault valuation <Info size={13} />
          </div>
          <div className="balance-value mono">
            {vaultUsd === null ? "—" : vaultUsd.toLocaleString(undefined, { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 })} <small>USD</small>
          </div>
          <div className="balance-sub">
            {vaultConfigured
              ? "Live onchain holdings valued at current USD reference prices."
              : "No vault is deployed or connected to this app. Portfolio value and 24-hour movement require verified onchain holdings."}
          </div>
          <VaultOperations prices={prices} onValuationChange={setVaultUsd} />
          <div className="valuation-footer">
            <div>
              <span>ASSET ALLOCATION</span>
              <strong>{vaultConfigured ? "HYPE · USDC · ETH · BTC" : "No assets"}</strong>
            </div>
            <div>
              <span>PORTFOLIO HISTORY</span>
              <strong>Live onchain balances</strong>
            </div>
          </div>
        </section>
        <section className="panel panel-pad security-card v2-security-card">
          <div className="row between">
            <span className="eyebrow">02 / AUTHORIZATION</span>
            <KeyRound size={19} className="muted" />
          </div>
          <div className="security-glyph">
            <Lattice decorative />
          </div>
          <h2>
            {restored
              ? "Recovery verified locally"
              : fingerprint
                ? "Your local key is ready"
                : "A second key for every withdrawal."}
          </h2>
          <p>
            {restored
              ? "Your encrypted backup was restored and tested on this device."
              : saved
                ? "Enter your creation password to unlock this wallet's saved key."
                : "Create an ML-DSA-44 key and save its encrypted backup for this wallet."}
          </p>
          <div className="status-row">
            <span>Local key</span>
            <span>
              {restored ? "Unlocked this session" : saved ? "Saved locally · locked" : fingerprint ? "Generated this session" : "Not generated"}
            </span>
          </div>
          <div className="status-row">
            <span>Vault policy</span>
            <span>{vaultConfigured ? "Onchain available" : "Not deployed"}</span>
          </div>
          <Onboarding />
          <Link href="/app/lab" className="inline-link">
            Explore Quantum Lab <ArrowRight size={14} />
          </Link>
        </section>
        <div className="span-all">
          <MarketChart />
        </div>
        <section className="panel market-watch-panel">
          <div className="panel-title">
            <div>
              <span className="eyebrow">03 / MARKET DATA</span>
              <h2>Market watchlist</h2>
            </div>
            <span className="market-updated">
              {market.stale
                ? "Data stale / unavailable"
                : "Updated " + new Date(market.updatedAt!).toLocaleTimeString()}
            </span>
          </div>
          <div
            className="asset-table-wrap"
            role="region"
            aria-label="Market watchlist table"
            tabIndex={0}
          >
            <table className="asset-table">
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Market</th>
                  <th>Price (USD)</th>
                  <th>24h</th>
                </tr>
              </thead>
              <tbody>
                {(["HYPE", "USDC", "ETH", "BTC", "MONTRA"] as const).map(
                  (symbol) => {
                    const asset = market.assets.find(
                      (item) => item.symbol === symbol,
                    );
                    return (
                      <tr key={symbol}>
                        <td>
                          <div className="row">
                            <span className="asset-symbol">
                              {symbol.slice(0, 1)}
                            </span>
                            <span className="asset-name">
                              {symbol}
                              <small>{asset?.name ?? symbol}</small>
                            </span>
                          </div>
                        </td>
                        <td className="muted">
                          {asset?.source ??
                            (symbol === "MONTRA" ? "Montra" : "Global")}
                        </td>
                        <td className="mono">
                          {asset ? formatUsd(asset.priceUsd) : "Loading…"}
                        </td>
                        <td
                          className={
                            asset?.change24hPct == null
                              ? "muted"
                              : asset.change24hPct >= 0
                                ? "price-up"
                                : "price-down"
                          }
                        >
                          {asset?.change24hPct == null
                            ? "—"
                            : (asset.change24hPct >= 0 ? "+" : "") +
                              asset.change24hPct.toFixed(2) +
                              "%"}
                        </td>
                      </tr>
                    );
                  },
                )}
              </tbody>
            </table>
          </div>
          <div className="table-note">
            Indicative prices only. Hyperliquid HYPE/USDC spot is converted
            using the current USDC/USD quote. These are not executable Elysium
            prices or vault balances.
          </div>
        </section>
        <div className="v2-side-stack">
          <section className="panel panel-pad wallet-panel">
            <div className="row between">
              <span className="eyebrow">CONNECTED WALLET</span>
              <Vault size={17} className="muted" />
            </div>
            <WalletGas hypeUsd={hypePrice} />
            <p>Native gas balance on Elysium, separate from vault holdings.</p>
          </section>
          <NetworkTelemetry />
        </div>
        <section className="panel span-all activity-panel">
          <div className="panel-title">
            <h2>Recent vault activity</h2>
            <Link href="/app/activity">
              View all <ArrowRight size={13} />
            </Link>
          </div>
          <div className="empty">
            <Activity size={26} />
            <h3>History begins with access.</h3>
            <p>
              Your confirmed vault transactions will appear here.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
