import Link from "next/link";
import { TransactionList } from "@/components/transaction-list";
import { buttonStyles, Card, Empty, PageTitle } from "@/components/ui";
import { api } from "@/lib/api";
import { formatAccount, formatMoney } from "@/lib/format";
import type { Account, TransactionPage } from "@/lib/types";

export default async function OverviewPage() {
  const accounts = await api<Account[]>("/accounts");
  const main = accounts[0];
  const recent = main && (await api<TransactionPage>(`/accounts/${main.id}/transactions?limit=5`));

  return (
    <>
      <PageTitle
        action={
          <div className="flex gap-2">
            <Link href="/transfer" className={buttonStyles.primary}>
              Send money
            </Link>
            <Link href="/bills" className={buttonStyles.secondary}>
              Pay a bill
            </Link>
          </div>
        }
      >
        Your accounts
      </PageTitle>
      <Card>
        {accounts.length === 0 && <Empty>You have no accounts yet.</Empty>}
        <ul className="divide-y divide-line">
          {accounts.map((a) => (
            <li key={a.id}>
              <Link href={`/accounts/${a.id}`} className="flex flex-wrap items-center justify-between gap-2 px-5 py-5 hover:bg-paper">
                <span>
                  <span className="block font-medium">{a.productName}</span>
                  <span className="text-sm text-muted tabular-nums">
                    {formatAccount(a.accountNumber)}
                    {a.status !== "ACTIVE" && ` · ${a.status.toLowerCase()}`}
                  </span>
                </span>
                <span className="text-2xl font-semibold tracking-tight tabular-nums">
                  {formatMoney(a.balance, a.currency)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
      {recent && (
        <>
          <div className="mt-8 mb-3 flex items-baseline justify-between">
            <h2 className="text-lg font-semibold">Latest in {main.productName}</h2>
            <Link href={`/accounts/${main.id}`} className="py-1 text-sm font-medium text-lotus hover:underline">
              See all
            </Link>
          </div>
          <Card>
            <TransactionList items={recent.items} />
          </Card>
        </>
      )}
    </>
  );
}
