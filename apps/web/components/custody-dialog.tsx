"use client";
import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { X, FlaskConical } from "lucide-react";
import { Button } from "@qvault/ui";
export function CustodyDialog({
  action,
  children,
}: {
  action: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content">
          <div className="security-icon">
            <FlaskConical />
          </div>
          <Dialog.Title>{action} is not available yet</Dialog.Title>
          <Dialog.Description>
            This preview cannot hold or move assets. Onchain post-quantum
            verification, custody contracts and independent security review must
            be completed first.
          </Dialog.Description>
          <Dialog.Close className="dialog-close" aria-label="Close">
            <X size={18} />
          </Dialog.Close>
          <div className="notice">
            No transaction will be requested. Never send funds to an unreviewed
            vault address.
          </div>
          <div className="actions">
            <Dialog.Close asChild>
              <Button variant="secondary">Got it</Button>
            </Dialog.Close>
            <Button asChild>
              <Link href="/docs">View release requirements</Link>
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
