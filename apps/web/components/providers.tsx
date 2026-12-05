"use client";
import { useState } from "react";
import { WagmiProvider, createConfig, http, injected } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { elysium } from "@qvault/sdk";
import { KeyProvider } from "./key-context";
const config = createConfig({
  chains: [{...elysium, rpcUrls: {default: {http: [process.env.NEXT_PUBLIC_ELYSIUM_WALLET_RPC_URL || '/api/rpc']}}}],
  connectors: [injected()],
  transports: {
    [elysium.id]: http("/api/rpc", { retryCount: 1, timeout: 12000 }),
  },
  ssr: true,
});
export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
      }),
  );
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={client}>
        <KeyProvider>{children}</KeyProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
