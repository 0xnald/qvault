"use client";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { Wallet, X, LogOut } from "lucide-react";
import { Button } from "@qvault/ui";
import { shortAddress } from "@qvault/sdk";
export function WalletControl() {
  const [open, setOpen] = useState(false);
  const [networkError, setNetworkError] = useState('');
  const [validating, setValidating] = useState(false);
  const { address, chainId, isConnected } = useAccount();
  const { connectAsync, connectors, isPending, error } = useConnect();
  const { disconnect } = useDisconnect();
  const {
    switchChain,
    isPending: switching,
    error: switchError,
  } = useSwitchChain();
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="secondary">
          <Wallet size={15} />
          {isConnected && address ? shortAddress(address) : "Connect wallet"}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content">
          <Dialog.Title>
            {isConnected ? "Your connected wallet" : "Connect your wallet"}
          </Dialog.Title>
          <Dialog.Description>
            Connect an EVM wallet to view its Elysium gas balance. Connection
            does not authorize a vault withdrawal.
          </Dialog.Description>
          <Dialog.Close
            className="dialog-close"
            aria-label="Close wallet dialog"
          >
            <X size={19} />
          </Dialog.Close>
          {isConnected ? (
            <>
              <p className="fingerprint mono">{address}</p>
              <p className="muted">
                {chainId === 99901
                  ? "Connected to Elysium (99901)"
                  : `Wallet network: ${chainId}. Switch to Elysium to continue.`}
              </p>
              <div className="actions">
                {chainId !== 99901 && (
                  <Button
                    onClick={async () => {
                      setValidating(true); setNetworkError('');
                      try {
                        const url=process.env.NEXT_PUBLIC_ELYSIUM_WALLET_RPC_URL;
                        if(!url || new URL(url).protocol!=='https:') throw Error('Wallet network endpoint is not configured.');
                        const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_chainId',params:[]}),signal:AbortSignal.timeout(10000)});
                        const data=await response.json();
                        if(!response.ok || data.result!=='0x1863d') throw Error('Could not validate Elysium. No network change was requested.');
                        switchChain({chainId:99901});
                      } catch(e) {setNetworkError(e instanceof Error?e.message:'Network validation failed.');}
                      finally {setValidating(false);}
                    }}
                    disabled={switching || validating}
                  >
                    {validating?'Validating Elysium…':switching ? "Confirm in wallet…" : "Switch to Elysium"}
                  </Button>
                )}
                <Button
                  variant="secondary"
                  onClick={() => {
                    disconnect();
                    setOpen(false);
                  }}
                >
                  <LogOut size={15} /> Disconnect
                </Button>
              </div>
              {switchError && (
                <p className="error" role="alert">
                  Network switch failed or was declined. Try again in your
                  wallet.
                </p>
              )}
              {networkError && <p className="error" role="alert">{networkError}</p>}
            </>
          ) : (
            <>
              <div className="section-stack">
                {connectors.map((connector) => (
                  <Button
                    key={connector.uid}
                    variant="secondary"
                    disabled={isPending}
                    onClick={async () => {
                      try {
                        await connectAsync({ connector });
                        setOpen(false);
                      } catch {
                        /* wagmi exposes the error below */
                      }
                    }}
                  >
                    {isPending ? "Confirm in your wallet…" : connector.name}
                  </Button>
                ))}
              </div>
              <p className="muted">
                Use a browser with an installed EVM wallet, or open this page
                inside your mobile wallet’s browser.
              </p>
              {error && (
                <p className="error" role="alert">
                  Could not connect. Check that a wallet is installed, unlock
                  it, and approve the request.
                </p>
              )}
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
