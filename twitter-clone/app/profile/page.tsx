// app/profile/page.tsx
// Layer 1: the client guard. proxy.ts (layer 2) protects the first page load,
// this guard handles logging out while you are already on the page.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLikes } from "@/context/LikesContext";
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
    return <p className="mx-auto max-w-xl px-4 py-8 text-neutral-500">Loading…</p>;
  }

  const likesReceived = tweets.reduce((sum, t) => sum + (t.likedBy?.length ?? 0), 0);

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-8">
      <h1 className="text-2xl font-bold">@{user.username}</h1>
      <p className="mt-1 text-sm text-neutral-600">
        {tweets.length} tweets · {likesReceived} likes received · {likedTweetIds.length}{" "}
        tweets liked
      </p>

      <h2 className="mt-8 border-b border-rule pb-2 text-sm font-semibold uppercase tracking-wide text-neutral-500">
        Your tweets
      </h2>

      {tweetsLoading ? (
        <p className="py-8 text-neutral-500">Loading tweets…</p>
      ) : tweets.length === 0 ? (
        <p className="py-8 text-neutral-500">
          Nothing here yet.{" "}
          <Link href="/" className="text-accent underline">
            Write your first tweet
          </Link>
        </p>
      ) : (
        tweets.map((tweet) => (
          <TweetCard key={tweet._id} tweet={tweet} onDelete={handleDelete} />
        ))
      )}
    </main>
  );
}
