// app/page.tsx
"use client";
import { SubmitEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import TweetCard from "@/app/components/TweetCard";
import { useAuth } from "@/context/AuthContext";
import type { Tweet } from "@/app/types/tweet";

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [content, setContent] = useState("");

  // Load all tweets once, when the page opens
  useEffect(() => {
    async function loadTweets() {
      const res = await fetch("/api/tweets");
      const data: Tweet[] = await res.json();
      setTweets(data);
    }
    loadTweets();
  }, []);

  // Create a new tweet. No author is sent: the server knows who you are.
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const res = await fetch("/api/tweets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });

    if (res.status === 401) {
      router.push("/login"); // not logged in → go log in
      return;
    }
    if (!res.ok) {
      const err: { error: string } = await res.json();
      alert(err.error);
      return;
    }

    const newTweet: Tweet = await res.json();
    setTweets((previous) => [newTweet, ...previous]);
    setContent("");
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
    <main className="mx-auto w-full max-w-xl">
      <h1 className="p-4 text-2xl font-bold">Home</h1>

      {user ? (
        <form onSubmit={handleSubmit} className="flex gap-2 border-b p-4">
          <input
            className="flex-1 border p-2"
            value={content}
            maxLength={280}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's happening?"
          />
          <button type="submit" className="border px-3 py-1">
            Tweet
          </button>
        </form>
      ) : (
        <p className="border-b p-4 text-gray-500">Log in to write a tweet.</p>
      )}

      <ul>
        {tweets.map((tweet) => (
          <TweetCard
            key={tweet._id}
            tweet={tweet}
            onVote={handleVote}
            onDelete={handleDelete}
          />
        ))}
      </ul>
    </main>
  );
}
