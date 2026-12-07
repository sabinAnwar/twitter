// Who liked or commented on my tweets. Protected like /profile:
// proxy.ts redirects on the first load, the effect below handles logging out here.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationsContext";
import Avatar from "@/app/components/Avatar";
import FeedSkeleton from "@/app/components/FeedSkeleton";
import PageTitle from "@/app/components/PageTitle";
import { CommentIcon, ThumbUpIcon } from "@/app/components/Icons";
import { timeAgo } from "@/lib/format";
import type { AppNotification } from "@/app/types/tweet";

export default function NotificationsPage() {
  const { user, loading } = useAuth();
  const { setUnread } = useNotifications();
  const router = useRouter();
  const [notifications, setNotifications] = useState<AppNotification[] | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  // Load the list, then mark everything as read. The list keeps showing which
  // ones were new (blue dot) until you leave the page.
  useEffect(() => {
    if (!user) return;
    async function load() {
      const res = await fetch("/api/notifications");
      if (!res.ok) return;
      const data: { notifications: AppNotification[]; unread: number } = await res.json();
      setNotifications(data.notifications);
      if (data.unread > 0) {
        await fetch("/api/notifications/read", { method: "POST" });
      }
      setUnread(0);
    }
    load();
  }, [user, setUnread]);

  return (
    <main className="mx-auto max-w-2xl">
      <PageTitle title="Notifications" />

      {!notifications ? (
        <FeedSkeleton />
      ) : notifications.length === 0 ? (
        <div className="card px-6 py-10 text-center text-muted">
          Nothing yet. When someone likes or comments on your tweets, you&apos;ll see it here.
        </div>
      ) : (
        <ul className="card divide-y divide-line overflow-hidden">
          {notifications.map((n) => (
            <li key={n._id}>
              <Link
                href={n.type === "comment" ? `/tweet/${n.tweetId}#comments` : `/tweet/${n.tweetId}`}
                className={`flex gap-4 px-6 py-4 transition-colors hover:bg-surface-2 ${
                  n.read ? "" : "bg-accent-soft/50"
                }`}
              >
                <div className="relative shrink-0">
                  <Avatar username={n.actor} size={44} />
                  <span
                    className={`absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface text-white ${
                      n.type === "like" ? "bg-accent" : "bg-emerald-500"
                    }`}
                  >
                    {n.type === "like" ? (
                      <ThumbUpIcon filled width={12} height={12} />
                    ) : (
                      <CommentIcon width={12} height={12} />
                    )}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-ink">
                    <span className="font-semibold text-navy">{n.actor}</span>{" "}
                    {n.type === "like" ? "liked your tweet" : "commented on your tweet"}
                    <span className="text-sm text-muted" suppressHydrationWarning>
                      {" "}· {timeAgo(n.createdAt)}
                    </span>
                  </p>
                  {n.text && (
                    <p className="mt-1 truncate text-sm text-muted">
                      {n.type === "comment" ? `“${n.text}”` : n.text}
                    </p>
                  )}
                </div>

                {!n.read && (
                  <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-accent" aria-label="New" />
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
