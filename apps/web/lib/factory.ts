import { isAddress } from "viem";

// Verified Elysium mainnet factory. An explicit public setting may override it for staging.
const deployedFactory = "0xd96d181d60af3227885c68a25099072f7fd60a3d" as const;
const configured = process.env.NEXT_PUBLIC_QVAULT_FACTORY_ADDRESS;
export const qVaultFactory = configured && isAddress(configured) ? configured : deployedFactory;
