// app/components/TweetCard.tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLikes } from "@/context/LikesContext";
import Avatar from "@/app/components/Avatar";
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

  const action = "flex items-center gap-1.5 rounded-full px-2 py-1 text-sm text-gray-500";

  return (
    <article className="flex gap-3 border-b border-line px-4 py-3 hover:bg-gray-50/80">
      <Avatar username={tweet.author} />

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-[15px]">
            <span className="font-bold">{tweet.author}</span>{" "}
            <span className="text-gray-500">@{tweet.author}</span>
            <span className="text-gray-400"> · </span>
            <time
              dateTime={tweet.createdAt}
              title={new Date(tweet.createdAt).toLocaleString()}
              className="text-gray-500"
              suppressHydrationWarning
            >
              {timeAgo(tweet.createdAt)}
            </time>
          </p>

          {/* Client-side: only show it on your own tweets.
              The API still checks ownership and answers 403 otherwise. */}
          {isMine && onDelete && (
            <button
              onClick={() => onDelete(tweet._id)}
              className="shrink-0 rounded px-2 py-0.5 text-xs text-gray-400 hover:bg-red-50 hover:text-red-600"
            >
              Delete
            </button>
          )}
        </div>

        <Link
          href={`/tweet/${tweet._id}`}
          className={`mt-0.5 block whitespace-pre-wrap wrap-break-word ${
            large ? "text-xl leading-snug" : "text-[15px] leading-normal"
          }`}
        >
          {tweet.content}
        </Link>

        <div className="-ml-2 mt-2 flex items-center gap-8">
          <button
            onClick={handleLike}
            aria-pressed={liked}
            title={liked ? "Unlike" : "Like"}
            className={`${action} ${liked ? "text-rose-600" : "hover:bg-rose-50 hover:text-rose-600"}`}
          >
            <span className="text-base leading-none">{liked ? "♥" : "♡"}</span>
            {likeCount}
          </button>
          <button
            onClick={() => handleVote("up")}
            disabled={!onVote}
            title="Upvote"
            className={`${action} enabled:hover:bg-green-50 enabled:hover:text-green-700`}
          >
            <span className="text-xs">▲</span>
            {tweet.upvotes}
          </button>
          <button
            onClick={() => handleVote("down")}
            disabled={!onVote}
            title="Downvote"
            className={`${action} enabled:hover:bg-orange-50 enabled:hover:text-orange-700`}
          >
            <span className="text-xs">▼</span>
            {tweet.downvotes}
          </button>
        </div>
      </div>
    </article>
  );
}
