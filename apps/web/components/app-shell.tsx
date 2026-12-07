"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Vault,
  KeyRound,
  Activity,
  Settings,
  ArrowUpRight,
  ShieldAlert,
  BookOpen,
  FlaskConical,
  PanelLeftClose,
  PanelLeftOpen,
  Command,
  Bell,
  Sun,
  Moon,
} from "lucide-react";
import { Logo } from "@qvault/ui";
import { WalletControl } from "./wallet";
import { MarketTicker } from "./market-ticker";
import { useNetwork } from "./network-telemetry";
import { qVaultFactory } from "../lib/factory";
const items = [
  { href: "/app", name: "Overview", aria: "Overview", Icon: LayoutDashboard },
  { href: "/app/vault", name: "Vaults", aria: "Vaults", Icon: Vault },
  {
    href: "/app/lab",
    name: "Quantum Lab",
    aria: "Quantum Lab",
    Icon: FlaskConical,
  },
  { href: "/app/security", name: "Security", aria: "Security", Icon: KeyRound },
  { href: "/app/activity", name: "Activity", aria: "Activity", Icon: Activity },
  { href: "/app/settings", name: "Settings", aria: "Settings", Icon: Settings },
];
export function AppShell({ children }: { children: React.ReactNode }) {
  const vaultConfigured = !!qVaultFactory;
  const path = usePathname();
  const network = useNetwork();
  const [collapsed, setCollapsed] = useState(false);
  const [palette, setPalette] = useState(false);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState(false);
  const [light, setLight] = useState(false);
  useEffect(() => {
    try {
      const enabled = localStorage.getItem("qvault-theme") === "light";
      setLight(enabled);
      document.documentElement.classList.toggle("theme-light", enabled);
    } catch {
      /* preference storage is optional */
    }
    return () => document.documentElement.classList.remove("theme-light");
  }, []);
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPalette((value) => !value);
      }
      if (event.key === "Escape") {
        setPalette(false);
        setNotice(false);
      }
    };
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, []);
  const choices = items.filter((item) =>
    (item.name + " " + item.aria).toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div
      className={
        "app-shell v2-app-shell" + (collapsed ? " sidebar-collapsed" : "")
      }
    >
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Link href="/" className="home-logo" aria-label="QVault home">
            <Logo />
          </Link>
          <button
            className="icon-button collapse-button"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? (
              <PanelLeftOpen size={18} />
            ) : (
              <PanelLeftClose size={18} />
            )}
          </button>
        </div>
        <div className="nav-caption">YOUR WORKSPACE</div>
        <nav aria-label="App navigation">
          {items.map(({ href, name, aria, Icon }) => (
            <Link
              key={href}
              href={href}
              title={name}
              aria-label={aria}
              className={path === href ? "active" : ""}
              aria-current={path === href ? "page" : undefined}
            >
              <Icon size={18} />
              <span>{name}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="beta-card">
            <div className="row">
              <ShieldAlert size={15} />
              <span>{vaultConfigured ? "Onchain vault" : "Public app"}</span>
            </div>
            <p>{vaultConfigured ? "Manage deposits and withdrawals." : "Explore QVault on Elysium."}</p>
          </div>
          <Link href="/docs">
            <span className="row">
              <BookOpen size={15} /> Documentation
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
          <div className="header-tools">
            <button
              className="command-trigger"
              onClick={() => setPalette(true)}
              aria-label="Open command palette"
            >
              <Command size={15} />
              <span>Search</span>
              <kbd>⌘ K</kbd>
            </button>
            <span className="network-pill">
              <span className={"dot" + (network.stale ? " dot-offline" : "")} />{" "}
              Elysium{" "}
              <span className="muted">
                {network.stale ? "Unavailable" : "99901"}
              </span>
            </span>
            <div className="header-notice">
              <button
                className="icon-button"
                aria-label="Notifications"
                aria-expanded={notice}
                onClick={() => setNotice(!notice)}
              >
                <Bell size={17} />
              </button>
              {notice && (
                <div className="notification-panel" role="status">
                  <strong>Notifications</strong>
                  <p>No QVault transaction notifications yet.</p>
                </div>
              )}
            </div>
            <button
              className="icon-button theme-toggle"
              aria-label={light ? "Use dark theme" : "Use light theme"}
              onClick={() => {
                const next = !light;
                setLight(next);
                document.documentElement.classList.toggle("theme-light", next);
                try {
                  localStorage.setItem("qvault-theme", next ? "light" : "dark");
                } catch {
                  /* optional */
                }
              }}
            >
              {light ? <Moon size={17} /> : <Sun size={17} />}
            </button>
            <WalletControl />
          </div>
        </header>
        <main id="main" className="app-content">
          {!vaultConfigured && (
            <div className="beta-bar">
              <span><strong>QVault</strong> &nbsp;·&nbsp; Explore the next layer of asset authorization.</span>
              <Link href="/docs">Learn more ↗</Link>
            </div>
          )}
          {children}
        </main>
      </div>
      {palette && (
        <div className="command-backdrop" onMouseDown={() => setPalette(false)}>
          <div
            className="command-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="command-input">
              <Command size={18} />
              <input
                autoFocus
                aria-label="Search pages"
                placeholder="Where do you want to go?"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <kbd>ESC</kbd>
            </div>
            <div className="command-results">
              {choices.length ? (
                choices.map(({ href, name, Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => {
                      setPalette(false);
                      setSearch("");
                    }}
                  >
                    <Icon size={17} />
                    {name}
                    <ArrowUpRight size={13} />
                  </Link>
                ))
              ) : (
                <p>No matching pages</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
