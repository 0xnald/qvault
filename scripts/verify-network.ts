import { writeFileSync, mkdirSync } from "node:fs";
const url = process.env.ELYSIUM_RPC_URL;
if (!url)
  throw Error("Set ELYSIUM_RPC_URL. No endpoint is silently substituted.");
async function rpc(method: string, params: unknown[] = []) {
  const r = await fetch(url!, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw Error(`RPC HTTP ${r.status}`);
  const data = await r.json();
  if (data.error) throw Error(`RPC ${method} failed`);
  return data.result;
}
const samples = [];
for (let i = 0; i < 3; i++) {
  const start = performance.now();
  const chain = await rpc("eth_chainId");
  if (chain !== "0x1863d") throw Error("Expected Elysium 99901; aborting");
  samples.push({
    chainId: parseInt(chain, 16),
    latencyMs: performance.now() - start,
    block: await rpc("eth_blockNumber"),
  });
}
const block = await rpc("eth_getBlockByNumber", ["latest", false]);
const report = {
  samples,
  block: {
    number: block.number,
    gasLimit: block.gasLimit,
    baseFeePerGas: block.baseFeePerGas,
  },
  warning:
    "Header gasLimit is not verified per-transaction capacity. Three samples do not establish an SLA.",
};
mkdirSync("research/results", { recursive: true });
writeFileSync(
  "research/results/network.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(JSON.stringify(report, null, 2));
