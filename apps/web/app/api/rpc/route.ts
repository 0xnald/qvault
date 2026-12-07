import { NextRequest, NextResponse } from "next/server";
import { isAddress } from "viem";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store" };
async function rpc(url: string, method: string, params: unknown[]) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    signal: AbortSignal.timeout(10000),
    cache: "no-store",
  });
  if (!response.ok) throw Error("RPC unavailable");
  const body = await response.text();
  if (body.length > 100000) throw Error("Oversized RPC response");
  const result = JSON.parse(body);
  if (result.error || result.result === undefined) throw Error("RPC failed");
  return result.result;
}
export async function POST(request: NextRequest) {
  let id: unknown = null;
  try {
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    const originHost = origin ? new URL(origin).host : null;
    const loopback = originHost && host &&
      /^(localhost|127\.0\.0\.1):\d+$/.test(originHost) &&
      /^(localhost|127\.0\.0\.1):\d+$/.test(host) &&
      originHost.split(":")[1] === host.split(":")[1];
    if (origin && originHost !== host && !loopback)
      return NextResponse.json(
        { error: "Invalid origin" },
        { status: 403, headers },
      );
    const text = await request.text();
    if (text.length > 1024) throw Error("Invalid request");
    const body = JSON.parse(text);
    id =
      typeof body.id === "number" || typeof body.id === "string"
        ? body.id
        : null;
    const params = body.params ?? [];
    if (!Array.isArray(params)) throw Error("Invalid parameters");
    const method = body.method;
    const noParams = ["eth_chainId", "eth_blockNumber", "eth_gasPrice"];
    const hash = (value: unknown) => typeof value === "string" && /^0x[0-9a-fA-F]{64}$/.test(value);
    const blockTag = (value: unknown) => typeof value === "string" && /^(latest|pending|safe|finalized|0x[0-9a-fA-F]+)$/.test(value);
    const address = (value: unknown) => typeof value === "string" && isAddress(value);
    const balance =
      method === "eth_getBalance" &&
      params.length === 2 &&
      address(params[0]) && blockTag(params[1]);
    const code = method === "eth_getCode" && params.length === 2 && address(params[0]) && blockTag(params[1]);
    const nonce = method === "eth_getTransactionCount" && params.length === 2 && address(params[0]) && blockTag(params[1]);
    const receipt = method === "eth_getTransactionReceipt" && params.length === 1 && hash(params[0]);
    const transaction = method === "eth_getTransactionByHash" && params.length === 1 && hash(params[0]);
    const block = method === "eth_getBlockByNumber" && params.length === 2 && blockTag(params[0]) && typeof params[1] === "boolean";
    const call = method === "eth_call" && params.length === 2 &&
      typeof params[0] === "object" && params[0] !== null &&
      address(params[0].to) && typeof params[0].data === "string" &&
      /^0x[0-9a-fA-F]*$/.test(params[0].data) &&
      params[0].data.length <= 4096 && blockTag(params[1]);
    if (!(noParams.includes(method) && params.length === 0) && !balance && !code && !nonce && !receipt && !transaction && !block && !call)
      throw Error("Read method not allowed");
    const url = process.env.ELYSIUM_RPC_URL;
    if (!url)
      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id,
          error: {
            code: -32001,
            message: "Elysium RPC is not configured. Set ELYSIUM_RPC_URL.",
          },
        },
        { status: 503, headers },
      );
    if (new URL(url).protocol !== "https:") throw Error("HTTPS RPC required");
    const chain = await rpc(url, "eth_chainId", []);
    if (chain !== "0x1863d") throw Error("RPC chain mismatch");
    const result =
      method === "eth_chainId" ? chain : await rpc(url, method, params);
    return NextResponse.json({ jsonrpc: "2.0", id, result }, { headers });
  } catch {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id,
        error: {
          code: -32000,
          message:
            "Read failed. Check the configured Elysium RPC and try again.",
        },
      },
      { status: 502, headers },
    );
  }
}
