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
    if (origin && origin !== request.nextUrl.origin)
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
    const balance =
      method === "eth_getBalance" &&
      params.length === 2 &&
      typeof params[0] === "string" &&
      isAddress(params[0]) &&
      params[1] === "latest";
    if (!(noParams.includes(method) && params.length === 0) && !balance)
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
