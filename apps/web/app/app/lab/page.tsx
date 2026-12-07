"use client";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  KeyRound,
  LockKeyhole,
  ShieldAlert,
} from "lucide-react";
import { createKey, eraseKey, fingerprint, sign, verify } from "@qvault/crypto";
import { Lattice } from "../../../components/lattice";

type Result = {
  digest: string;
  fingerprint: string;
  walletVerified: boolean;
  vaultVerified: boolean;
  signatureBytes: number;
  verifyMs: number;
  algorithm: string;
};
const encoder = new TextEncoder();
function hex(bytes: Uint8Array) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
export default function Page() {
  const [mode, setMode] = useState<"wallet" | "vault">("wallet");
  const [tamper, setTamper] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  async function run() {
    setBusy(true);
    setResult(null);
    setError(null);
    let owner: ReturnType<typeof createKey> | null = null;
    try {
      const message = encoder.encode(
        "QVault lab | chain 99901 | withdraw 1 HYPE | recipient: disposable test address",
      );
      const altered = encoder.encode(
        "QVault lab | chain 99901 | withdraw 2 HYPE | recipient: disposable test address",
      );
      const digest = hex(
        new Uint8Array(await crypto.subtle.digest("SHA-256", message)),
      );
      owner = createKey();
      const fp = fingerprint(owner.publicKey);
      let signature: Uint8Array;
      let walletVerified = false;
      let algorithm: string;
      if (mode === "wallet") {
        const wallet = await crypto.subtle.generateKey(
          { name: "ECDSA", namedCurve: "P-256" },
          false,
          ["sign", "verify"],
        );
        signature = new Uint8Array(
          await crypto.subtle.sign(
            { name: "ECDSA", hash: "SHA-256" },
            wallet.privateKey,
            message,
          ),
        );
        walletVerified = await crypto.subtle.verify(
          { name: "ECDSA", hash: "SHA-256" },
          wallet.publicKey,
          new Uint8Array(signature),
          message,
        );
        algorithm = "ECDSA P-256 (disposable simulation key)";
      } else {
        signature = sign(message, owner);
        algorithm = "ML-DSA-65 (FIPS 204)";
      }
      const start = performance.now();
      const vaultVerified = verify(
        signature,
        tamper ? altered : message,
        owner.publicKey,
      );
      const verifyMs = performance.now() - start;
      setResult({
        digest,
        fingerprint: fp,
        walletVerified,
        vaultVerified,
        signatureBytes: signature.byteLength,
        verifyMs,
        algorithm,
      });
      signature.fill(0);
    } catch {
      setError("Local verification could not complete on this device.");
    } finally {
      if (owner) eraseKey(owner);
      setBusy(false);
    }
  }
  return (
    <div className="lab-page">
      <div className="page-title v2-page-title">
        <div>
          <span className="eyebrow">DISPOSABLE LOCAL DEMONSTRATION</span>
          <h1>Quantum Lab</h1>
          <p>
            Test two independent authorization paths without touching a real
            wallet or vault.
          </p>
        </div>
        <span className="status-tag">CONCEPTUAL THREAT MODEL</span>
      </div>
      <section className="lab-hero panel">
        <div>
          <span className="eyebrow">THE SECOND SIGNATURE</span>
          <h2>
            One key can open a wallet.
            <br />
            <em>It cannot open this vault.</em>
          </h2>
          <p>
            QVault's intended withdrawal policy requires a separate ML-DSA-65
            authorization. The local demonstration below uses fresh, disposable
            keys and test messages.
          </p>
        </div>
        <Lattice decorative />
      </section>
      <div className="lab-grid">
        <section className="panel panel-pad lab-controls">
          <span className="eyebrow">01 / CHOOSE A SCENARIO</span>
          <h2>Who holds the key?</h2>
          <div className="lab-scenarios">
            <button
              className={mode === "wallet" ? "active" : ""}
              aria-pressed={mode === "wallet"}
              onClick={() => {
                setMode("wallet");
                setResult(null);
              }}
            >
              <ShieldAlert size={20} />
              <strong>Conventional wallet key</strong>
              <span>
                Simulate possession of a disposable ECDSA key. Its signature
                passes its own check, then fails the separate vault check.
              </span>
            </button>
            <button
              className={mode === "vault" ? "active" : ""}
              aria-pressed={mode === "vault"}
              onClick={() => {
                setMode("vault");
                setResult(null);
              }}
            >
              <LockKeyhole size={20} />
              <strong>Separate QVault key</strong>
              <span>
                Sign the test request with a disposable ML-DSA-65 key and verify
                against its public key.
              </span>
            </button>
          </div>
          <label className="lab-tamper">
            <input
              type="checkbox"
              checked={tamper}
              onChange={(e) => {
                setTamper(e.target.checked);
                setResult(null);
              }}
            />{" "}
            Change the amount after signing
          </label>
          <button className="button primary" onClick={run} disabled={busy}>
            {busy ? "Verifying locally…" : "Run local verification"}{" "}
            <ArrowRight size={16} />
          </button>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
        </section>
        <section className="panel panel-pad lab-result">
          <span className="eyebrow">02 / INSPECT THE RESULT</span>
          <h2>
            {result
              ? result.vaultVerified
                ? "Vault signature verified"
                : "Vault authorization rejected"
              : "Ready to verify"}
          </h2>
          <div
            className={
              "lab-verdict " +
              (result ? (result.vaultVerified ? "verified" : "rejected") : "")
            }
          >
            <KeyRound size={28} />
            <span>
              {result
                ? result.vaultVerified
                  ? "ML-DSA VERIFICATION: PASS"
                  : "ML-DSA VERIFICATION: FAIL"
                : "Awaiting a local test"}
            </span>
          </div>
          {result ? (
            <dl className="lab-metrics">
              <div>
                <dt>Signature algorithm</dt>
                <dd>{result.algorithm}</dd>
              </div>
              <div>
                <dt>Wallet signature valid for wallet key</dt>
                <dd>
                  {mode === "wallet"
                    ? result.walletVerified
                      ? "Yes"
                      : "No"
                    : "Not tested"}
                </dd>
              </div>
              <div>
                <dt>ML-DSA signature size</dt>
                <dd>
                  {mode === "vault"
                    ? result.signatureBytes.toLocaleString() + " bytes"
                    : "No ML-DSA signature supplied"}
                </dd>
              </div>
              <div>
                <dt>Verification time on this device</dt>
                <dd>{result.verifyMs.toFixed(2)} ms</dd>
              </div>
              <div>
                <dt>Test message SHA-256</dt>
                <dd className="mono break">{result.digest}</dd>
              </div>
              <div>
                <dt>Disposable public-key fingerprint</dt>
                <dd className="mono break">{result.fingerprint}</dd>
              </div>
            </dl>
          ) : (
            <p>
              Run either scenario to see measured local verification details. No
              private key or signature is stored.
            </p>
          )}
        </section>
      </div>
      <section className="lab-explainer">
        <span className="eyebrow">03 / THE SECURITY BOUNDARY</span>
        <h2>What the second key changes</h2>
        <div className="lab-flow">
          {[
            "Conventional wallet",
            "Possible key-recovery threat",
            "Separate ML-DSA authorization",
            "Vault policy check",
          ].map((step, i) => (
            <div key={step}>
              <span className="mono">0{i + 1}</span>
              <strong>{step}</strong>
              {i < 3 && <ArrowRight size={17} />}
            </div>
          ))}
        </div>
        <p>
          <Check size={15} /> The experiment checks real disposable signatures
          locally. The quantum key-recovery scenario is conceptual; no quantum
          computer or real wallet is involved.
        </p>
        <p>
          <ShieldAlert size={15} /> A separate vault policy does not protect a
          compromised device, bridge, destination wallet, or underlying chain.
          Onchain custody and verification are not deployed in this beta.
        </p>
      </section>
    </div>
  );
}
