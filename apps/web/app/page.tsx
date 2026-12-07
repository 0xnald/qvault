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
export default function Landing() {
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
              <span className="tiny-square" /> Private beta · Deposit and
              withdrawal access by waitlist
            </div>
          </div>
          <div className="hero-art v2-hero-art">
            <div className="hero-art-frame">
              <Lattice />
              <div className="art-caption">
                <span>ILLUSTRATIVE LATTICE MODEL</span>
                <span className="mono">ML-DSA-65 / LOCAL</span>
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
                ML-DSA-65 key authorizes a specific vault withdrawal. The
                onchain verifier, replay policy and token interactions still
                require feasibility and independent review before custody can
                open.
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
                <strong>ML-DSA-65 authorization</strong>
              </div>
              <ArrowRight size={18} />
              <div>
                <Check size={20} />
                <span>03 / VERIFIER</span>
                <strong>Onchain gate, pending review</strong>
              </div>
              <p>
                Conceptual design. No custody contracts or verifier are
                deployed.
              </p>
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
                "Public deposit and withdrawal access is waitlisted. You can connect a wallet and try local key creation and encrypted backup while access opens.",
              ],
              [
                "Does this make my wallet quantum resistant?",
                "No. The design adds separate post-quantum authorization to a future vault withdrawal policy. The wallet, chain, bridges and destinations retain their own security assumptions.",
              ],
              [
                "What happens if I lose my key?",
                "Without a usable backup and password, you may permanently lose access to a future vault. There is no support reset, administrator recovery or conventional-wallet bypass.",
              ],
              [
                "Which algorithms are available?",
                "The local key experience uses ML-DSA-65, a standardized post-quantum digital signature. No onchain verifier or custody contract is deployed.",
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
        <section className="closing wrap v2-closing">
          <span className="eyebrow">BEYOND THE QUANTUM THREAT</span>
          <h2>
            Explore the next
            <br />
            authorization layer.
          </h2>
          <p>
            Connect, learn and test a local second key. Vault access remains
            private beta.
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
