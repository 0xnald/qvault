import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo, Button } from "@qvault/ui";

export default function Page() {
  return (
    <>
      <nav className="marketing-nav wrap" aria-label="Documentation navigation">
        <Link href="/" aria-label="QVault home">
          <Logo />
        </Link>
        <Button asChild variant="secondary">
          <Link href="/app">
            Launch App <ArrowUpRight size={15} />
          </Link>
        </Button>
      </nav>
      <main id="main" className="docs-page wrap">
        <span className="eyebrow">QVAULT / ELYSIUM MAINNET</span>
        <h1>Understand your next layer.</h1>
        <p>
          QVault uses a connected wallet and a separate ML-DSA-44 key to
          authorize vault withdrawals on Elysium.
        </p>

        <h2>Get started</h2>
        <p>Connect your wallet, create a local key, save and restore its encrypted backup, then create your vault. Your wallet pays network fees and submits transactions.</p>

        <h2>Deposit</h2>
        <p>
          Choose the native asset or enter an ERC-20 token contract, then submit an amount. Token deposits request an allowance before the deposit transaction.
        </p>

        <h2>Withdraw</h2>
        <p>
          Enter the asset, amount and recipient. Your local key signs a request bound to the vault, chain, asset, recipient, amount, nonce and deadline. The vault verifies that signature onchain before transfer.
        </p>

        <h2>Your key</h2>
        <p>
          The private key remains in your browser session. The encrypted backup is required to restore it in a later session. QVault cannot recover the key or its backup password.
        </p>
      </main>
    </>
  );
}
