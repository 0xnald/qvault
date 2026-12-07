"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { useState, type FormEvent } from "react";
import { X, Mail } from "lucide-react";
import { Button } from "@qvault/ui";

export function CustodyDialog({
  action,
  children,
}: {
  action: "Deposit" | "Withdraw";
  children: React.ReactNode;
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "joined" | "error"
  >("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, interest: action.toLowerCase() }),
      });
      if (!response.ok) throw new Error("Signup failed");
      setStatus("joined");
    } catch {
      setStatus("error");
    }
  }

  return (
    <Dialog.Root
      onOpenChange={(open) => {
        if (!open) setStatus("idle");
      }}
    >
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content">
          <div className="access-kicker mono">
            {"PRIVATE BETA / " + action.toUpperCase() + " ACCESS"}
          </div>
          <div className="security-icon">
            <Mail />
          </div>
          <Dialog.Title>{action} access is coming soon</Dialog.Title>
          <Dialog.Description>
            {action} is not yet available to the public. Join the waitlist to be
            notified when access opens.
          </Dialog.Description>
          <div className="access-preview">
            <span className="eyebrow">
              {action === "Withdraw" ? "INTENDED AUTHORIZATION" : "ACCESS PATH"}
            </span>
            <div className="access-preview-steps">
              {(action === "Withdraw"
                ? ["Request", "Local ML-DSA sign", "Onchain verify"]
                : ["Join waitlist", "Private beta access", "Open deposit"]
              ).map((step, index) => (
                <span key={step}>
                  <b className="mono">{"0" + (index + 1)}</b>
                  {step}
                </span>
              ))}
            </div>
            <small>
              {action === "Withdraw"
                ? "This is an architectural preview. No withdrawal transaction or signing is available in the public beta."
                : "No deposit address, asset balance or gas estimate is available in the public beta."}
            </small>
          </div>
          <Dialog.Close className="dialog-close" aria-label="Close">
            <X size={18} />
          </Dialog.Close>
          {status === "joined" ? (
            <div className="notice" role="status">
              You&apos;re on the waitlist. We&apos;ll email you when access
              opens.
            </div>
          ) : (
            <form onSubmit={submit}>
              <div className="field">
                <label htmlFor={`waitlist-${action}`}>Email address</label>
                <input
                  id={`waitlist-${action}`}
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  maxLength={254}
                  required
                />
              </div>
              <p className="waitlist-note">
                We&apos;ll use your email only for QVault access updates.
              </p>
              {status === "error" && (
                <p className="error" role="alert">
                  We couldn&apos;t join the waitlist. Please try again.
                </p>
              )}
              <div className="actions">
                <Dialog.Close asChild>
                  <Button variant="secondary" type="button">
                    Maybe later
                  </Button>
                </Dialog.Close>
                <Button type="submit" disabled={status === "submitting"}>
                  {status === "submitting" ? "Joining…" : "Join the waitlist"}
                </Button>
              </div>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
