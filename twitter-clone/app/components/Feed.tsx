// The interactive part of the home page. The tweets arrive already loaded
// from the server (initialTweets); here we only handle posting and deleting.
// Likes and dislikes are handled in TweetCard + LikesContext.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ComposeTweet from "@/app/components/ComposeTweet";
import TweetCard from "@/app/components/TweetCard";
import { useAuth } from "@/context/AuthContext";
import type { PreparedImage } from "@/lib/image";
import type { Tweet } from "@/app/types/tweet";

export default function Feed({ initialTweets }: { initialTweets: Tweet[] }) {
  const { user } = useAuth();
  const router = useRouter();
  const [tweets, setTweets] = useState<Tweet[]>(initialTweets);

  // Create a new tweet. No author is sent: the server knows who you are.
  // FormData (not JSON) because it can carry the image file too.
  async function handleCreate(
    content: string,
    image: PreparedImage | null,
    hasFaces: boolean,
  ): Promise<boolean> {
    const form = new FormData();
    form.append("content", content);
    if (image) {
      form.append("image", image.blob, "image.jpg");
      form.append("width", String(image.width));
      form.append("height", String(image.height));
      form.append("hasFaces", String(hasFaces));
    }

    const res = await fetch("/api/tweets", { method: "POST", body: form });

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
    router.refresh(); // keep the server-rendered data in sync
    return true;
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
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {user && <ComposeTweet username={user.username} onSubmit={handleCreate} />}

      <section id="explore" className="card scroll-mt-20 overflow-hidden">
        <h2 className="px-6 pb-2 pt-6 text-2xl font-semibold text-navy">Explore Tweets</h2>

        {tweets.length === 0 ? (
          <p className="px-6 pb-10 pt-6 text-center text-muted">No tweets yet. Be the first one!</p>
        ) : (
          <div className="divide-y divide-line">
            {tweets.map((tweet) => (
              <TweetCard
                key={tweet._id}
                tweet={tweet}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
