"use client";
import Link from "next/link";
import { useState } from "react";
import { useAccount, useReadContract } from "wagmi";
import { vaultFactoryAbi } from "@qvault/sdk";
import { qVaultFactory } from "../../../lib/factory";
import { KeyRound, ArrowRight } from "lucide-react";
import { Button } from "@qvault/ui";
import { useKeys } from "../../../components/key-context";
import { Onboarding } from "../../../components/onboarding";
import { NetworkTelemetry } from "../../../components/network-telemetry";
const pipeline = [
  "Withdrawal request",
  "Message construction",
  "Local signing",
  "Onchain verification",
  "Execution",
];
export default function Page() {
  const factory = qVaultFactory;
  const { address } = useAccount();
  const verifier = useReadContract({
    address: factory,
    abi: vaultFactoryAbi,
    functionName: "verifier",
    query: { enabled: !!factory },
  });
  const vault = useReadContract({
    address: factory,
    abi: vaultFactoryAbi,
    functionName: "vaultOf",
    args: [address ?? "0x0000000000000000000000000000000000000000"],
    query: { enabled: !!factory && !!address },
  });
  const keys = useKeys();
  const [copyStatus, setCopyStatus] = useState("Copy");
  return (
    <>
      <div className="page-title v2-page-title">
        <div>
          <span className="eyebrow">CRYPTOGRAPHIC CONTROL CENTER</span>
          <h1>Security, in plain sight.</h1>
          <p>
            Live local key state, verified network data, and explicit custody
            boundaries.
          </p>
        </div>
        <KeyRound className="muted" size={24} />
      </div>
      <div className="security-layout">
        <section className="panel panel-pad">
          <div className="row between">
            <span className="eyebrow">AUTHORIZATION / CURRENT STATE</span>
            <span className="status-tag">{factory ? "ONCHAIN" : "PUBLIC APP"}</span>
          </div>
          <h2 className="security-lead">A separate key is the policy.</h2>
          <p>
            ML-DSA-44 key generation and encrypted backup run on your device.
            {factory ? " Your vault uses onchain signature verification." : " Vault access is opening soon."}
          </p>
          <dl className="detail-list security-details">
            <div>
              <dt>Signature algorithm</dt>
              <dd>ML-DSA-44 · FIPS 204</dd>
            </div>
            <div>
              <dt>Network</dt>
              <dd>Elysium mainnet</dd>
            </div>
            <div>
              <dt>Public key fingerprint (SHA-256)</dt>
              <dd className="mono break">
                {keys.fingerprint ?? "No key in this session"}
                {keys.fingerprint && (
                  <button
                    className="inline-link fingerprint-copy"
                    onClick={() =>
                      navigator.clipboard
                        .writeText(keys.fingerprint!)
                        .then(() => setCopyStatus("Copied"))
                        .catch(() => setCopyStatus("Copy unavailable"))
                    }
                  >
                    {copyStatus}
                  </button>
                )}
              </dd>
            </div>
            <div>
              <dt>Vault contract address</dt>
              <dd>{vault.data && vault.data !== "0x0000000000000000000000000000000000000000" ? vault.data : "No vault for this wallet"}</dd>
            </div>
            <div>
              <dt>Verifier contract address</dt>
              <dd>{verifier.data ?? "Not configured"}</dd>
            </div>
            <div>
              <dt>Authorization policy</dt>
              <dd>
                Separate post-quantum signature required for withdrawals
              </dd>
            </div>
            <div>
              <dt>Encrypted backup</dt>
              <dd>
                {keys.restored
                  ? "Restored and tested locally"
                  : keys.backedUp
                    ? "Export prepared; recovery not tested"
                    : "Not verified"}
              </dd>
            </div>
            <div>
              <dt>Factory contract</dt>
              <dd>{factory ?? "Not configured"}</dd>
            </div>
          </dl>
          <div className="actions">
            <Onboarding />
            {keys.fingerprint && (
              <Button variant="secondary" onClick={keys.clear}>
                Lock and clear key
              </Button>
            )}
          </div>
        </section>
        <div className="v2-side-stack">
          <NetworkTelemetry />
          <section className="panel panel-pad">
            <span className="eyebrow">VERIFICATION EVENTS</span>
            <h2>Verification activity</h2>
            <p>{factory ? "Your confirmed vault actions appear in Activity." : "No vault activity yet."}</p>
            <Link href="/app/lab" className="inline-link">
              Try a local demonstration <ArrowRight size={14} />
            </Link>
          </section>
        </div>
        <section className="panel panel-pad span-all">
          <span className="eyebrow">WITHDRAWAL PIPELINE</span>
          <h2 className="pipeline-heading">
            Five checks. One deliberate path.
          </h2>
          <ol className="authorization-pipeline">
            {pipeline.map((step, i) => (
              <li key={step}>
                <span className="mono">0{i + 1}</span>
                <strong>{step}</strong>
                <small>{factory ? "Onchain" : "Upcoming"}</small>
              </li>
            ))}
          </ol>
          <p>Each request binds the vault, chain, asset, recipient, amount, nonce and deadline.</p>
        </section>
      </div>
    </>
  );
}
