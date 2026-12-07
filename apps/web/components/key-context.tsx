"use client";
import {
  createContext,
  useContext,
  useRef,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useAccount, usePublicClient } from "wagmi";
import { fromHex, keccak256, toHex, type Hex } from "viem";
import { vaultFactoryAbi } from "@qvault/sdk";
import { qVaultFactory } from "../lib/factory";
import {
  createKey,
  eraseKey,
  exportBackup,
  importBackup,
  fingerprint,
  proveRecovery,
  preparePublicKey,
  sign,
  type LocalKey,
} from "@qvault/crypto";
interface KeyState {
  fingerprint: string | null;
  backedUp: boolean;
  restored: boolean;
  saved: boolean;
  generate: () => Promise<void>;
  backup: (password: string) => Promise<string>;
  restore: (text: string, password: string) => Promise<void>;
  unlock: (password: string) => Promise<void>;
  authorize: (digest: Hex, password: string) => Promise<{ signature: Hex; preparedHash: Hex }>;
  preparedKey: () => Uint8Array;
  signDigest: (digest: Hex) => Hex;
  clear: () => void;
}
const Context = createContext<KeyState | null>(null);
export function KeyProvider({ children }: { children: React.ReactNode }) {
  const key = useRef<LocalKey | null>(null);
  const revision = useRef(0);
  const [fp, setFp] = useState<string | null>(null);
  const [backedUp, setBackedUp] = useState(false);
  const [restored, setRestored] = useState(false);
  const [saved, setSaved] = useState(false);
  const { address } = useAccount();
  const client = usePublicClient();
  const factory = qVaultFactory;
  const storageKey = address ? `qvault-backup-99901-${address.toLowerCase()}` : null;
  const savedBackup = () => {
    if (!storageKey) throw Error("Connect the wallet that owns this vault.");
    const text = localStorage.getItem(storageKey);
    if (!text) throw Error("No saved key for this wallet. Import your encrypted backup file first.");
    const record = JSON.parse(text) as { backup?: unknown; fingerprint?: unknown };
    if (typeof record.backup !== "string" || record.backup.length > 4096 || typeof record.fingerprint !== "string")
      throw Error("Saved backup is invalid. Import your backup file again.");
    return record as { backup: string; fingerprint: string };
  };
  const persist = (backup: string, fingerprint_: string) => {
    if (!storageKey) return;
    localStorage.setItem(storageKey, JSON.stringify({ backup, fingerprint: fingerprint_ }));
    setSaved(true);
  };
  const clear = useCallback(() => {
    revision.current++;
    if (key.current) eraseKey(key.current);
    key.current = null;
    setRestored(false);
  }, []);
  useEffect(() => {
    clear();
    setFp(null);
    setBackedUp(false);
    setSaved(false);
    if (!storageKey) return;
    try {
      const text = localStorage.getItem(storageKey);
      if (!text) return;
      const record = JSON.parse(text) as { backup?: unknown; fingerprint?: unknown };
      if (typeof record.backup === "string" && typeof record.fingerprint === "string") {
        setFp(record.fingerprint);
        setBackedUp(true);
        setSaved(true);
      }
    } catch { /* browser storage is optional */ }
  }, [storageKey, clear]);
  useEffect(() => {
    const handler = () => clear();
    window.addEventListener("pagehide", handler);
    return () => {
      window.removeEventListener("pagehide", handler);
      if (key.current) eraseKey(key.current);
    };
  }, [clear]);
  return (
    <Context.Provider
      value={{
        fingerprint: fp,
        backedUp,
        restored,
        saved,
        clear,
        unlock: async (password) => {
          const record = savedBackup();
          const recovered = await importBackup(record.backup, password);
          if (!proveRecovery(recovered, record.fingerprint)) {
            eraseKey(recovered);
            throw Error("The saved key does not match this wallet backup.");
          }
          if (key.current) eraseKey(key.current);
          key.current = recovered;
          setFp(record.fingerprint);
          setRestored(true);
        },
        authorize: async (digest, password) => {
          if (!/^0x[0-9a-fA-F]{64}$/.test(digest)) throw Error("Invalid withdrawal digest.");
          const record = savedBackup();
          const recovered = await importBackup(record.backup, password);
          try {
            if (!proveRecovery(recovered, record.fingerprint)) throw Error("Saved key does not match this vault.");
            const preparedHash = keccak256(toHex(preparePublicKey(recovered.publicKey)));
            const signature = sign(fromHex(digest, "bytes"), recovered);
            try { return { signature: toHex(signature), preparedHash }; }
            finally { signature.fill(0); }
          } finally { eraseKey(recovered); }
        },
        preparedKey: () => {
          if (!key.current || !restored) throw Error("Restore and test your backup first.");
          return preparePublicKey(key.current.publicKey);
        },
        signDigest: (digest) => {
          if (!key.current || !restored) throw Error("Restore and test your backup first.");
          if (!/^0x[0-9a-fA-F]{64}$/.test(digest)) throw Error("Invalid withdrawal digest.");
          const signature = sign(fromHex(digest, "bytes"), key.current);
          try {
            return toHex(signature);
          } finally {
            signature.fill(0);
          }
        },
        generate: async () => {
          if (saved) throw Error("This wallet already has a saved key. Unlock it instead.");
          if (address && factory) {
            if (!client) throw Error("Network connection unavailable.");
            const existing = await client.readContract({ address: factory, abi: vaultFactoryAbi, functionName: "vaultOf", args: [address] });
            if (existing !== "0x0000000000000000000000000000000000000000")
              throw Error("This wallet already has a vault. Import or unlock its key backup.");
          }
          clear();
          const created = createKey();
          key.current = created;
          setFp(fingerprint(created.publicKey));
        },
        backup: async (password) => {
          if (!key.current) throw Error("Generate a key first.");
          const current = revision.current;
          const result = await exportBackup(key.current, password);
          if (current !== revision.current)
            throw Error("Session changed. Generate a new key.");
          persist(result, fingerprint(key.current.publicKey));
          setBackedUp(true);
          return result;
        },
        restore: async (text, password) => {
          const current = revision.current;
          const expected = fp;
          const recovered = await importBackup(text, password);
          if (current !== revision.current) {
            eraseKey(recovered);
            throw Error("Session changed. Try restoring again.");
          }
          if (!proveRecovery(recovered, expected ?? undefined)) {
            eraseKey(recovered);
            throw Error(
              "This backup does not match the current key. Lock this session before importing a different key.",
            );
          }
          if (key.current) eraseKey(key.current);
          key.current = recovered;
          setFp(fingerprint(recovered.publicKey));
          setBackedUp(true);
          setRestored(true);
          persist(text, fingerprint(recovered.publicKey));
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useKeys() {
  const context = useContext(Context);
  if (!context) throw Error("Key provider required");
  return context;
}
