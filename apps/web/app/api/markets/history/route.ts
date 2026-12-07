import { NextRequest, NextResponse } from "next/server";
const API = "https://api.hyperliquid.xyz/info";
const ranges = {
  "1H": { interval: "1m", duration: 3600000 },
  "24H": { interval: "15m", duration: 86400000 },
  "7D": { interval: "1h", duration: 7 * 86400000 },
  "30D": { interval: "4h", duration: 30 * 86400000 },
  ALL: { interval: "1d", duration: 2 * 365 * 86400000 },
} as const;
async function info(body: unknown): Promise<unknown> {
  const response = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    next: { revalidate: 60 },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error("Market history unavailable");
  const text = await response.text();
  if (text.length > 500000) throw Error("Market history too large");
  return JSON.parse(text) as unknown;
}
export async function GET(request: NextRequest) {
  const range = request.nextUrl.searchParams.get("range") ?? "24H";
  if (!(range in ranges))
    return NextResponse.json({ error: "Invalid range" }, { status: 400 });
  try {
    const { interval, duration } = ranges[range as keyof typeof ranges];
    const response = await info({ type: "spotMetaAndAssetCtxs" });
    if (
      !Array.isArray(response) ||
      !response[0] ||
      typeof response[0] !== "object"
    )
      throw Error("Metadata unavailable");
    const meta = response[0] as {
      tokens?: Array<{ name: string; index: number }>;
      universe?: Array<{ name: string; tokens: number[] }>;
    };
    const hype = meta.tokens?.find((token) => token.name === "HYPE");
    const usdc = meta.tokens?.find((token) => token.name === "USDC");
    const pair = meta.universe?.find(
      (item) =>
        item.tokens[0] === hype?.index && item.tokens[1] === usdc?.index,
    );
    if (!pair) throw Error("HYPE spot pair unavailable");
    const now = Date.now();
    const candles = await info({
      type: "candleSnapshot",
      req: {
        coin: pair.name,
        interval,
        startTime: now - duration,
        endTime: now,
      },
    });
    if (!Array.isArray(candles)) throw Error("Invalid candles");
    const points = candles
      .flatMap((entry) => {
        if (!entry || typeof entry !== "object") return [];
        const row = entry as Record<string, unknown>;
        const time = Number(row.t),
          close = Number(row.c),
          open = Number(row.o),
          high = Number(row.h),
          low = Number(row.l);
        if (
          ![time, close, open, high, low].every(Number.isFinite) ||
          close <= 0
        )
          return [];
        return [{ time, close, open, high, low }];
      })
      .slice(-500);
    return NextResponse.json(
      { pair: "HYPE/USDC", range, points, updatedAt: new Date().toISOString() },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=30",
        },
      },
    );
  } catch {
    return NextResponse.json(
      {
        pair: "HYPE/USDC",
        range,
        points: [],
        updatedAt: null,
        error: "Market history unavailable",
      },
      { status: 503 },
    );
  }
}
