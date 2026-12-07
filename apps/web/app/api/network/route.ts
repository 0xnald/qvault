import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
const RPC = process.env.ELYSIUM_RPC_URL;
async function call(method: string): Promise<string> {
  if (!RPC || new URL(RPC).protocol !== "https:")
    throw Error("RPC not configured");
  const response = await fetch(RPC, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: [] }),
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!response.ok) throw Error("RPC unavailable");
  const text = await response.text();
  if (text.length > 100000) throw Error("RPC response too large");
  const result = JSON.parse(text) as { result?: unknown; error?: unknown };
  if (result.error || typeof result.result !== "string")
    throw Error("RPC error");
  return result.result;
}
export async function GET() {
  const started = performance.now();
  try {
    const chainId = Number(BigInt(await call("eth_chainId")));
    if (chainId !== 99901) throw Error("Wrong network");
    const [blockHex, gasHex] = await Promise.all([
      call("eth_blockNumber"),
      call("eth_gasPrice"),
    ]);
    const snapshot = {
      status: "connected" as const,
      chainId,
      blockNumber: Number(BigInt(blockHex)),
      gasPriceGwei: Number(BigInt(gasHex)) / 1e9,
      latencyMs: Math.round(performance.now() - started),
      updatedAt: new Date().toISOString(),
    };
    return NextResponse.json(snapshot, {
      headers: {
        "Cache-Control": "public, s-maxage=15, stale-while-revalidate=15",
      },
    });
  } catch {
    return NextResponse.json(
      {
        status: "unavailable",
        chainId: null,
        blockNumber: null,
        gasPriceGwei: null,
        latencyMs: null,
        updatedAt: null,
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
