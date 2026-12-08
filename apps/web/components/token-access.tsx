"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";

const tokenAddress = "0xc6a9ecabb16f47fde6fa9e1dc7ee116da29465af";
const tokenUrl = `https://montramarkets.xyz/token/${tokenAddress}`;

export function TokenAccess() {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(tokenAddress);
      setCopied(true);
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
    }
  };

  return (
    <section className="token-access wrap" aria-labelledby="token-access-title">
      <span className="eyebrow">QVAULT TOKEN</span>
      <h2 id="token-access-title">Find QVault on Montra.</h2>
      <div className="token-address">
        <span>CA</span>
        <code title={tokenAddress}>{tokenAddress}</code>
        <button
          type="button"
          onClick={copyAddress}
          aria-label="Copy QVault token contract address"
        >
          {copied ? (
            <Check size={18} aria-hidden="true" />
          ) : (
            <Copy size={18} aria-hidden="true" />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="sr-only" role="status">
        {copyError
          ? "Could not copy the contract address."
          : copied
            ? "Contract address copied."
            : ""}
      </p>
      <div className="token-actions">
        <a href={tokenUrl} target="_blank" rel="noopener noreferrer">
          Buy on Montra <ArrowUpRight size={19} aria-hidden="true" />
        </a>
        <a href={tokenUrl} target="_blank" rel="noopener noreferrer">
          Chart <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
