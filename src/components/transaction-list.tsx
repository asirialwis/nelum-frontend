import { formatDay, formatMoney } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { Empty } from "./ui";

export function TransactionList({ items }: { items: Transaction[] }) {
  if (items.length === 0) return <Empty>Nothing here yet. Transactions show up as soon as they happen.</Empty>;
  return (
    <ul className="divide-y divide-line">
      {items.map((t) => (
        <li key={t.id} className="flex items-baseline justify-between gap-4 px-5 py-3.5">
          <div className="min-w-0">
            <p className="break-words">{t.description}</p>
            <p className="text-sm text-muted">{formatDay(t.postedAt)}</p>
          </div>
          <div className="shrink-0 text-right tabular-nums">
            <p className={t.direction === "CREDIT" ? "font-medium text-leaf" : "font-medium"}>
              {t.direction === "CREDIT" ? "+" : "−"}
              {formatMoney(t.amount)}
            </p>
            <p className="text-sm text-muted">{formatMoney(t.balanceAfter)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
