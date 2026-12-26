import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import { TransferForm } from "@/features/payments/transfer-form";
import { api } from "@/lib/api";
import type { Account, Bank, Payee } from "@/lib/types";

export const metadata: Metadata = { title: "Transfer" };

export default async function TransferPage({ searchParams }: PageProps<"/transfer">) {
  const [accounts, payees, banks, { payee }] = await Promise.all([
    api<Account[]>("/accounts"),
    api<Payee[]>("/payees"),
    api<Bank[]>("/banks"),
    searchParams,
  ]);
  return (
    <>
      <PageTitle>Transfer money</PageTitle>
      <TransferForm accounts={accounts} payees={payees} banks={banks} initialPayee={typeof payee === "string" ? payee : undefined} />
    </>
  );
}
