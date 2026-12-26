import Link from "next/link";
import { Nav } from "@/components/nav";
import { Logo } from "@/components/ui";
import { logout } from "@/features/auth/actions";
import { IdleLogout } from "@/features/auth/idle-logout";
import { api } from "@/lib/api";
import type { Notification } from "@/lib/types";

export default async function BankLayout({ children }: LayoutProps<"/">) {
  // The menu must keep working when notification-service does not.
  const notifications = await api<Notification[]>("/notifications").catch((error) => {
    if (error?.name === "Error" && "status" in error) return [];
    if (error instanceof TypeError) return [];
    throw error;
  });
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12">
      <IdleLogout />
      <header className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 py-4">
        <Link href="/" aria-label="Nelum, overview">
          <Logo />
        </Link>
        <div className="flex items-center gap-5 text-sm">
          <Link href="/notifications" className="py-2 hover:text-lotus">
            Notifications
            {unread > 0 && (
              <span className="ml-1.5 rounded-full bg-lotus px-2 py-0.5 text-xs font-medium text-white">
                {unread}
                <span className="sr-only"> unread</span>
              </span>
            )}
          </Link>
          <Link href="/profile" className="py-2 hover:text-lotus">
            Profile
          </Link>
          <form action={logout}>
            <button className="py-2 hover:text-lotus">Sign out</button>
          </form>
        </div>
      </header>
      <div className="grid gap-6 md:grid-cols-[11rem_minmax(0,1fr)]">
        <Nav />
        <main>{children}</main>
      </div>
    </div>
  );
}
