"use client";
import {
  createContext,
  useContext,
  useRef,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useAccount } from "wagmi";
import {
  createKey,
  eraseKey,
  exportBackup,
  importBackup,
  fingerprint,
  proveRecovery,
  type LocalKey,
} from "@qvault/crypto";
interface KeyState {
  fingerprint: string | null;
  backedUp: boolean;
  restored: boolean;
  generate: () => Promise<void>;
  backup: (password: string) => Promise<string>;
  restore: (text: string, password: string) => Promise<void>;
  clear: () => void;
}
const Context = createContext<KeyState | null>(null);
export function KeyProvider({ children }: { children: React.ReactNode }) {
  const key = useRef<LocalKey | null>(null);
  const revision = useRef(0);
  const [fp, setFp] = useState<string | null>(null);
  const [backedUp, setBackedUp] = useState(false);
  const [restored, setRestored] = useState(false);
  const { address } = useAccount();
  const clear = useCallback(() => {
    revision.current++;
    if (key.current) eraseKey(key.current);
    key.current = null;
    setFp(null);
    setBackedUp(false);
    setRestored(false);
  }, []);
  useEffect(() => {
    clear();
  }, [address, clear]);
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
        clear,
        generate: async () => {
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
