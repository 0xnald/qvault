import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  KeyRound,
  Wallet,
  ScanLine,
  Check,
  Minus,
} from "lucide-react";
import { Logo, Button } from "@qvault/ui";
import { Lattice } from "../components/lattice";
export default function Landing() {
  return (
    <>
      <nav className="marketing-nav wrap" aria-label="Main navigation">
        <Link href="/" aria-label="QVault home">
          <Logo />
        </Link>
        <div className="nav-links">
          <a href="#how-it-works">How it works</a>
          <a href="#security">Security</a>
          <Link href="/docs">Documentation</Link>
        </div>
        <Button asChild variant="secondary">
          <Link href="/app">
            Launch App <ArrowUpRight size={16} />
          </Link>
        </Button>
      </nav>
      <main id="main">
        <section className="hero wrap">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="dot" /> BUILT FOR ELYSIUM
            </span>
            <h1>
              Your assets.
              <br />
              Beyond the
              <br />
              <span>quantum threat.</span>
            </h1>
            <p>
              A separate key. A stronger authorization layer.
              <br className="desktop" /> Explore asset vaults designed to put
              post-quantum signatures between your assets and a withdrawal.
            </p>
            <div className="actions">
              <Button asChild>
                <Link href="/app">
                  Open QVault <ArrowUpRight size={18} />
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <a href="#how-it-works">
                  How it works <ArrowRight size={17} />
                </a>
              </Button>
            </div>
            <div className="hero-note">
              <span className="tiny-square" /> Research preview · Real deposits
              are disabled
            </div>
          </div>
          <div className="hero-art">
            <Lattice />
            <div className="art-caption">
              <span>INDEPENDENT AUTHORIZATION</span>
              <span className="mono">PQ / 001</span>
            </div>
          </div>
        </section>
        <div className="principles wrap">
          <span>YOUR KEYS. YOUR CONTROL.</span>
          <span>
            <Check size={16} /> Separate authorization
          </span>
          <span>
            <Check size={16} /> Open-source research
          </span>
          <span>
            <Check size={16} /> No admin withdrawal path
          </span>
        </div>
        <section className="section wrap" id="how-it-works">
          <div className="section-heading">
            <div>
              <span className="eyebrow">A DIFFERENT KIND OF VAULT</span>
              <h2>
                Familiar wallet.
                <br />
                Independent protection.
              </h2>
            </div>
            <p>
              Keep the wallet you know. Add a separate cryptographic key
              designed for a future in which conventional signatures may no
              longer be enough.
            </p>
          </div>
          <div className="three-grid">
            {[
              {
                n: "01",
                Icon: Wallet,
                title: "Connect your wallet",
                text: "Your existing wallet connects to Elysium and pays network fees. It does not become your vault’s withdrawal key.",
              },
              {
                n: "02",
                Icon: KeyRound,
                title: "Create your second key",
                text: "Generate a post-quantum key on your device. Encrypt a backup and prove you can restore it before going further.",
              },
              {
                n: "03",
                Icon: ScanLine,
                title: "Authorize every withdrawal",
                text: "The intended vault verifies your post-quantum signature onchain. This release stops before custody while verification is evaluated.",
              },
            ].map(({ n, Icon, title, text }) => (
              <article className="step-card" key={n}>
                <div className="row between">
                  <Icon size={25} />
                  <span className="mono muted">{n}</span>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="security-section" id="security">
          <div className="wrap security-grid">
            <div>
              <span className="eyebrow">SECURITY, WITHOUT THE SHORTCUTS</span>
              <h2>
                A precise promise.
                <br />
                An honest boundary.
              </h2>
              <p>
                Sufficiently capable quantum computers could threaten
                conventional elliptic-curve signatures. QVault researches a
                separate withdrawal policy using standardized post-quantum
                signatures.
              </p>
              <Button asChild variant="secondary">
                <Link href="/docs">
                  Explore the architecture <ArrowUpRight size={16} />
                </Link>
              </Button>
            </div>
            <div className="boundary-card">
              <div className="boundary-title">What the design protects</div>
              <p>
                <Check /> Withdrawal authorization independent of the connected
                wallet
              </p>
              <p>
                <Check /> Exact recipient, asset, amount and replay protection
              </p>
              <div className="boundary-title muted">What it cannot promise</div>
              <p>
                <Minus /> Quantum immunity for Elysium, bridges or token
                contracts
              </p>
              <p>
                <Minus /> Protection from a compromised device or a lost private
                key
              </p>
              <div className="notice">
                Not audited. Onchain verification remains a release blocker.
              </div>
            </div>
          </div>
        </section>
        <section className="section wrap faq">
          <div>
            <span className="eyebrow">GOOD QUESTIONS</span>
            <h2>Clarity comes first.</h2>
          </div>
          <div>
            {[
              [
                "Can I deposit assets today?",
                "No. This research preview connects wallets and lets you practice local key creation and encrypted recovery. Vault creation and deposits remain unavailable until the verifier, contracts and backup flow pass independent security review.",
              ],
              [
                "Does this make my wallet quantum-resistant?",
                "No. The design adds post-quantum authorization to a vault’s withdrawal policy. Your conventional wallet, the underlying chain, bridges and destination addresses retain their own security assumptions.",
              ],
              [
                "What happens if I lose my key?",
                "Without a usable backup and its password, you may permanently lose access to a future vault. There is no support reset, admin recovery or conventional-wallet bypass.",
              ],
              [
                "Which algorithms are being evaluated?",
                "SLH-DSA under NIST FIPS 205 and ML-DSA under NIST FIPS 204. The local laboratory uses ML-DSA-65. A production choice depends on standardized vectors, onchain verification cost and independent review.",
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
        <section className="closing wrap">
          <span className="eyebrow">LOOK AHEAD. STAY IN CONTROL.</span>
          <h2>Your next layer starts here.</h2>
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
          <Link href="/docs">Documentation</Link>
          <a href="https://github.com/0xnald/qvault">
            GitHub <ArrowUpRight size={13} />
          </a>
        </div>
      </footer>
    </>
  );
}
