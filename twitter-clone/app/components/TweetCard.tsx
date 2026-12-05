"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLikes } from "@/context/LikesContext";
import type { Tweet } from "@/app/types/tweet";

interface TweetCardProps {
  tweet: Tweet;
  // Optional: the feed passes these, the single-tweet page doesn't
  onVote?: (id: string, type: "up" | "down") => void;
  onDelete?: (id: string) => void;
}

export default function TweetCard({ tweet, onVote, onDelete }: TweetCardProps) {
  const { user } = useAuth();
  const { likedTweetIds, toggleLike } = useLikes();
  const router = useRouter();

  const liked = likedTweetIds.includes(tweet._id);

  // Everyone else's likes come from the server data, yours comes from Context.
  // That way the number changes the moment you click, before the server answered.
  const othersCount = (tweet.likedBy ?? []).filter(
    (name) => name !== user?.username,
  ).length;
  const likeCount = othersCount + (liked ? 1 : 0);

  const isMine = user?.username === tweet.author;

  function handleLike() {
    if (!user) {
      router.push("/login"); // friendly UX only. The API checks again!
      return;
    }
    toggleLike(tweet._id);
  }

  return (
    <li className="list-none border-b p-4">
      <div className="flex items-center justify-between">
        <small className="text-gray-500">
          @{tweet.author} · {new Date(tweet.createdAt).toLocaleString()}
        </small>
        {/* Client-side: only show the button on your own tweets.
            The API still checks ownership and answers 403 otherwise. */}
        {isMine && onDelete && (
          <button
            onClick={() => onDelete(tweet._id)}
            className="text-sm text-red-600"
          >
            Delete
          </button>
        )}
      </div>

      <Link href={`/tweet/${tweet._id}`} className="my-2 block">
        {tweet.content}
      </Link>

      <div className="flex gap-4">
        <button onClick={handleLike}>
          {liked ? "❤️" : "♡"} {likeCount}
        </button>
        {onVote ? (
          <>
            <button onClick={() => onVote(tweet._id, "up")}>
              👍 {tweet.upvotes}
            </button>
            <button onClick={() => onVote(tweet._id, "down")}>
              👎 {tweet.downvotes}
            </button>
          </>
        ) : (
          <span>
            👍 {tweet.upvotes} · 👎 {tweet.downvotes}
          </span>
        )}
      </div>
    </li>
  );
}
