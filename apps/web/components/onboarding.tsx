"use client";
import { useState } from "react";
import { useAccount, useReadContract } from "wagmi";
import { vaultFactoryAbi } from "@qvault/sdk";
import { qVaultFactory } from "../lib/factory";
import * as Dialog from "@radix-ui/react-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, Download, X, Check, KeyRound } from "lucide-react";
import { Button } from "@qvault/ui";
import { useKeys } from "./key-context";
import { WalletControl } from "./wallet";
const schema = z
  .object({
    password: z.string().min(16, "Use at least 16 characters.").max(1024),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "Passwords must match.",
  });
export function Onboarding() {
  const keys = useKeys();
  const { isConnected, address } = useAccount();
  const factory = qVaultFactory;
  const vault = useReadContract({
    address: factory,
    abi: vaultFactoryAbi,
    functionName: "vaultOf",
    args: [address ?? "0x0000000000000000000000000000000000000000"],
    query: { enabled: !!factory && !!address },
  });
  const hasVault = !!vault.data && vault.data !== "0x0000000000000000000000000000000000000000";
  const generationBlocked = hasVault || (!!factory && !!address && (vault.isPending || vault.isError));
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [restorePassword, setRestorePassword] = useState("");
  const [understood, setUnderstood] = useState(false);
  const [toast, setToast] = useState("");
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  });
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "The operation failed. Try again.",
      );
    } finally {
      setBusy(false);
    }
  };
  const close = (next: boolean) => {
    if (busy) return;
    setOpen(next);
    if (!next) {
      form.reset();
      setRestorePassword("");
      setFile(null);
      setError("");
    }
  };
  return (
    <>
      <Dialog.Root open={open} onOpenChange={close}>
        <Dialog.Trigger asChild>
          <Button
            onClick={() =>
              setStage(keys.saved ? 3 : keys.fingerprint ? 2 : 0)
            }
          >
            {keys.saved ? "Unlock key" : "Explore key setup"}{" "}
            <ArrowRight size={15} />
          </Button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay" />
          <Dialog.Content
            className="dialog-content"
            onInteractOutside={(event) => {
              if (busy) event.preventDefault();
            }}
          >
            <Dialog.Close
              className="dialog-close"
              aria-label="Close key setup"
              disabled={busy}
            >
              <X size={18} />
            </Dialog.Close>
            <div
              className="onboarding-steps"
              aria-label={`Step ${stage + 1} of 5`}
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <span className={i <= stage ? "complete" : ""} key={i} />
              ))}
            </div>
            <Dialog.Title>
              {
                [
                  "Your wallet. Your second key.",
                  "Generate your local key",
                  "Save an encrypted backup",
                  "Prove you can recover",
                  "Your local recovery test",
                ][stage]
              }
            </Dialog.Title>
            <Dialog.Description>
              {
                [
                  "Create and test a local key. No assets move in this setup.",
                  "ML-DSA-44 keys are generated on this device. They are held in memory and disappear when you refresh or lock the session. Earlier ML-DSA-65 backups cannot authorize this key.",
                  "Choose a long, unique password. Store the downloaded file and password separately, somewhere you control.",
                  keys.saved
                    ? "Enter your creation password to unlock this wallet's saved key. You can also import an encrypted backup file."
                    : "Select your encrypted backup file and enter its creation password.",
                  "Your key is ready for vault actions in this session.",
                ][stage]
              }
            </Dialog.Description>
            {stage === 0 && (
              <>
                <div className="notice">
                  Lost key + lost backup = potentially permanent loss of access.
                  There is no support reset.
                </div>
                <div className="actions">
                  {!isConnected && <WalletControl />}
                  {!generationBlocked && <Button onClick={() => setStage(1)}>
                    {isConnected ? "Continue" : "Try locally without a wallet"}{" "}
                    <ArrowRight size={15} />
                  </Button>}
                </div>
                <button className="inline-link" onClick={() => setStage(3)}>
                  Already have a backup? Restore it
                </button>
              </>
            )}
            {stage === 1 && (
              <>
                <div className="security-icon">
                  <KeyRound />
                </div>
                <p>
                  Your encrypted key backup is saved locally after you choose a password. The unlocked key remains in memory for this session.
                </p>
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={understood}
                    onChange={(e) => setUnderstood(e.target.checked)}
                  />{" "}
                  I understand this key is held locally, and closing or
                  refreshing the page clears it.
                </label>
                <Button
                  disabled={!understood || busy}
                  onClick={() =>
                    run(async () => {
                      await keys.generate();
                      setStage(2);
                    })
                  }
                >
                  {busy ? "Generating…" : "Generate local key"}
                </Button>
              </>
            )}
            {stage === 2 && (
              <>
                <p className="fingerprint mono">{keys.fingerprint}</p>
                <form
                  onSubmit={form.handleSubmit((values) =>
                    run(async () => {
                      const data = await keys.backup(values.password);
                      const url = URL.createObjectURL(
                        new Blob([data], { type: "application/json" }),
                      );
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "qvault-key-backup.qvault";
                      a.click();
                      setTimeout(() => URL.revokeObjectURL(url), 1000);
                      form.reset();
                      setStage(3);
                      setToast(
                        "Encrypted backup prepared. Restore the saved file to verify it.",
                      );
                      setTimeout(() => setToast(""), 5000);
                    }),
                  )}
                >
                  <div className="field">
                    <label htmlFor="backup-password">Backup password</label>
                    <input
                      id="backup-password"
                      type="password"
                      autoComplete="new-password"
                      {...form.register("password")}
                    />
                    <small>
                      At least 16 characters. A long random passphrase is best.
                    </small>
                    {form.formState.errors.password && (
                      <span className="error">
                        {form.formState.errors.password.message}
                      </span>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor="confirm-password">Confirm password</label>
                    <input
                      id="confirm-password"
                      type="password"
                      autoComplete="new-password"
                      {...form.register("confirm")}
                    />
                    {form.formState.errors.confirm && (
                      <span className="error">
                        {form.formState.errors.confirm.message}
                      </span>
                    )}
                  </div>
                  <Button type="submit" disabled={busy}>
                    <Download size={15} />
                    {busy ? "Encrypting…" : "Download encrypted backup"}
                  </Button>
                </form>
              </>
            )}
            {stage === 3 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void run(async () => {
                    if (file) {
                      if (file.size > 4096) throw Error("Backup file is too large.");
                      await keys.restore(await file.text(), restorePassword);
                    } else {
                      await keys.unlock(restorePassword);
                    }
                    setRestorePassword("");
                    setFile(null);
                    setStage(4);
                  });
                }}
              >
                <div className="field">
                  <label htmlFor="backup-file">Encrypted backup file{keys.saved ? " (optional)" : ""}</label>
                  <input
                    id="backup-file"
                    type="file"
                    accept=".qvault,.json"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="restore-password">Backup password</label>
                  <input
                    id="restore-password"
                    type="password"
                    autoComplete="off"
                    value={restorePassword}
                    onChange={(e) => setRestorePassword(e.target.value)}
                  />
                </div>
                <Button type="submit" disabled={busy || (!file && !keys.saved)}>
                  {busy ? "Restoring locally…" : "Restore and test key"}
                </Button>
              </form>
            )}
            {stage === 4 && (
              <>
                <div className="row success">
                  <Check size={20} />{" "}
                  {keys.restored
                    ? "Backup restored and signature verified locally."
                    : "No recovered key in this session."}
                </div>
                <p className="fingerprint mono" style={{ margin: "20px 0" }}>
                  {keys.fingerprint ?? "Session locked"}
                </p>
                <div className="notice">Your key is ready for vault authorization.</div>
                <div className="actions">
                  <Button onClick={() => close(false)}>
                    Return to dashboard
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      keys.clear();
                      setStage(0);
                    }}
                  >
                    Lock and clear key
                  </Button>
                </div>
              </>
            )}
            {error && (
              <p role="alert" className="error" style={{ marginTop: 16 }}>
                {error}
              </p>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </>
  );
}
