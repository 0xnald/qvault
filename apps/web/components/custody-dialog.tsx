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
          <div className="security-icon">
            <Mail />
          </div>
          <Dialog.Title>{action} access is coming soon</Dialog.Title>
          <Dialog.Description>
            {action} is not yet available to the public. Join the waitlist to be
            notified when access opens.
          </Dialog.Description>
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
