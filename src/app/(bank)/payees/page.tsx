import type { Metadata } from "next";
import Link from "next/link";
import { Card, Empty, PageTitle } from "@/components/ui";
import { removePayee } from "@/features/payees/actions";
import { AddPayeeForm } from "@/features/payees/add-payee-form";
import { api } from "@/lib/api";
import { formatAccount } from "@/lib/format";
import type { Bank, Payee } from "@/lib/types";

export const metadata: Metadata = { title: "Payees" };

export default async function PayeesPage() {
  const [payees, banks] = await Promise.all([api<Payee[]>("/payees"), api<Bank[]>("/banks")]);
  const bankNames = new Map(banks.map((b) => [b.code, b.name]));
  return (
    <>
      <PageTitle>Payees</PageTitle>
      <Card className="mb-6">
        {payees.length === 0 && <Empty>Save the people you pay often, so you type their account number once.</Empty>}
        <ul className="divide-y divide-line">
          {payees.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div>
                <p className="font-medium">{p.nickname}</p>
                <p className="text-sm text-muted tabular-nums">
                  {p.accountName}, {bankNames.get(p.bankCode) ?? p.bankCode} {formatAccount(p.accountNumber)}
                </p>
              </div>
              <div className="flex gap-4 text-sm font-medium">
                <Link href={`/transfer?payee=${p.id}`} className="py-2 text-lotus hover:underline" aria-label={`Pay ${p.nickname}`}>
                  Pay
                </Link>
                <form action={removePayee.bind(null, p.id)}>
                  <button className="py-2 text-muted hover:text-alert" aria-label={`Remove ${p.nickname}`}>
                    Remove
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      </Card>
      <AddPayeeForm banks={banks} />
    </>
  );
}
