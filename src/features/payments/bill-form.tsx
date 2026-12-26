"use client";

import { useState } from "react";
import { Field, Select } from "@/components/ui";
import type { Account, Biller } from "@/lib/types";
import { AccountSelect } from "./account-select";
import { createBill } from "./actions";
import { PaymentFlow } from "./payment-flow";
import { AmountField } from "./transfer-form";

export function BillForm({ accounts, billers }: { accounts: Account[]; billers: Biller[] }) {
  const [billerCode, setBillerCode] = useState(billers[0]?.code);
  const biller = billers.find((b) => b.code === billerCode);

  return (
    <PaymentFlow
      create={(form, key) =>
        createBill(
          {
            sourceAccount: String(form.get("sourceAccount")),
            billerCode: String(form.get("billerCode")),
            reference: String(form.get("reference")).trim(),
            amount: String(form.get("amount")),
          },
          key,
        )
      }
    >
      {(errors) => (
        <>
          <Select label="Biller" name="billerCode" value={billerCode} onChange={(e) => setBillerCode(e.target.value)}>
            {billers.map((b) => (
              <option key={b.code} value={b.code}>
                {b.name} ({b.category})
              </option>
            ))}
          </Select>
          <Field label={biller?.referenceLabel ?? "Reference"} name="reference" autoComplete="off" required maxLength={40} error={errors.reference} />
          <AccountSelect accounts={accounts} label="Pay from" name="sourceAccount" />
          <AmountField error={errors.amount} />
        </>
      )}
    </PaymentFlow>
  );
}
