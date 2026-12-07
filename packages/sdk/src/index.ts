import {
  defineChain,
  encodeAbiParameters,
  keccak256,
  stringToHex,
  isAddress,
  type Address,
} from "viem";
export { vaultFactoryAbi, vaultAbi, erc20Abi } from "./vault-abi";
export const elysium = defineChain({
  id: 99901,
  name: "Elysium",
  nativeCurrency: { name: "HYPE", symbol: "HYPE", decimals: 18 },
  rpcUrls: { default: { http: ["/api/rpc"] } },
  blockExplorers: {
    default: {
      name: "Elysium Explorer",
      url: "https://elysium.kinetiq.xyz/explorer",
    },
  },
});
export const staging = defineChain({
  id: 99801,
  name: "Elysium Testnet",
  nativeCurrency: { name: "HYPE", symbol: "HYPE", decimals: 18 },
  rpcUrls: { default: { http: ["http://127.0.0.1:8545"] } },
  testnet: true,
});
export const local = defineChain({
  id: 31337,
  name: "QVault Local",
  nativeCurrency: { name: "Test HYPE", symbol: "HYPE", decimals: 18 },
  rpcUrls: { default: { http: ["http://127.0.0.1:8545"] } },
  testnet: true,
});
export const custodyStatus = {
  enabled: true,
  reason: "QVault factory deployed on Elysium mainnet.",
} as const;
export const WITHDRAWAL_DOMAIN = keccak256(stringToHex("QVAULT_WITHDRAWAL_V1"));
export interface Withdrawal {
  chainId: bigint;
  vault: Address;
  token: Address;
  recipient: Address;
  amount: bigint;
  nonce: bigint;
  deadline: bigint;
}
/** Proposed wire format, not a production contract ABI. Pure PQ signs the 32-byte digest with empty context. */
export function withdrawalDigest(w: Withdrawal) {
  if (w.chainId <= 0n || w.amount <= 0n || w.nonce < 0n || w.deadline <= 0n)
    throw Error("Invalid withdrawal fields");
  for (const address of [w.vault, w.token, w.recipient])
    if (!isAddress(address)) throw Error("Invalid address");
  if (/^0x0{40}$/i.test(w.vault) || /^0x0{40}$/i.test(w.recipient))
    throw Error("Zero vault or recipient");
  return keccak256(
    encodeAbiParameters(
      [
        { type: "bytes32" },
        { type: "uint256" },
        { type: "address" },
        { type: "address" },
        { type: "address" },
        { type: "uint256" },
        { type: "uint256" },
        { type: "uint256" },
      ],
      [
        WITHDRAWAL_DOMAIN,
        w.chainId,
        w.vault,
        w.token,
        w.recipient,
        w.amount,
        w.nonce,
        w.deadline,
      ],
    ),
  );
}
export function assertElysium(chainId: number) {
  if (chainId !== elysium.id)
    throw Error(`Wrong RPC chain: expected 99901, received ${chainId}`);
}
export function explorerLink(kind: "tx" | "address", value: string) {
  const pattern = kind === "tx" ? /^0x[0-9a-fA-F]{64}$/ : /^0x[0-9a-fA-F]{40}$/;
  if (!pattern.test(value)) throw Error("Invalid explorer identifier");
  return `${elysium.blockExplorers.default.url}/${kind}/${value}`;
}
export function shortAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}
/** Bounded query helper. Caller persists the cursor and handles reorg overlap/deduplication. */
export async function eventPage<T>(
  from: bigint,
  to: bigint,
  fetchRange: (start: bigint, end: bigint) => Promise<T[]>,
  span = 1000n,
) {
  if (from < 0n || to < from || span < 1n || span > 10000n)
    throw Error("Invalid event range");
  const end = from + span - 1n > to ? to : from + span - 1n;
  return {
    events: await fetchRange(from, end),
    next: end < to ? end + 1n : null,
  };
}
