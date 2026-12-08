import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  KeyRound,
  ShieldCheck,
} from "lucide-react";
import { Logo, Button } from "@qvault/ui";
import { Lattice } from "../components/lattice";
import { MarketTicker } from "../components/market-ticker";
import { AuthorizationStory } from "../components/authorization-story";
import { LiveSignals } from "../components/live-signals";
import { TokenAccess } from "../components/token-access";
import { qVaultFactory } from "../lib/factory";
export default function Landing() {
  const vaultConfigured = !!qVaultFactory;
  return (
    <>
      <header className="marketing-header">
        <nav className="marketing-nav wrap" aria-label="Main navigation">
          <Link href="/" aria-label="QVault home">
            <Logo />
          </Link>
          <div className="nav-links">
            <a href="#how-it-works">The model</a>
            <a href="#security">Security</a>
            <Link href="/app/lab">Quantum Lab</Link>
            <Link href="/docs">Documentation</Link>
          </div>
          <Button asChild variant="secondary">
            <Link href="/app">
              Launch App <ArrowUpRight size={16} />
            </Link>
          </Button>
        </nav>
      </header>
      <MarketTicker />
      <main id="main">
        <section className="hero v2-hero wrap">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="dot" /> POST-QUANTUM AUTHORIZATION / ELYSIUM
            </span>
            <h1>
              Your assets.
              <br />
              <span>
                Beyond the
                <br />
                quantum threat.
              </span>
            </h1>
            <p>
              A second key stands between your assets and a withdrawal. Explore
              QVault's design for independent post-quantum authorization on
              Elysium.
            </p>
            <div className="actions">
              <Button asChild>
                <Link href="/app">
                  Open QVault <ArrowUpRight size={17} />
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/app/lab">
                  Enter Quantum Lab <ArrowRight size={17} />
                </Link>
              </Button>
            </div>
            <div className="hero-note">
              <span className="tiny-square" /> {vaultConfigured ? "Onchain vault access on Elysium" : "Public app on Elysium"}
            </div>
          </div>
          <div className="hero-art v2-hero-art">
            <div className="hero-art-frame">
              <Lattice />
              <div className="art-caption">
                <span>ILLUSTRATIVE LATTICE MODEL</span>
                <span className="mono">ML-DSA-44 / LOCAL</span>
              </div>
            </div>
          </div>
        </section>
        <LiveSignals />
        <section className="section wrap story-section" id="how-it-works">
          <div className="section-heading">
            <div>
              <span className="eyebrow">01 / THE AUTHORIZATION PATH</span>
              <h2>
                One wallet.
                <br />A separate line of defense.
              </h2>
            </div>
            <p>
              Follow the exact boundary QVault aims to place between a
              conventional wallet and a withdrawal.
            </p>
          </div>
          <AuthorizationStory />
        </section>
        <section className="security-section" id="security">
          <div className="wrap security-grid v2-security-grid">
            <div>
              <span className="eyebrow">02 / THE ARCHITECTURE</span>
              <h2>
                Precision over
                <br />
                <span className="cyan">promises.</span>
              </h2>
              <p>
                A conventional wallet connects and pays gas. A separate
                ML-DSA-44 key authorizes a specific vault withdrawal. The
                onchain verifier checks the signature against the exact
                recipient, asset, amount, nonce and deadline.
              </p>
              <Button asChild variant="secondary">
                <Link href="/docs">
                  Explore the architecture <ArrowUpRight size={16} />
                </Link>
              </Button>
            </div>
            <div className="architecture-board">
              <div>
                <KeyRound size={20} />
                <span>01 / WALLET</span>
                <strong>Connection & gas</strong>
              </div>
              <ArrowRight size={18} />
              <div>
                <ShieldCheck size={20} />
                <span>02 / SECOND KEY</span>
                <strong>ML-DSA-44 authorization</strong>
              </div>
              <ArrowRight size={18} />
              <div>
                <Check size={20} />
                <span>03 / VERIFIER</span>
                <strong>Onchain signature gate</strong>
              </div>
              <p>{vaultConfigured ? "The withdrawal path uses an onchain verifier." : "Architecture preview."}</p>
            </div>
          </div>
        </section>
        <section className="section wrap faq">
          <div>
            <span className="eyebrow">03 / CLEAR BOUNDARIES</span>
            <h2>
              Know what
              <br />
              is live today.
            </h2>
          </div>
          <div>
            {[
              [
                "Can I deposit assets today?",
                vaultConfigured
                  ? "Yes. Connect a wallet, create a vault using your recovered local key, then deposit HYPE or an ERC-20 token."
                  : "Vault access will open here.",
              ],
              [
                "Does this make my wallet quantum resistant?",
                "QVault adds a separate ML-DSA-44 signature to vault withdrawal authorization.",
              ],
              [
                "What happens if I lose my key?",
                "Without a usable backup and password, you may permanently lose access to a future vault. There is no support reset, administrator recovery or conventional-wallet bypass.",
              ],
              [
                "Which algorithms are available?",
                "The local key experience uses ML-DSA-44, a standardized post-quantum digital signature. Earlier ML-DSA-65 backups are incompatible.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <span>+</span>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <TokenAccess />
        <section className="closing wrap v2-closing">
          <span className="eyebrow">BEYOND THE QUANTUM THREAT</span>
          <h2>
            Explore the next
            <br />
            authorization layer.
          </h2>
          <p>
            Connect, explore the authorization flow, and manage your second key.
          </p>
          <Button asChild>
            <Link href="/app">
              Explore QVault <ArrowUpRight size={18} />
            </Link>
          </Button>
        </section>
      </main>
      <footer className="wrap footer">
        <Link href="/" aria-label="QVault home">
          <Logo />
        </Link>
        <span>Beyond the quantum threat.</span>
        <div>
          <Link href="/app/lab">Quantum Lab</Link>
          <Link href="/docs">Documentation</Link>
          <a
            href="https://x.com/qvault_bond"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="QVault official account on X (opens in a new tab)"
          >
            X <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      </footer>
    </>
  );
}
