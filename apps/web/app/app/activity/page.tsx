"use client";
import { useState } from "react";
import { Activity } from "lucide-react";
export default function Page() {
  const [filter, setFilter] = useState("All activity");
  return (
    <>
      <div className="page-title">
        <div>
          <h1>Activity</h1>
          <p>A clear record of every move.</p>
        </div>
      </div>
      <div className="filter-tabs" aria-label="Filter activity">
        {["All activity", "Deposits", "Withdrawals", "Vault creation"].map(
          (item) => (
            <button
              key={item}
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ),
        )}
      </div>
      <section className="panel" style={{ marginTop: 22 }}>
        <div className="panel-title">
          <h2>{filter}</h2>
          <span className="muted" style={{ fontSize: 11 }}>
            Private beta
          </span>
        </div>
        <div className="empty" style={{ paddingBlock: 80 }}>
          <Activity size={32} />
          <h3>
            No{" "}
            {filter === "All activity"
              ? "vault activity"
              : filter.toLowerCase()}{" "}
            yet
          </h3>
          <p>
            Confirmed QVault transactions and explorer links will appear here
            when your vault access opens.
          </p>
        </div>
      </section>
    </>
  );
}
