"use client";

import { useState } from "react";
import { Field, Select } from "@/components/ui";
import { formatAccount } from "@/lib/format";
import { OWN_BANK_CODE, type Account, type Bank, type Payee } from "@/lib/types";
import { AccountSelect } from "./account-select";
import { createTransfer } from "./actions";
import { PaymentFlow } from "./payment-flow";

type Target = "payee" | "own" | "new";
type Props = { accounts: Account[]; payees: Payee[]; banks: Bank[]; initialPayee?: string };

export function TransferForm({ accounts, payees, banks, initialPayee }: Props) {
  const [target, setTarget] = useState<Target>(payees.length > 0 ? "payee" : "new");
  const [bankCode, setBankCode] = useState(OWN_BANK_CODE);

  const targets: [Target, string][] = [
    ["payee", "Saved payee"],
    ["own", "My account"],
    ["new", "New account"],
  ];

  function destination(form: FormData) {
    if (target === "own") {
      return { bankCode: OWN_BANK_CODE, accountNumber: String(form.get("ownAccount")), accountName: "" };
    }
    if (target === "payee") {
      const payee = payees.find((p) => p.id === form.get("payee"))!;
      return { bankCode: payee.bankCode, accountNumber: payee.accountNumber, accountName: payee.accountName };
    }
    return {
      bankCode,
      accountNumber: String(form.get("accountNumber")).replace(/\s/g, ""),
      accountName: String(form.get("accountName") ?? "").trim(),
    };
  }

  return (
    <PaymentFlow
      create={(form, key) =>
        createTransfer(
          {
            sourceAccount: String(form.get("sourceAccount")),
            ...destination(form),
            amount: String(form.get("amount")),
            note: String(form.get("note")),
          },
          key,
        )
      }
    >
      {(errors) => (
        <>
          <AccountSelect accounts={accounts} label="From" name="sourceAccount" />
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">To</legend>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-paper p-1 text-sm">
              {targets.map(([value, label]) => (
                <label
                  key={value}
                  className="flex min-h-10 cursor-pointer items-center justify-center rounded-md px-2 text-center has-checked:bg-card has-checked:font-medium has-checked:shadow-sm has-disabled:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-lotus"
                >
                  <input
                    type="radio"
                    name="target"
                    value={value}
                    checked={target === value}
                    onChange={() => setTarget(value)}
                    disabled={(value === "payee" && payees.length === 0) || (value === "own" && accounts.length < 2)}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          {target === "payee" && (
            <Select label="Payee" name="payee" defaultValue={initialPayee} required>
              {payees.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nickname}, {formatAccount(p.accountNumber)}
                </option>
              ))}
            </Select>
          )}
          {target === "own" && <AccountSelect accounts={accounts} label="My account" name="ownAccount" />}
          {target === "new" && (
            <>
              <Select label="Bank" name="bankCode" value={bankCode} onChange={(e) => setBankCode(e.target.value)}>
                {banks.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.name}
                  </option>
                ))}
              </Select>
              <Field label="Account number" name="accountNumber" inputMode="numeric" autoComplete="off" required pattern="[0-9 ]{6,24}" title="6 to 20 digits" error={errors.accountNumber} />
              {bankCode !== OWN_BANK_CODE && (
                <Field label="Account holder's name" name="accountName" autoComplete="off" required maxLength={80} error={errors.accountName} />
              )}
            </>
          )}
          <AmountField error={errors.amount} />
          <Field label="Note (optional)" name="note" maxLength={40} autoComplete="off" hint="Both of you will see this" error={errors.note} />
        </>
      )}
    </PaymentFlow>
  );
}

export function AmountField({ error }: { error?: string }) {
  return (
    <Field
      label="Amount (LKR)"
      name="amount"
      inputMode="decimal"
      autoComplete="off"
      required
      pattern="[0-9]{1,12}(\.[0-9]{1,2})?"
      title="An amount such as 2500 or 2500.50"
      placeholder="0.00"
      error={error}
    />
  );
}
