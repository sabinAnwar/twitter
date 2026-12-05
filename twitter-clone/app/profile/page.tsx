// app/profile/page.tsx
// Layer 1: the client guard. proxy.ts (layer 2) protects the first page load,
// this guard handles logging out while you are already on the page.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLikes } from "@/context/LikesContext";
import Avatar from "@/app/components/Avatar";
import TweetCard, { TweetCardSkeleton } from "@/app/components/TweetCard";
import type { Tweet } from "@/app/types/tweet";

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const { likedTweetIds } = useLikes();
  const router = useRouter();
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [tweetsLoading, setTweetsLoading] = useState(true);

  useEffect(() => {
    // Wait until loading is over, otherwise logged-in users get bounced too
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  // Load all tweets and keep only mine
  useEffect(() => {
    if (!user) return;
    async function loadMyTweets() {
      const res = await fetch("/api/tweets");
      if (res.ok) {
        const all: Tweet[] = await res.json();
        setTweets(all.filter((t) => t.author === user!.username));
      }
      setTweetsLoading(false);
    }
    loadMyTweets();
  }, [user]);

  async function handleDelete(id: string) {
    if (!confirm("Delete this tweet? This can't be undone.")) return;
    const res = await fetch(`/api/tweets/${id}`, { method: "DELETE" });
    if (res.ok) setTweets((previous) => previous.filter((t) => t._id !== id));
  }

  if (loading || !user) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-6">
        <div className="skeleton h-64 rounded-2xl" />
      </main>
    );
  }

  const likesReceived = tweets.reduce((sum, t) => sum + (t.likedBy?.length ?? 0), 0);
  const stats = [
    { label: "Tweets", value: tweets.length },
    { label: "Likes received", value: likesReceived },
    { label: "Tweets liked", value: likedTweetIds.length },
  ];

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-6">
      <section className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
        <div className="h-32 bg-linear-to-r from-brand via-sky-400 to-indigo-500" />
        <div className="px-6 pb-6">
          <div className="-mt-12 rounded-full border-4 border-white w-fit">
            <Avatar username={user.username} size="lg" />
          </div>
          <h1 className="mt-3 text-2xl font-bold">{user.username}</h1>
          <p className="text-slate-500">@{user.username}</p>

          <dl className="mt-5 grid grid-cols-3 gap-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-xl bg-slate-50 px-4 py-3 text-center">
                <dd className="text-2xl font-bold tabular-nums">{stat.value}</dd>
                <dt className="text-xs text-slate-500">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <h2 className="border-y border-slate-100 px-5 py-3 font-semibold">Your tweets</h2>
        {tweetsLoading ? (
          <>
            <TweetCardSkeleton />
            <TweetCardSkeleton />
          </>
        ) : tweets.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="font-semibold">You haven&apos;t tweeted yet</p>
            <Link href="/" className="mt-2 inline-block text-brand hover:underline">
              Write your first tweet
            </Link>
          </div>
        ) : (
          tweets.map((tweet) => (
            <TweetCard key={tweet._id} tweet={tweet} onDelete={handleDelete} />
          ))
        )}
      </section>
    </main>
  );
}
