import type { Metadata } from "next";
import { Card, Empty, PageTitle } from "@/components/ui";
import { paymentStatus } from "@/features/payments/status";
import { api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { Payment } from "@/lib/types";

export const metadata: Metadata = { title: "Activity" };

const tones = {
  good: "bg-leaf-tint text-leaf",
  bad: "bg-alert-tint text-alert",
  wait: "bg-paper text-muted",
};

export default async function ActivityPage() {
  const payments = await api<Payment[]>("/payments");
  return (
    <>
      <PageTitle>Payment activity</PageTitle>
      <Card>
        {payments.length === 0 && <Empty>Payments you make will be listed here with their status.</Empty>}
        <ul className="divide-y divide-line">
          {payments.map((p) => {
            const { label, tone } = paymentStatus(p);
            return (
              <li key={p.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="break-words">{p.destinationName}</p>
                  <p className="text-sm text-muted">{formatDateTime(p.createdAt)}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-medium tabular-nums">{formatMoney(p.amount, p.currency)}</p>
                  <span className={`mt-1 inline-block rounded-md px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{label}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
