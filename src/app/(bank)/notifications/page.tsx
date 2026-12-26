import type { Metadata } from "next";
import { refresh } from "next/cache";
import { Button, Card, Empty, PageTitle } from "@/components/ui";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { Notification } from "@/lib/types";

export const metadata: Metadata = { title: "Notifications" };

async function markAllRead() {
  "use server";
  await api("/notifications/read", { method: "POST" });
  refresh();
}

export default async function NotificationsPage() {
  const notifications = await api<Notification[]>("/notifications");
  return (
    <>
      <PageTitle
        action={
          notifications.some((n) => !n.read) && (
            <form action={markAllRead}>
              <Button variant="secondary">Mark all as read</Button>
            </form>
          )
        }
      >
        Notifications
      </PageTitle>
      <Card>
        {notifications.length === 0 && <Empty>You will hear from us here when a payment goes through or fails.</Empty>}
        <ul className="divide-y divide-line">
          {notifications.map((n) => (
            <li key={n.id} className="px-5 py-4">
              <p className="font-medium">
                {n.title}
                {!n.read && <span className="ml-2 rounded-md bg-lotus-tint px-2 py-0.5 text-xs text-lotus-dark">New</span>}
              </p>
              <p className="mt-0.5">{n.body}</p>
              <p className="mt-0.5 text-sm text-muted">{formatDateTime(n.createdAt)}</p>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
