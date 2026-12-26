import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TransactionList } from "@/components/transaction-list";
import { buttonStyles, Card, PageTitle } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { formatAccount, formatMoney } from "@/lib/format";
import type { Account, TransactionPage } from "@/lib/types";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage({ params, searchParams }: PageProps<"/accounts/[id]">) {
  const id = encodeURIComponent((await params).id);
  const before = Number((await searchParams).before);
  const query = Number.isSafeInteger(before) && before > 0 ? `?before=${before}` : "";

  const [account, page] = await Promise.all([
    api<Account>(`/accounts/${id}`),
    api<TransactionPage>(`/accounts/${id}/transactions${query}`),
  ]).catch((error) => {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) notFound();
    throw error;
  });

  return (
    <>
      <PageTitle>{account.productName}</PageTitle>
      <p className="text-muted tabular-nums">{formatAccount(account.accountNumber)}</p>
      <p className="mt-1 mb-8 text-4xl font-semibold tracking-tight tabular-nums">
        {formatMoney(account.balance, account.currency)}
      </p>
      <h2 className="mb-3 text-lg font-semibold">Transactions</h2>
      <Card>
        <TransactionList items={page.items} />
      </Card>
      <div className="mt-4 flex gap-2">
        {query && (
          <Link href={`/accounts/${id}`} className={buttonStyles.secondary}>
            Newest
          </Link>
        )}
        {page.nextBefore && (
          <Link href={`/accounts/${id}?before=${page.nextBefore}`} className={buttonStyles.secondary}>
            Older
          </Link>
        )}
      </div>
    </>
  );
}
