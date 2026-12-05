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
        <span className="eyebrow">OPEN BY DESIGN</span>
        <h1>Understand your next layer.</h1>
        <p>
          QVault researches non-custodial, post-quantum-authorized asset vaults
          on Elysium. The current application is a safe preview: real wallet
          connection, live gas-balance reads when an RPC is configured, and a
          local key backup laboratory.
        </p>
        <h2>Where we stand</h2>
        <div className="notice">
          No custody contracts are deployed. No real deposits, withdrawals or
          vault creation are available. The application is not audited or
          production-ready.
        </div>
        <h2>What must happen before custody</h2>
        <p>
          A recognized post-quantum verifier must pass standardized test vectors
          onchain and fit Elysium’s real execution and transaction limits. The
          complete vault, replay protections, token interactions and browser
          backup flow must pass independent security review. Mainnet custody
          requires separate human authorization after that review.
        </p>
        <h2>The two-key model</h2>
        <p>
          Your conventional wallet connects and pays gas. A separate
          post-quantum key authorizes the exact vault, chain, asset, recipient,
          amount, nonce and deadline. There must be no conventional-wallet-only
          withdrawal or recovery path. Offchain verification alone is not
          sufficient.
        </p>
        <div className="docs-links">
          {[
            ["Architecture", "architecture"],
            ["Threat model", "threat-model"],
            ["Cryptography & benchmarks", "cryptography"],
            ["Deployment & release gates", "deployment"],
            ["Security policy", "security"],
            ["Design system", "design-system"],
          ].map(([label, file]) => (
            <a
              key={file}
              href={`https://github.com/0xnald/qvault/blob/codex/qvault-prototype/docs/${file}.md`}
            >
              {label}
              <ArrowUpRight size={16} />
            </a>
          ))}
        </div>
        <h2>Keep the boundary in view</h2>
        <p>
          Post-quantum authorization does not protect a compromised device,
          repair a bridge, prevent token administration, or make the blockchain
          universally quantum-resistant. A lost key and inaccessible backup may
          mean irreversible loss of access.
        </p>
      </main>
    </>
  );
}
