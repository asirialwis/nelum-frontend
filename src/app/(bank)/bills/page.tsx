import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import { BillForm } from "@/features/payments/bill-form";
import { api } from "@/lib/api";
import type { Account, Biller } from "@/lib/types";

export const metadata: Metadata = { title: "Bills" };

export default async function BillsPage() {
  const [accounts, billers] = await Promise.all([api<Account[]>("/accounts"), api<Biller[]>("/billers")]);
  return (
    <>
      <PageTitle>Pay a bill</PageTitle>
      <BillForm accounts={accounts} billers={billers} />
    </>
  );
}
