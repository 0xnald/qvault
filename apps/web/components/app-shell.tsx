"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Vault,
  KeyRound,
  Activity,
  Settings,
  ArrowUpRight,
  Mail,
  BookOpen,
} from "lucide-react";
import { Logo } from "@qvault/ui";
import { WalletControl } from "./wallet";
import { useEffect } from "react";
import { MarketTicker } from "./market-ticker";
const items = [
  { href: "/app", name: "Overview", Icon: LayoutDashboard },
  { href: "/app/vault", name: "My vault", Icon: Vault },
  { href: "/app/security", name: "Security", Icon: KeyRound },
  { href: "/app/activity", name: "Activity", Icon: Activity },
  { href: "/app/settings", name: "Settings", Icon: Settings },
];
export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  useEffect(() => {
    try {
      document.documentElement.classList.toggle(
        "theme-light",
        localStorage.getItem("qvault-theme") === "light",
      );
    } catch {
      /* preference storage is optional */
    }
    return () => document.documentElement.classList.remove("theme-light");
  }, []);
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link href="/" className="home-logo" aria-label="QVault home">
          <Logo />
        </Link>
        <div className="nav-caption">YOUR WORKSPACE</div>
        <nav aria-label="App navigation">
          {items.map(({ href, name, Icon }) => (
            <Link
              key={href}
              href={href}
              className={path === href ? "active" : ""}
              aria-current={path === href ? "page" : undefined}
            >
              <Icon size={18} />
              {name}
            </Link>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="beta-card">
            <div className="row">
              <Mail size={15} />
              <span>Private beta</span>
            </div>
            <p>
              Be first to explore the next layer.
              <br />
              Join the deposit and withdrawal waitlist.
            </p>
          </div>
          <Link href="/docs">
            <span className="row">
              <BookOpen size={15} />
              Documentation
            </span>
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </aside>
      <div className="app-body">
        <MarketTicker />
        <header className="app-header">
          <div className="breadcrumb">
            Workspace{" "}
            <span>
              / &nbsp; {items.find((i) => i.href === path)?.name ?? "Overview"}
            </span>
          </div>
          <Link href="/" className="mobile-logo" aria-label="QVault home">
            <Logo />
          </Link>
          <div className="row">
            <span className="network-pill">
              <span className="dot" /> Elysium{" "}
              <span className="muted">99901</span>
            </span>
            <WalletControl />
          </div>
        </header>
        <main id="main" className="app-content">
          <div className="beta-bar">
            <span>
              <strong>Private beta</strong> &nbsp;·&nbsp; Deposits and
              withdrawals are waitlisted. Do not send funds.
            </span>
            <Link href="/docs">Learn more ↗</Link>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
