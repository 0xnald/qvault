"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { X, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@qvault/ui";

export function CustodyDialog({
  action,
  children,
}: {
  action: "Deposit" | "Withdraw";
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content">
          <div className="security-icon">
            <ShieldAlert aria-hidden="true" />
          </div>
          <Dialog.Title>{action} is not enabled</Dialog.Title>
          <Dialog.Description>
            {action} is unavailable in this app configuration.
          </Dialog.Description>
          <div className="access-preview">
            <span className="eyebrow">ONCHAIN AUTHORIZATION</span>
            <div className="access-preview-steps">
              {(action === "Withdraw"
                ? ["Prepare request", "Sign with ML-DSA-44", "Verify onchain"]
                : ["Verify vault", "Confirm asset", "Submit deposit"]
              ).map((step, index) => (
                <span key={step}>
                  <b className="mono">{"0" + (index + 1)}</b>
                  {step}
                </span>
              ))}
            </div>
            <small>Vault access will appear here when configured.</small>
          </div>
          <Dialog.Close className="dialog-close" aria-label="Close">
            <X size={18} />
          </Dialog.Close>
          <div className="actions">
            <Dialog.Close asChild>
              <Button variant="secondary">Close</Button>
            </Dialog.Close>
            <Button asChild>
              <Link href="/app/security">Review security status</Link>
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
