"use client";
import { useState, useEffect } from "react";
import { useAccount, useDisconnect } from "wagmi";
import { Button } from "@qvault/ui";
import { useKeys } from "../../../components/key-context";
export default function Page() {
  const [theme, setTheme] = useState("dark");
  const [saved, setSaved] = useState(false);
  const { isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const keys = useKeys();
  useEffect(() => {
    setTheme(
      document.documentElement.classList.contains("theme-light")
        ? "light"
        : "dark",
    );
  }, []);
  return (
    <>
      <div className="page-title">
        <div>
          <h1>Make yourself at home.</h1>
          <p>Your preferences. Your connection.</p>
        </div>
      </div>
      <div className="section-stack">
        <section className="panel panel-pad">
          <h2 style={{ fontSize: 20 }}>Appearance</h2>
          <div className="field" style={{ maxWidth: 300 }}>
            <label htmlFor="theme">Theme</label>
            <select
              id="theme"
              value={theme}
              onChange={(e) => {
                const value = e.target.value;
                setTheme(value);
                document.documentElement.classList.toggle(
                  "theme-light",
                  value === "light",
                );
                try {
                  localStorage.setItem("qvault-theme", value);
                  setSaved(true);
                } catch {
                  setSaved(false);
                }
              }}
            >
              <option value="dark">Midnight teal</option>
              <option value="light">Daylight</option>
            </select>
            <small>
              {saved
                ? "Preference saved."
                : "Only this non-sensitive preference is stored locally."}
            </small>
          </div>
        </section>
        <section className="panel panel-pad">
          <h2 style={{ fontSize: 20 }}>Network</h2>
          <dl className="detail-list">
            <div>
              <dt>Primary network</dt>
              <dd>Elysium Mainnet</dd>
            </div>
            <div>
              <dt>Chain ID</dt>
              <dd className="mono">99901</dd>
            </div>
            <div>
              <dt>Native gas asset</dt>
              <dd>HYPE</dd>
            </div>
            <div>
              <dt>Explorer</dt>
              <dd>
                <a
                  className="inline-link"
                  style={{ margin: 0 }}
                  href="https://elysium.kinetiq.xyz/explorer"
                >
                  Open Elysium Explorer ↗
                </a>
              </dd>
            </div>
          </dl>
          <a className="inline-link" href="https://elysium.kinetiq.xyz/docs">
            Official network documentation ↗
          </a>
        </section>
        <section className="panel panel-pad">
          <h2 style={{ fontSize: 20 }}>Session</h2>
          <p style={{ margin: "15px 0" }}>
            Disconnecting or changing accounts clears the active local key.
            Refreshing also clears it. Keep your encrypted backup before
            leaving.
          </p>
          <Button
            variant="secondary"
            disabled={!isConnected && !keys.fingerprint}
            onClick={() => {
              keys.clear();
              disconnect();
            }}
          >
            Disconnect and lock session
          </Button>
        </section>
      </div>
    </>
  );
}
