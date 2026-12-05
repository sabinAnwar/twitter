// app/components/TweetCard.tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLikes } from "@/context/LikesContext";
import { timeAgo } from "@/lib/format";
import type { Tweet } from "@/app/types/tweet";

interface TweetCardProps {
  tweet: Tweet;
  // Optional: the feed passes these, the single-tweet page doesn't
  onVote?: (id: string, type: "up" | "down") => void;
  onDelete?: (id: string) => void;
  large?: boolean; // bigger text on the single-tweet page
}

export default function TweetCard({ tweet, onVote, onDelete, large }: TweetCardProps) {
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

  function handleVote(type: "up" | "down") {
    if (!user) {
      router.push("/login");
      return;
    }
    onVote?.(tweet._id, type);
  }

  return (
    <article className="border-b border-rule py-4">
      <p className="text-sm">
        <span className="font-semibold">@{tweet.author}</span>
        <span className="text-neutral-400"> · </span>
        <time
          dateTime={tweet.createdAt}
          title={new Date(tweet.createdAt).toLocaleString()}
          className="text-neutral-500"
          suppressHydrationWarning
        >
          {timeAgo(tweet.createdAt)}
        </time>
      </p>

      <Link
        href={`/tweet/${tweet._id}`}
        className={`mt-1 block whitespace-pre-wrap wrap-break-word ${
          large ? "text-2xl leading-snug" : "text-base leading-relaxed"
        }`}
      >
        {tweet.content}
      </Link>

      <div className="mt-2 flex items-baseline gap-4 text-sm text-neutral-500">
        <button
          onClick={handleLike}
          aria-pressed={liked}
          className={liked ? "font-medium text-red-600" : "hover:text-ink"}
        >
          {liked ? "Liked" : "Like"} {likeCount}
        </button>

        {onVote ? (
          <>
            <button onClick={() => handleVote("up")} title="Upvote" className="hover:text-ink">
              ▲ {tweet.upvotes}
            </button>
            <button onClick={() => handleVote("down")} title="Downvote" className="hover:text-ink">
              ▼ {tweet.downvotes}
            </button>
          </>
        ) : (
          <span>
            ▲ {tweet.upvotes} ▼ {tweet.downvotes}
          </span>
        )}

        {/* Client-side: only show it on your own tweets.
            The API still checks ownership and answers 403 otherwise. */}
        {isMine && onDelete && (
          <button
            onClick={() => onDelete(tweet._id)}
            className="ml-auto text-neutral-400 hover:text-red-600 hover:underline"
          >
            delete
          </button>
        )}
      </div>
    </article>
  );
}
