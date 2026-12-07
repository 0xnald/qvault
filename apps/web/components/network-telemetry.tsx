"use client";
import { useQuery } from "@tanstack/react-query";
type Network = {
  status: "connected" | "unavailable";
  chainId: number | null;
  blockNumber: number | null;
  gasPriceGwei: number | null;
  latencyMs: number | null;
  updatedAt: string | null;
};
const unavailable: Network = {
  status: "unavailable",
  chainId: null,
  blockNumber: null,
  gasPriceGwei: null,
  latencyMs: null,
  updatedAt: null,
};
export function useNetwork() {
  const query = useQuery<Network>({
    queryKey: ["elysium-network"],
    queryFn: async () => {
      const response = await fetch("/api/network", { cache: "no-store" });
      if (!response.ok) throw Error("Network unavailable");
      return response.json() as Promise<Network>;
    },
    refetchInterval: 30000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    staleTime: 20000,
    retry: 1,
  });
  const network = query.data ?? unavailable;
  return {
    ...network,
    stale:
      !network.updatedAt ||
      Date.now() - new Date(network.updatedAt).getTime() > 60000,
  };
}
export function NetworkTelemetry() {
  const network = useNetwork();
  const entries = [
    [
      "Connection",
      network.status === "connected" && !network.stale
        ? "Connected"
        : "Unavailable",
    ],
    ["Latest block", network.blockNumber?.toLocaleString() ?? "Unavailable"],
    [
      "RPC latency",
      network.latencyMs === null ? "Unavailable" : network.latencyMs + " ms",
    ],
    [
      "Gas price",
      network.gasPriceGwei === null
        ? "Unavailable"
        : network.gasPriceGwei.toFixed(4) + " Gwei",
    ],
    ["Chain ID", network.chainId?.toString() ?? "Unavailable"],
  ];
  return (
    <section className="panel telemetry-panel">
      <div className="panel-title">
        <h2>Network telemetry</h2>
        <span
          className={
            network.status === "connected" && !network.stale
              ? "price-up"
              : "muted"
          }
        >
          {network.stale ? "STALE / OFFLINE" : "LIVE RPC"}
        </span>
      </div>
      <dl className="telemetry-grid">
        {entries.map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd className="mono">{value}</dd>
          </div>
        ))}
      </dl>
      <p>
        Read directly from Elysium RPC. No vault event stream is available while
        vault contracts remain undeployed.
      </p>
    </section>
  );
}
