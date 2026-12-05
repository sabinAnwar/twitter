// app/page.tsx
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ComposeTweet from "@/app/components/ComposeTweet";
import PageTitle from "@/app/components/PageTitle";
import TweetCard from "@/app/components/TweetCard";
import { useAuth } from "@/context/AuthContext";
import type { Tweet } from "@/app/types/tweet";

export default function Home() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load all tweets once, when the page opens
  useEffect(() => {
    async function loadTweets() {
      try {
        const res = await fetch("/api/tweets");
        if (!res.ok) throw new Error();
        const data: Tweet[] = await res.json();
        setTweets(data);
      } catch {
        setError("Could not load tweets. Please try again later.");
      } finally {
        setLoading(false);
      }
    }
    loadTweets();
  }, []);

  // Create a new tweet. No author is sent: the server knows who you are.
  async function handleCreate(content: string): Promise<boolean> {
    const res = await fetch("/api/tweets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });

    if (res.status === 401) {
      router.push("/login"); // not logged in → go log in
      return false;
    }
    if (!res.ok) {
      const err: { error: string } = await res.json();
      alert(err.error);
      return false;
    }

    const newTweet: Tweet = await res.json();
    setTweets((previous) => [newTweet, ...previous]);
    return true;
  }

  async function handleVote(id: string, type: "up" | "down") {
    const res = await fetch(`/api/tweets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });

    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (!res.ok) return;

    const updatedTweet: Tweet = await res.json();
    // replace the old version of this tweet with the updated one
    setTweets((previous) =>
      previous.map((t) => (t._id === updatedTweet._id ? updatedTweet : t)),
    );
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this tweet?")) return;

    const res = await fetch(`/api/tweets/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const err: { error: string } = await res.json();
      alert(err.error);
      return;
    }
    setTweets((previous) => previous.filter((t) => t._id !== id));
  }

  return (
    <main>
      <PageTitle title="Home" />

      {user ? (
        <ComposeTweet username={user.username} onSubmit={handleCreate} />
      ) : (
        !authLoading && (
          <div className="border-b border-line px-4 py-4">
            <p className="font-semibold">Welcome to Let&apos;s Tweet</p>
            <p className="mt-0.5 text-sm text-gray-600">
              <Link href="/login?mode=register" className="text-accent hover:underline">
                Sign up
              </Link>{" "}
              or{" "}
              <Link href="/login" className="text-accent hover:underline">
                log in
              </Link>{" "}
              to post, like and vote.
            </p>
          </div>
        )
      )}

      {loading ? (
        <p className="px-4 py-10 text-center text-gray-500">Loading tweets…</p>
      ) : error ? (
        <p className="px-4 py-10 text-center text-red-600">{error}</p>
      ) : tweets.length === 0 ? (
        <p className="px-4 py-10 text-center text-gray-500">No tweets yet. Be the first one!</p>
      ) : (
        tweets.map((tweet) => (
          <TweetCard
            key={tweet._id}
            tweet={tweet}
            onVote={handleVote}
            onDelete={handleDelete}
          />
        ))
      )}
    </main>
  );
}
