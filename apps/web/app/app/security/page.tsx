"use client";
import Link from "next/link";
import { useState } from "react";
import { KeyRound, ArrowRight, ShieldCheck, ShieldAlert } from "lucide-react";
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
            <span className="status-tag">PRIVATE BETA</span>
          </div>
          <h2 className="security-lead">A separate key is the policy.</h2>
          <p>
            Local ML-DSA-65 key generation and backup are available. Vault
            execution is waitlisted and no onchain verifier or custody contract
            is deployed.
          </p>
          <dl className="detail-list security-details">
            <div>
              <dt>Deployed signature algorithm</dt>
              <dd>None — no deployed verifier</dd>
            </div>
            <div>
              <dt>Local demonstration algorithm</dt>
              <dd>ML-DSA-65 · FIPS 204</dd>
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
              <dd>Not deployed</dd>
            </div>
            <div>
              <dt>Verifier contract address</dt>
              <dd>Not deployed</dd>
            </div>
            <div>
              <dt>Authorization policy</dt>
              <dd>
                Separate post-quantum signature required by intended design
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
              <dt>Contract source verification</dt>
              <dd>Not applicable — no deployed contracts</dd>
            </div>
            <div>
              <dt>Independent audit</dt>
              <dd>Not completed</dd>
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
            <h2>Nothing to report yet.</h2>
            <p>
              No onchain verifier is deployed, so there are no QVault
              verification events or transaction confirmations to show.
            </p>
            <Link href="/app/lab" className="inline-link">
              Try a local demonstration <ArrowRight size={14} />
            </Link>
          </section>
        </div>
        <section className="panel panel-pad span-all">
          <span className="eyebrow">INTENDED WITHDRAWAL PIPELINE</span>
          <h2 className="pipeline-heading">
            Five checks. One deliberate path.
          </h2>
          <ol className="authorization-pipeline">
            {pipeline.map((step, i) => (
              <li key={step}>
                <span className="mono">0{i + 1}</span>
                <strong>{step}</strong>
                <small>Waitlisted</small>
              </li>
            ))}
          </ol>
          <p>
            This pipeline is architectural. It will show transaction progress
            only after an audited verifier and vault are deployed and public
            access is enabled.
          </p>
        </section>
        <section className="panel panel-pad span-all">
          <div className="row">
            <ShieldCheck size={19} />
            <span className="eyebrow">SECURITY ASSUMPTIONS</span>
          </div>
          <div className="security-assumptions">
            <p>
              <ShieldAlert size={17} /> This local key setup does not hold
              assets. The proposed policy does not make Elysium, bridges,
              tokens, devices or destination wallets quantum resistant.
            </p>
            <p>
              <ShieldAlert size={17} /> Lost backups or passwords could
              permanently prevent access to a future vault. No administrator
              recovery or wallet-only bypass is intended.
            </p>
          </div>
          <Link href="/docs" className="inline-link">
            Read the architecture and threat model <ArrowRight size={14} />
          </Link>
        </section>
      </div>
    </>
  );
}
