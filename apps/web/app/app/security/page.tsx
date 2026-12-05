"use client";
import Link from "next/link";
import { KeyRound, ArrowUpRight } from "lucide-react";
import { Button } from "@qvault/ui";
import { useKeys } from "../../../components/key-context";
import { Onboarding } from "../../../components/onboarding";
export default function Page() {
  const keys = useKeys();
  return (
    <>
      <div className="page-title">
        <div>
          <h1>Security, in plain sight.</h1>
          <p>Know what protects your assets. Know what doesn’t.</p>
        </div>
        <KeyRound className="muted" size={22} />
      </div>
      <div className="section-stack">
        <section className="panel panel-pad">
          <div className="row between">
            <h2 style={{ fontSize: 20 }}>Authorization overview</h2>
            <span className="status-tag">Not active onchain</span>
          </div>
          <dl className="detail-list">
            <div>
              <dt>Local research algorithm</dt>
              <dd className="mono">ML-DSA-65 · FIPS 204</dd>
            </div>
            <div>
              <dt>Public key fingerprint (SHA-256)</dt>
              <dd className="mono">
                {keys.fingerprint ?? "No key in this session"}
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
              <dt>Onchain verifier</dt>
              <dd>Not selected or deployed</dd>
            </div>
            <div>
              <dt>Independent audit</dt>
              <dd>Not performed</dd>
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
        <div className="info-grid">
          <section className="panel panel-pad">
            <h2>Your key, your responsibility.</h2>
            <p>
              Your private key stays in this browser session. The encrypted
              export is the only recovery artifact. Keep its password separate.
              No wallet signature, administrator or support team can bypass
              post-quantum authorization in the intended design.
            </p>
          </section>
          <section className="panel panel-pad">
            <h2>Protection has boundaries.</h2>
            <p>
              A vault policy cannot make Elysium, bridges, token contracts, your
              device or a destination wallet universally quantum-resistant. A
              conventional destination may not have equivalent withdrawal
              protection.
            </p>
            <Link href="/docs" className="inline-link">
              Read the threat model <ArrowUpRight size={14} />
            </Link>
          </section>
        </div>
        <div className="notice">
          Key rotation and recovery by a third party are not supported. This
          release is a research prototype and has no deployed custody contracts.
        </div>
      </div>
    </>
  );
}
