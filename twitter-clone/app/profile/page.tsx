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
import PageTitle from "@/app/components/PageTitle";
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
    return <p className="px-4 py-10 text-center text-gray-500">Loading…</p>;
  }

  const likesReceived = tweets.reduce((sum, t) => sum + (t.likedBy?.length ?? 0), 0);

  return (
    <main>
      <PageTitle title={user.username} backHref="/" />

      <div className="h-28 bg-[#cfdff2]" />
      <div className="border-b border-line px-4 pb-4">
        <div className="-mt-10 w-fit rounded-full border-4 border-white">
          <Avatar username={user.username} size={80} />
        </div>
        <h2 className="mt-2 text-xl font-bold">{user.username}</h2>
        <p className="text-gray-500">@{user.username}</p>
        <p className="mt-3 flex gap-5 text-sm text-gray-600">
          <span>
            <strong className="text-gray-900">{tweets.length}</strong> Tweets
          </span>
          <span>
            <strong className="text-gray-900">{likesReceived}</strong> Likes received
          </span>
          <span>
            <strong className="text-gray-900">{likedTweetIds.length}</strong> Liked
          </span>
        </p>
      </div>

      {tweetsLoading ? (
        <p className="px-4 py-10 text-center text-gray-500">Loading tweets…</p>
      ) : tweets.length === 0 ? (
        <p className="px-4 py-10 text-center text-gray-500">
          You haven&apos;t posted anything yet.{" "}
          <Link href="/#compose" className="text-accent hover:underline">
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
