import { NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { createPublicClient, http, parseAbiItem, type Address } from "viem";
import deployment from "../../../../../deployments/elysium-mainnet.json";
import { qVaultFactory } from "../../../lib/factory";
import { vaultAssets } from "../../../lib/vault-assets";
import type { TvlSnapshot, VaultBalances } from "../../../lib/tvl";

export const dynamic = "force-dynamic";
export const maxDuration = 30;
const vaultCreated = parseAbiItem(
  "event VaultCreated(address indexed wallet, address indexed vault, address indexed preparedKey)",
);
const balanceOf = [
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
] as const;
const segmentSize = 50_000n;

export async function GET() {
  try {
    const url = process.env.ELYSIUM_RPC_URL;
    if (!url || new URL(url).protocol !== "https:")
      throw Error("RPC unavailable");
    const client = createPublicClient({
      transport: http(url, { timeout: 15_000, retryCount: 1 }),
    });
    if ((await client.getChainId()) !== deployment.chainId)
      throw Error("RPC chain mismatch");
    const latest = await client.getBlockNumber();
    const first = BigInt(deployment.deploymentBlock);
    const cachedSegment = unstable_cache(
      async (from: string, to: string) => {
        const logs = await client.getLogs({
          address: qVaultFactory,
          event: vaultCreated,
          fromBlock: BigInt(from),
          toBlock: BigInt(to),
        });
        return logs
          .map((log) => log.args.vault)
          .filter((vault): vault is Address => !!vault);
      },
      ["qvault-vaults", qVaultFactory, String(first)],
      { revalidate: false },
    );
    const vaults = new Set<Address>();
    for (let from = first; from <= latest; from += segmentSize) {
      const end = from + segmentSize - 1n;
      const to = end < latest ? end : latest;
      const fullAndSettled = end + 100n <= latest;
      const addresses = fullAndSettled
        ? await cachedSegment(String(from), String(to))
        : (
            await client.getLogs({
              address: qVaultFactory,
              event: vaultCreated,
              fromBlock: from,
              toBlock: to,
            })
          )
            .map((log) => log.args.vault)
            .filter((vault): vault is Address => !!vault);
      for (const address of addresses) vaults.add(address);
    }
    const totals: Record<string, bigint> = Object.fromEntries(
      vaultAssets.map((asset) => [asset.symbol, 0n]),
    );
    const addresses = [...vaults];
    for (let start = 0; start < addresses.length; start += 8) {
      await Promise.all(
        addresses.slice(start, start + 8).map(async (vault) => {
          const amounts = await Promise.all(
            vaultAssets.map((asset) =>
              asset.symbol === "HYPE"
                ? client.getBalance({ address: vault, blockNumber: latest })
                : client.readContract({
                    address: asset.address,
                    abi: balanceOf,
                    functionName: "balanceOf",
                    args: [vault],
                    blockNumber: latest,
                  }),
            ),
          );
          vaultAssets.forEach((asset, index) => {
            totals[asset.symbol] += amounts[index];
          });
        }),
      );
    }
    const balances = Object.fromEntries(
      vaultAssets.map((asset) => [asset.symbol, String(totals[asset.symbol])]),
    ) as VaultBalances;
    const snapshot: TvlSnapshot = {
      balances,
      vaultCount: addresses.length,
      blockNumber: String(latest),
      updatedAt: new Date().toISOString(),
    };
    return NextResponse.json(snapshot, {
      headers: {
        "Cache-Control": "public, s-maxage=25, stale-while-revalidate=20",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "TVL unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
