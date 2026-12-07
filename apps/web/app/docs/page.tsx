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
        <span className="eyebrow">PRIVATE BETA</span>
        <h1>Understand your next layer.</h1>
        <p>
          QVault is exploring post-quantum authorization for asset vaults on
          Elysium. The private beta experience lets you connect a wallet, view
          its network gas balance, and try local key creation and encrypted
          backup.
        </p>

        <h2>Access</h2>
        <div className="notice">
          Deposits and withdrawals are not open through the public app. Join the
          waitlist from the Deposit or Withdraw button to hear when access
          opens. Do not send funds to a QVault address.
        </div>

        <h2>How the two-key design works</h2>
        <p>
          Your conventional wallet connects to Elysium and pays network fees.
          QVault is designed to require a separate post-quantum key to authorize
          a withdrawal for a specific vault, chain, asset, recipient, amount,
          nonce and deadline. The local key experience helps you practice making
          and recovering an encrypted backup; it does not activate a vault.
        </p>

        <h2>Protect your key</h2>
        <p>
          The private key stays in your browser session. Save the encrypted
          backup and its password separately, and test recovery before relying
          on them. Losing both may mean losing access to a future vault. QVault
          support cannot restore a lost key.
        </p>

        <h2>Know the boundaries</h2>
        <p>
          Post-quantum withdrawal authorization cannot protect a compromised
          device, repair a bridge, prevent token administration, or make the
          entire blockchain quantum-resistant. Your connected wallet and any
          destination wallet retain their own security assumptions.
        </p>
      </main>
    </>
  );
}
