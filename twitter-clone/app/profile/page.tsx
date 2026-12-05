// Layer 1: the client guard. proxy.ts (layer 2) protects the first page load,
// this guard handles logging out while you are already on the page.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLikes } from "@/context/LikesContext";
import Avatar from "@/app/components/Avatar";
import FeedSkeleton from "@/app/components/FeedSkeleton";
import TweetCard from "@/app/components/TweetCard";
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
    if (!confirm("Delete this tweet?")) return;
    const res = await fetch(`/api/tweets/${id}`, { method: "DELETE" });
    if (res.ok) setTweets((previous) => previous.filter((t) => t._id !== id));
  }

  if (loading || !user) {
    return (
      <main className="mx-auto max-w-2xl pt-8">
        <FeedSkeleton />
      </main>
    );
  }

  const likesReceived = tweets.reduce((sum, t) => sum + (t.likedBy?.length ?? 0), 0);
  const stats = [
    { label: "Tweets", value: tweets.length },
    { label: "Likes received", value: likesReceived },
    { label: "Liked", value: likedTweetIds.length },
  ];

  return (
    <main className="mx-auto max-w-2xl pt-20">
      {/* Profile card with the avatar sticking out at the top (sample design) */}
      <section className="card relative px-6 pb-8 pt-20 text-center">
        <div className="absolute -top-14 left-1/2 -translate-x-1/2 rounded-full border-4 border-surface shadow-md">
          <Avatar username={user.username} size={112} autoPlay />
        </div>
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">My Profile</p>
        <h1 className="mt-1 text-3xl font-bold text-navy">{user.username}</h1>
        <p className="mt-1 text-muted">@{user.username}</p>

        <dl className="mx-auto mt-6 grid max-w-md grid-cols-3 divide-x divide-line rounded-xl border border-line bg-surface-2">
          {stats.map((stat) => (
            <div key={stat.label} className="px-2 py-3">
              <dt className="text-xs text-muted">{stat.label}</dt>
              <dd className="text-xl font-bold text-navy">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <h2 className="mb-4 mt-10 text-2xl font-bold text-navy">Tweets</h2>

      {tweetsLoading ? (
        <FeedSkeleton />
      ) : tweets.length === 0 ? (
        <div className="card px-6 py-10 text-center text-muted">
          You haven&apos;t posted anything yet.{" "}
          <Link href="/#compose" className="font-medium text-accent hover:underline">
            Write your first tweet
          </Link>
        </div>
      ) : (
        <div className="card divide-y divide-line overflow-hidden">
          {tweets.map((tweet) => (
            <TweetCard key={tweet._id} tweet={tweet} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </main>
  );
}
