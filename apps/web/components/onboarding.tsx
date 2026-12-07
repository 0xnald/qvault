"use client";
import { useState } from "react";
import { useAccount } from "wagmi";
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
  const { isConnected } = useAccount();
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
              setStage(keys.restored ? 4 : keys.fingerprint ? 2 : 0)
            }
          >
            {keys.restored ? "Review local key" : "Explore key setup"}{" "}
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
                  "Create and test a local key during private beta. No assets move in this setup.",
                  "ML-DSA-65 keys are generated on this device. They are held in memory and disappear when you refresh or lock the session.",
                  "Choose a long, unique password. Store the downloaded file and password separately, somewhere you control.",
                  "Select your saved file and enter its password. A local signature challenge checks that the recovered key works.",
                  "Your local recovery test is complete. Deposit and withdrawal access is separate and currently by waitlist.",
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
                  <Button onClick={() => setStage(1)}>
                    {isConnected ? "Continue" : "Try locally without a wallet"}{" "}
                    <ArrowRight size={15} />
                  </Button>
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
                  No private key is uploaded or stored in browser storage. Keep
                  this tab on a trusted device.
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
                    if (!file) throw Error("Select your backup file.");
                    if (file.size > 4096)
                      throw Error("Backup file is too large.");
                    await keys.restore(await file.text(), restorePassword);
                    setRestorePassword("");
                    setFile(null);
                    setStage(4);
                  });
                }}
              >
                <div className="field">
                  <label htmlFor="backup-file">Encrypted backup file</label>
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
                <Button type="submit" disabled={busy || !file}>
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
                <div className="notice">
                  Next: independent onchain verification and security review.
                  Real-value vault creation is blocked.
                </div>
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
