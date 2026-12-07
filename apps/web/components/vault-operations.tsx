"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import {
  formatUnits, isAddress, keccak256, numberToHex, parseEther, parseUnits, toHex,
  type Address, type Hex,
} from "viem";
import { Button } from "@qvault/ui";
import { erc20Abi, elysium, vaultAbi, vaultFactoryAbi, withdrawalDigest } from "@qvault/sdk";
import { vaultAsset, vaultAssets, type VaultAssetSymbol } from "../lib/vault-assets";
import { qVaultFactory } from "../lib/factory";
import { useKeys } from "./key-context";
import { CustodyDialog } from "./custody-dialog";

const zero = "0x0000000000000000000000000000000000000000" as const;
type BalanceMap = Record<VaultAssetSymbol, { wallet: bigint; vault: bigint }>;

export function VaultOperations({
  prices,
  onValuationChange,
}: {
  prices: Record<string, number | null>;
  onValuationChange: (value: number | null) => void;
}) {
  const { address, chainId } = useAccount();
  const client = usePublicClient();
  const { data: wallet } = useWalletClient();
  const keys = useKeys();
  const [vault, setVault] = useState<Address | null>(null);
  const [balances, setBalances] = useState<BalanceMap | null>(null);
  const [depositAsset, setDepositAsset] = useState<VaultAssetSymbol>("HYPE");
  const [withdrawAsset, setWithdrawAsset] = useState<VaultAssetSymbol>("HYPE");
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [withdrawPassword, setWithdrawPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const factory = qVaultFactory;

  const refresh = useCallback(async () => {
    if (!factory || !address || !client) {
      setVault(null);
      setBalances(null);
      return;
    }
    const found = await client.readContract({
      address: factory, abi: vaultFactoryAbi, functionName: "vaultOf", args: [address],
    });
    const vaultAddress = found === zero ? null : found;
    const next = {} as BalanceMap;
    await Promise.all(vaultAssets.map(async (asset) => {
      if (asset.address === zero) {
        const [walletBalance, vaultBalance] = await Promise.all([
          client.getBalance({ address }),
          vaultAddress ? client.getBalance({ address: vaultAddress }) : Promise.resolve(0n),
        ]);
        next[asset.symbol] = { wallet: walletBalance, vault: vaultBalance };
      } else {
        const [walletBalance, vaultBalance] = await Promise.all([
          client.readContract({ address: asset.address, abi: erc20Abi, functionName: "balanceOf", args: [address] }),
          vaultAddress
            ? client.readContract({ address: asset.address, abi: erc20Abi, functionName: "balanceOf", args: [vaultAddress] })
            : Promise.resolve(0n),
        ]);
        next[asset.symbol] = { wallet: walletBalance, vault: vaultBalance };
      }
    }));
    setVault(vaultAddress);
    setBalances(next);
  }, [factory, address, client]);

  useEffect(() => {
    void refresh().catch(() => setError("Vault balances could not be loaded. Retry by refreshing the page."));
  }, [refresh]);
  useEffect(() => setRecipient(address ?? ""), [address]);
  useEffect(() => {
    if (!balances) {
      onValuationChange(0);
      return;
    }
    let total = 0;
    for (const asset of vaultAssets) {
      const amount = balances[asset.symbol].vault;
      if (amount === 0n) continue;
      const price = prices[asset.symbol];
      if (price === null || !Number.isFinite(price) || price <= 0) {
        onValuationChange(null);
        return;
      }
      total += Number(formatUnits(amount, asset.decimals)) * price;
    }
    onValuationChange(Number.isFinite(total) ? total : null);
  }, [balances, prices, onValuationChange]);

  if (!factory) {
    return <div className="actions">
      <CustodyDialog action="Deposit"><Button>Deposit</Button></CustodyDialog>
      <CustodyDialog action="Withdraw"><Button variant="secondary">Withdraw</Button></CustodyDialog>
    </div>;
  }

  const ready = () => {
    if (!address || !client || !wallet) throw Error("Connect your wallet first.");
    if (chainId !== elysium.id) throw Error("Switch your wallet to Elysium chain 99901.");
    return { owner: address, publicClient: client, signer: wallet };
  };
  const wait = async (hash: Hex) => {
    if (!client) throw Error("RPC unavailable.");
    const receipt = await client.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success") throw Error(`Transaction reverted: ${hash}`);
    setStatus(`Confirmed: ${hash}`);
    await refresh();
    return receipt;
  };
  const run = async (operation: () => Promise<void>) => {
    setBusy(true);
    setError("");
    setStatus("");
    try { await operation(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Transaction failed."); }
    finally { setBusy(false); }
  };
  const quantity = (symbol: VaultAssetSymbol, text: string, available: bigint) => {
    if (!text.trim()) throw Error("Enter an amount.");
    const parsed = parseUnits(text, vaultAsset(symbol).decimals);
    if (parsed <= 0n) throw Error("Amount must be greater than zero.");
    if (parsed > available) throw Error("Amount exceeds the available balance.");
    return parsed;
  };
  const maxDeposit = () => {
    const asset = vaultAsset(depositAsset);
    const available = balances?.[depositAsset].wallet ?? 0n;
    const amount = depositAsset === "HYPE" ? available > parseEther("0.01") ? available - parseEther("0.01") : 0n : available;
    setDepositAmount(formatUnits(amount, asset.decimals));
  };
  const maxWithdraw = () => {
    setWithdrawAmount(formatUnits(balances?.[withdrawAsset].vault ?? 0n, vaultAsset(withdrawAsset).decimals));
  };
  const createVault = () => run(async () => {
    const { owner, signer } = ready();
    if (vault) throw Error("Your vault already exists.");
    const blob = keys.preparedKey();
    const runtime = toHex(blob);
    const size = numberToHex(blob.length, { size: 2 }).slice(2);
    const init = `0x61${size}600e60003961${size}6000f3${runtime.slice(2)}` as Hex;
    setStatus("Deploying your public key…");
    const keyReceipt = await wait(await signer.sendTransaction({ account: owner, data: init }));
    if (!keyReceipt.contractAddress) throw Error("Key deployment returned no address.");
    setStatus("Creating your vault…");
    await wait(await signer.writeContract({
      account: owner, address: factory, abi: vaultFactoryAbi, functionName: "createVault",
      args: [keyReceipt.contractAddress, keccak256(runtime)],
    }));
    keys.clear();
  });
  const deposit = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      const { owner, publicClient, signer } = ready();
      if (!vault || !balances) throw Error("Create a vault first.");
      const asset = vaultAsset(depositAsset);
      const amount = quantity(depositAsset, depositAmount, balances[depositAsset].wallet);
      if (asset.address === zero) {
        await wait(await signer.writeContract({ account: owner, address: vault, abi: vaultAbi, functionName: "depositNative", value: amount }));
      } else {
        const allowance = await publicClient.readContract({ address: asset.address, abi: erc20Abi, functionName: "allowance", args: [owner, vault] });
        if (allowance < amount) {
          setStatus("Approving token…");
          await wait(await signer.writeContract({ account: owner, address: asset.address, abi: erc20Abi, functionName: "approve", args: [vault, amount] }));
        }
        await wait(await signer.writeContract({ account: owner, address: vault, abi: vaultAbi, functionName: "depositToken", args: [asset.address, amount] }));
      }
      setDepositAmount("");
    });
  };
  const withdraw = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      const { owner, publicClient, signer } = ready();
      if (!vault || !balances) throw Error("Create a vault first.");
      if (!isAddress(recipient) || recipient === zero) throw Error("Enter a valid recipient.");
      const asset = vaultAsset(withdrawAsset);
      const amount = quantity(withdrawAsset, withdrawAmount, balances[withdrawAsset].vault);
      const nonce = await publicClient.readContract({ address: vault, abi: vaultAbi, functionName: "nonce" });
      const deadline = BigInt(Math.floor(Date.now() / 1000) + 900);
      const digest = withdrawalDigest({ chainId: 99901n, vault, token: asset.address, recipient, amount, nonce, deadline });
      const { signature, preparedHash } = await keys.authorize(digest, withdrawPassword);
      setWithdrawPassword("");
      const registeredHash = await publicClient.readContract({ address: vault, abi: vaultAbi, functionName: "preparedKeyCodeHash" });
      if (preparedHash !== registeredHash) throw Error("This backup does not match the key registered to your vault.");
      setStatus("Submitting signed withdrawal…");
      await wait(await signer.writeContract({
        account: owner, address: vault, abi: vaultAbi, functionName: "withdraw",
        args: [asset.address, recipient, amount, nonce, deadline, signature],
      }));
      setWithdrawAmount("");
    });
  };
  const options = vaultAssets.map((asset) => <option key={asset.symbol} value={asset.symbol}>{asset.label}</option>);

  return <div className="vault-operations">
    {!address ? <p>Connect a wallet to access your vault.</p> : !vault ? <div className="actions">
      <Button onClick={() => void createVault()} disabled={busy || !keys.restored}>Create vault</Button>
      {!keys.restored && <span>Unlock or import your key backup first.</span>}
    </div> : <>
      <div className="status-row"><span>Vault</span><span className="mono break">{vault}</span></div>
      <div className="vault-action-grid">
        <form onSubmit={deposit} className="vault-action-card">
          <h3>Deposit</h3>
          <div className="field"><label htmlFor="deposit-asset">Asset</label><select id="deposit-asset" value={depositAsset} onChange={(event) => { setDepositAsset(event.target.value as VaultAssetSymbol); setDepositAmount(""); }}>{options}</select></div>
          <div className="field"><label htmlFor="deposit-amount">Amount</label><div className="amount-control"><input id="deposit-amount" inputMode="decimal" value={depositAmount} onChange={(event) => setDepositAmount(event.target.value)} placeholder="0.0" /><button type="button" onClick={maxDeposit}>MAX</button></div></div>
          <p className="muted">Wallet balance: {balances ? formatUnits(balances[depositAsset].wallet, vaultAsset(depositAsset).decimals) : "Loading"} {vaultAsset(depositAsset).label}</p>
          <Button type="submit" disabled={busy || !balances}>Deposit</Button>
        </form>
        <form onSubmit={withdraw} className="vault-action-card">
          <h3>Withdraw</h3>
          <div className="field"><label htmlFor="withdraw-asset">Asset</label><select id="withdraw-asset" value={withdrawAsset} onChange={(event) => { setWithdrawAsset(event.target.value as VaultAssetSymbol); setWithdrawAmount(""); }}>{options}</select></div>
          <div className="field"><label htmlFor="withdraw-amount">Amount</label><div className="amount-control"><input id="withdraw-amount" inputMode="decimal" value={withdrawAmount} onChange={(event) => setWithdrawAmount(event.target.value)} placeholder="0.0" /><button type="button" onClick={maxWithdraw}>MAX</button></div></div>
          <p className="muted">Vault balance: {balances ? formatUnits(balances[withdrawAsset].vault, vaultAsset(withdrawAsset).decimals) : "Loading"} {vaultAsset(withdrawAsset).label}</p>
          <div className="field"><label htmlFor="withdraw-recipient">Recipient</label><input id="withdraw-recipient" value={recipient} onChange={(event) => setRecipient(event.target.value)} /></div>
          <div className="field"><label htmlFor="withdraw-password">Key password</label><input id="withdraw-password" type="password" autoComplete="off" value={withdrawPassword} onChange={(event) => setWithdrawPassword(event.target.value)} /></div>
          {!keys.saved && <p>Import your encrypted backup in Key setup to enable withdrawal.</p>}
          <Button type="submit" variant="secondary" disabled={busy || !balances || !keys.saved}>Withdraw</Button>
        </form>
      </div>
    </>}
    {status && <p role="status" className="mono break">{status}</p>}
    {error && <p role="alert" className="error">{error}</p>}
  </div>;
}
