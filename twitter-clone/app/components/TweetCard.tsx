// app/components/TweetCard.tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLikes } from "@/context/LikesContext";
import Avatar from "@/app/components/Avatar";
import {
  HeartIcon,
  ThumbDownIcon,
  ThumbUpIcon,
  TrashIcon,
} from "@/app/components/Icons";
import { timeAgo } from "@/lib/format";
import type { Tweet } from "@/app/types/tweet";

interface TweetCardProps {
  tweet: Tweet;
  // Optional: the feed passes these, the single-tweet page doesn't
  onVote?: (id: string, type: "up" | "down") => void;
  onDelete?: (id: string) => void;
  large?: boolean; // bigger text on the single-tweet page
}

export default function TweetCard({
  tweet,
  onVote,
  onDelete,
  large,
}: TweetCardProps) {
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

  const actionClass =
    "group flex items-center gap-1.5 rounded-full px-2 py-1.5 text-sm text-slate-500 transition disabled:cursor-default";

  return (
    <article className="flex gap-3 border-b border-slate-100 px-5 py-4 transition last:border-b-0 hover:bg-slate-50/70">
      <Avatar username={tweet.author} />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-baseline gap-1.5 text-[15px]">
            <span className="truncate font-semibold text-slate-900">
              {tweet.author}
            </span>
            <span className="truncate text-slate-500">@{tweet.author}</span>
            <span className="text-slate-400">·</span>
            <time
              dateTime={tweet.createdAt}
              title={new Date(tweet.createdAt).toLocaleString()}
              className="shrink-0 text-slate-500"
              suppressHydrationWarning
            >
              {timeAgo(tweet.createdAt)}
            </time>
          </div>

          {/* Client-side: only show the button on your own tweets.
              The API still checks ownership and answers 403 otherwise. */}
          {isMine && onDelete && (
            <button
              onClick={() => onDelete(tweet._id)}
              title="Delete tweet"
              className="-mr-2 -mt-1 rounded-full p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          )}
        </div>

        <Link
          href={`/tweet/${tweet._id}`}
          className={`mt-1 block whitespace-pre-wrap wrap-break-word text-slate-800 ${
            large ? "text-xl leading-relaxed" : "text-[15px] leading-normal"
          }`}
        >
          {tweet.content}
        </Link>

        <div className="-ml-2 mt-3 flex items-center gap-6">
          <button
            onClick={handleLike}
            aria-pressed={liked}
            title={liked ? "Unlike" : "Like"}
            className={`${actionClass} ${liked ? "text-rose-500" : "hover:bg-rose-50 hover:text-rose-500"}`}
          >
            <HeartIcon filled={liked} className="h-4.5 w-4.5 transition group-active:scale-125" />
            <span className="tabular-nums">{likeCount}</span>
          </button>

          <button
            onClick={() => handleVote("up")}
            disabled={!onVote}
            title="Upvote"
            className={`${actionClass} enabled:hover:bg-emerald-50 enabled:hover:text-emerald-600`}
          >
            <ThumbUpIcon className="h-4.5 w-4.5" />
            <span className="tabular-nums">{tweet.upvotes}</span>
          </button>

          <button
            onClick={() => handleVote("down")}
            disabled={!onVote}
            title="Downvote"
            className={`${actionClass} enabled:hover:bg-amber-50 enabled:hover:text-amber-600`}
          >
            <ThumbDownIcon className="h-4.5 w-4.5" />
            <span className="tabular-nums">{tweet.downvotes}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

// Grey placeholder shown while tweets are loading
export function TweetCardSkeleton() {
  return (
    <div className="flex gap-3 border-b border-slate-100 px-5 py-4">
      <div className="skeleton h-11 w-11 rounded-full" />
      <div className="flex-1 space-y-2.5 py-1">
        <div className="skeleton h-3.5 w-1/3 rounded" />
        <div className="skeleton h-3.5 w-full rounded" />
        <div className="skeleton h-3.5 w-2/3 rounded" />
      </div>
    </div>
  );
}
