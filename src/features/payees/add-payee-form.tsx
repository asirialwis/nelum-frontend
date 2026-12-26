"use client";

import { useState, useTransition } from "react";
import { Alert, Button, Card, Field, Select } from "@/components/ui";
import type { Result } from "@/lib/api";
import type { Bank, Payee } from "@/lib/types";
import { addPayee } from "./actions";

export function AddPayeeForm({ banks }: { banks: Bank[] }) {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<Result<Payee> | null>(null);
  const [pending, startTransition] = useTransition();
  const errors = result && !result.ok ? result.fields : {};

  if (!open) {
    return (
      <Button
        onClick={() => {
          setResult(null);
          setOpen(true);
        }}
      >
        Add a payee
      </Button>
    );
  }
  return (
    <Card className="max-w-xl p-6">
      <h2 className="mb-5 text-lg font-semibold">Add a payee</h2>
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          startTransition(async () => {
            const next = await addPayee(form);
            setResult(next);
            if (next.ok) setOpen(false);
          });
        }}
      >
        {result && !result.ok && <Alert>{result.message}</Alert>}
        <Field label="Nickname" name="nickname" required maxLength={40} autoComplete="off" error={errors.nickname} />
        <Select label="Bank" name="bankCode">
          {banks.map((b) => (
            <option key={b.code} value={b.code}>
              {b.name}
            </option>
          ))}
        </Select>
        <Field label="Account number" name="accountNumber" inputMode="numeric" required pattern="[0-9 ]{6,24}" title="6 to 20 digits" autoComplete="off" error={errors.accountNumber} />
        <Field label="Account holder's name" name="accountName" required maxLength={80} autoComplete="off" error={errors.accountName} />
        <Field label="Code from your authenticator app" name="code" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}" title="6 digits" maxLength={6} error={errors.code} />
        <div className="flex gap-2">
          <Button disabled={pending}>{pending ? "Saving…" : "Save payee"}</Button>
          <Button type="button" variant="secondary" onClick={() => setOpen(false)} disabled={pending}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
