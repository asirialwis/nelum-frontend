"use client";

import Link from "next/link";
import { useRef, useState, useTransition, type ReactNode } from "react";
import { Alert, Button, buttonStyles, Card, OtpField } from "@/components/ui";
import type { Result } from "@/lib/api";
import { formatAccount, formatMoney } from "@/lib/format";
import type { Payment } from "@/lib/types";
import { authorisePayment } from "./actions";
import { paymentOutcome } from "./status";

type Props = {
  create: (form: FormData, idempotencyKey: string) => Promise<Result<Payment>>;
  /** The details form's fields. They stay mounted during review, so going back keeps what was typed. */
  children: (fieldErrors: Record<string, string>) => ReactNode;
};

/** Details, then review and confirm with a code, then the outcome. Shared by transfers and bills. */
export function PaymentFlow({ create, children }: Props) {
  const [payment, setPayment] = useState<Payment>();
  const [failure, setFailure] = useState<{ message: string; fields: Record<string, string> }>();
  const [pending, startTransition] = useTransition();
  // Kept when a request fails, so that pressing the button again cannot create a second payment.
  const idempotencyKey = useRef<string>(undefined);

  function submitDetails(form: FormData) {
    setFailure(undefined);
    startTransition(async () => {
      idempotencyKey.current ??= crypto.randomUUID();
      const result = await create(form, idempotencyKey.current);
      if (result.ok) return setPayment(result.data);
      if (result.code !== "UNAVAILABLE") idempotencyKey.current = undefined; // refused, so nothing was created
      setFailure(result);
    });
  }

  function submitCode(form: FormData) {
    if (!payment) return;
    setFailure(undefined);
    startTransition(async () => {
      const result = await authorisePayment(payment.id, String(form.get("code")));
      if (result.ok) setPayment(result.data);
      else setFailure(result);
    });
  }

  function edit() {
    idempotencyKey.current = undefined;
    setFailure(undefined);
    setPayment(undefined);
  }

  const reviewing = payment?.status === "PENDING_AUTHORISATION";
  return (
    <Card className="max-w-xl p-6">
      <form
        hidden={payment !== undefined}
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault(); // `action` would clear the fields after every attempt
          submitDetails(new FormData(e.currentTarget));
        }}
      >
        {failure && !payment && <Alert>{failure.message}</Alert>}
        {children(failure?.fields ?? {})}
        <Button disabled={pending}>{pending ? "Checking…" : "Review"}</Button>
      </form>

      {payment && reviewing && (
        <form action={submitCode} className="space-y-5">
          <h2 className="text-lg font-semibold">Check the details</h2>
          <Summary payment={payment} />
          {failure && <Alert>{failure.message}</Alert>}
          <OtpField />
          <div className="flex flex-wrap gap-2">
            <Button disabled={pending}>
              {pending ? "Sending…" : `Send ${formatMoney(payment.amount, payment.currency)}`}
            </Button>
            <Button type="button" variant="secondary" onClick={edit} disabled={pending}>
              Change details
            </Button>
          </div>
        </form>
      )}

      {payment && !reviewing && (
        <div role="status" className="space-y-5">
          <div>
            <h2 className="text-xl font-semibold">{paymentOutcome(payment).title}</h2>
            <p className="mt-1 text-muted">{paymentOutcome(payment).detail}</p>
          </div>
          <Summary payment={payment} />
          <div className="flex flex-wrap gap-2">
            <Link href="/" className={buttonStyles.primary}>
              Back to accounts
            </Link>
            <Button variant="secondary" onClick={edit}>
              Make another payment
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

function Summary({ payment: p }: { payment: Payment }) {
  const rows: [string, string][] = [
    ["To", p.destinationName],
    [p.type === "BILL" ? "Reference" : "Account", p.type === "BILL" ? p.destinationAccount : formatAccount(p.destinationAccount)],
    ["From", formatAccount(p.sourceAccount)],
    ["Amount", formatMoney(p.amount, p.currency)],
    ["Fee", p.fee > 0 ? formatMoney(p.fee, p.currency) : "None"],
  ];
  if (p.note) rows.push(["Note", p.note]);
  return (
    <dl className="divide-y divide-line rounded-lg bg-paper px-4">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4 py-2.5">
          <dt className="text-muted">{label}</dt>
          <dd className="min-w-0 break-words text-right font-medium tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
