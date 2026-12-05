// app/page.tsx
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ComposeTweet from "@/app/components/ComposeTweet";
import Sidebar from "@/app/components/Sidebar";
import TweetCard, { TweetCardSkeleton } from "@/app/components/TweetCard";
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
    if (!confirm("Delete this tweet? This can't be undone.")) return;

    const res = await fetch(`/api/tweets/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const err: { error: string } = await res.json();
      alert(err.error);
      return;
    }
    setTweets((previous) => previous.filter((t) => t._id !== id));
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6">
      {/* Hero for visitors who are not logged in */}
      {!authLoading && !user && (
        <section className="mb-6 rounded-3xl bg-linear-to-br from-white to-brand-soft px-6 py-12 text-center shadow-sm ring-1 ring-slate-200/70">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Welcome to Let&apos;s Tweet!
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600">
            Share your thoughts. Explore trending tweets. Connect with the world.
          </p>
          <Link
            href="/login?mode=register"
            className="mt-8 inline-block rounded-full bg-brand px-8 py-3 font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-brand-dark"
          >
            Start Tweeting
          </Link>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
          <h2 className="border-b border-slate-100 px-5 py-4 text-xl font-bold">
            {user ? "Home" : "Explore Tweets"}
          </h2>

          {user && <ComposeTweet username={user.username} onSubmit={handleCreate} />}

          {loading ? (
            <>
              <TweetCardSkeleton />
              <TweetCardSkeleton />
              <TweetCardSkeleton />
            </>
          ) : error ? (
            <p className="px-5 py-12 text-center text-red-600">{error}</p>
          ) : tweets.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <p className="text-lg font-semibold">No tweets yet</p>
              <p className="mt-1 text-slate-500">Be the first one to say something!</p>
            </div>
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
        </section>

        <div className="hidden lg:block">
          <div className="sticky top-22">
            <Sidebar tweets={tweets} />
          </div>
        </div>
      </div>
    </main>
  );
}
