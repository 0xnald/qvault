"use client";
import Link from "next/link";
import { useAccount, useBalance } from "wagmi";
import { formatEther } from "viem";
import {
  ArrowDownLeft,
  ArrowUpRight,
  KeyRound,
  Activity,
  Vault,
  Info,
  ArrowRight,
} from "lucide-react";
import { Button } from "@qvault/ui";
import { Lattice } from "./lattice";
import { Onboarding } from "./onboarding";
import { useKeys } from "./key-context";
import { CustodyDialog } from "./custody-dialog";
export function WalletBalance() {
  const { address } = useAccount();
  const balance = useBalance({
    address,
    chainId: 99901,
    query: { enabled: !!address },
  });
  if (!address) return <span className="muted">Connect wallet to read</span>;
  if (balance.isPending)
    return <span className="skeleton" aria-label="Reading wallet balance" />;
  if (balance.isError)
    return (
      <span className="wallet-error">
        <span className="error">Balance unavailable. </span>
        <button className="inline-link" onClick={() => balance.refetch()}>
          Retry
        </button>
      </span>
    );
  return (
    <span className="mono">
      {balance.data ? `${formatEther(balance.data.value)} HYPE` : "Unavailable"}
    </span>
  );
}
export function Dashboard({ vaultPage = false }: { vaultPage?: boolean }) {
  const { fingerprint, restored } = useKeys();
  return (
    <>
      <div className="page-title">
        <div>
          <h1>{vaultPage ? "My vault" : "Your vault, at a glance."}</h1>
          <p>
            {vaultPage
              ? "Your assets and authorization, in one place."
              : "A little foresight. A new layer of control."}
          </p>
        </div>
        <span className="status-tag">
          <span className="dot" /> Prototype
        </span>
      </div>
      <div className="dashboard-grid">
        <section className="panel balance-panel">
          <div className="balance-art">
            <Lattice />
          </div>
          <div>
            <div className="balance-label">
              Protected balance <Info size={13} />
            </div>
            <div className="balance-value mono">
              — <small>HYPE</small>
            </div>
            <div className="balance-sub">
              No vault deployed · No assets are protected by this prototype
            </div>
            <div className="actions">
              <CustodyDialog action="Deposit">
                <Button>
                  <ArrowDownLeft size={16} /> Deposit
                </Button>
              </CustodyDialog>
              <CustodyDialog action="Withdraw">
                <Button variant="secondary">
                  <ArrowUpRight size={16} /> Withdraw
                </Button>
              </CustodyDialog>
            </div>
            <div className="balance-footer">
              <span>VAULT ADDRESS</span>
              <span>Not deployed</span>
            </div>
          </div>
        </section>
        <section className="panel panel-pad security-card">
          <div className="security-icon">
            <KeyRound size={22} />
          </div>
          <h2>
            {restored
              ? "Recovery test complete"
              : fingerprint
                ? "Your local key is ready"
                : "Your second key starts here."}
          </h2>
          <p>
            {restored
              ? "You restored your encrypted backup locally. Onchain authorization is still unavailable."
              : "Practice generating and backing up a post-quantum key, entirely on your device."}
          </p>
          <div className="status-row">
            <span>Vault authorization</span>
            <span>Not active</span>
          </div>
          <Onboarding />
        </section>
        <section className="panel">
          <div className="panel-title">
            <h2>Assets</h2>
            <span className="muted" style={{ fontSize: 10 }}>
              ELYSIUM NETWORK
            </span>
          </div>
          <table className="asset-table">
            <thead>
              <tr>
                <th>Asset</th>
                <th>Network</th>
                <th>Vault balance</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <div className="row">
                    <span className="asset-symbol">H</span>
                    <span className="asset-name">
                      HYPE<small>Native asset</small>
                    </span>
                  </div>
                </td>
                <td className="muted">Elysium</td>
                <td className="mono">—</td>
              </tr>
            </tbody>
          </table>
          <div className="table-note">
            ERC-20 support awaits verified token addresses and custody release.
          </div>
        </section>
        <section className="panel panel-pad">
          <div className="row between">
            <h3 style={{ fontSize: 15 }}>Network gas balance</h3>
            <Vault size={16} className="muted" />
          </div>
          <div style={{ margin: "24px 0 14px", fontSize: 15 }}>
            <WalletBalance />
          </div>
          <p style={{ fontSize: 11 }}>
            Your connected wallet’s live balance on Elysium. This is separate
            from a vault balance.
          </p>
        </section>
        <section className="panel span-all">
          <div className="panel-title">
            <h2>Recent activity</h2>
            <Link href="/app/activity">
              View all <ArrowRight size={13} />
            </Link>
          </div>
          <div className="empty">
            <Activity size={26} />
            <h3>Your story starts here.</h3>
            <p>
              There are no QVault transactions to display because no vault has
              been deployed.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
