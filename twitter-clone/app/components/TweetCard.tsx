"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLikes } from "@/context/LikesContext";
import Avatar from "@/app/components/Avatar";
import { CommentIcon, ThumbDownIcon, ThumbUpIcon, TrashIcon } from "@/app/components/Icons";
import { timeAgo } from "@/lib/format";
import type { Tweet } from "@/app/types/tweet";

interface TweetCardProps {
  tweet: Tweet;
  onDelete?: (id: string) => void; // only passed where deleting makes sense
  large?: boolean; // bigger text on the single-tweet page
}

export default function TweetCard({ tweet, onDelete, large }: TweetCardProps) {
  const { user } = useAuth();
  const { likedTweetIds, dislikedTweetIds, toggleLike, toggleDislike } = useLikes();
  const router = useRouter();
  const [hovered, setHovered] = useState(false); // the avatar animates while hovered

  const liked = likedTweetIds.includes(tweet._id);
  const disliked = dislikedTweetIds.includes(tweet._id);

  // Everyone else's reactions come from the server data, yours comes from Context.
  // That way the numbers change the moment you click, before the server answered.
  // likedBy / dislikedBy contain user ids, so we compare with my id
  const others = (ids: string[] = []) => ids.filter((id) => id !== user?.id).length;
  const likeCount = others(tweet.likedBy) + (liked ? 1 : 0);
  const dislikeCount = others(tweet.dislikedBy) + (disliked ? 1 : 0);

  const isMine = user?.username === tweet.author;
  const href = `/tweet/${tweet._id}`;
  const imageUrl = `/api/tweets/${tweet._id}/image`;

  function requireLogin(action: () => void) {
    if (!user) {
      router.push("/login"); // friendly UX only. The API checks again!
      return;
    }
    action();
  }

  const action =
    "flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-muted transition active:scale-110";

  const picture = tweet.image && (
    <Image
      src={imageUrl}
      alt={`Image posted by ${tweet.author}`}
      width={tweet.image.width}
      height={tweet.image.height}
      unoptimized // it already comes small from our own API
      className={`h-auto w-full bg-accent-soft ${large ? "" : "max-h-[30rem] object-cover"}`}
    />
  );

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`flex gap-4 transition-colors hover:bg-surface-2 ${large ? "p-6" : "px-6 py-5"}`}
    >
      <Avatar username={tweet.author} size={large ? 56 : 48} playing={hovered} />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className={`min-w-0 ${large ? "" : "flex flex-wrap items-baseline gap-x-2"}`}>
            <p className={`truncate font-semibold text-navy ${large ? "text-lg" : ""}`}>{tweet.author}</p>
            <p className="truncate text-sm text-muted">@{tweet.author}</p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <time
              dateTime={tweet.createdAt}
              title={new Date(tweet.createdAt).toLocaleString()}
              className="text-sm text-muted"
              suppressHydrationWarning
            >
              {timeAgo(tweet.createdAt)}
            </time>
            {/* Client-side: only show it on your own tweets.
                The API still checks ownership and answers 403 otherwise. */}
            {isMine && onDelete && (
              <button
                onClick={() => onDelete(tweet._id)}
                aria-label="Delete tweet"
                title="Delete"
                className="ml-1 rounded-lg p-1.5 text-muted hover:bg-red-500/10 hover:text-red-600"
              >
                <TrashIcon width={16} height={16} />
              </button>
            )}
          </div>
        </div>

        {tweet.content && (
          <Link
            href={href}
            className={`mt-1.5 block whitespace-pre-wrap wrap-break-word text-ink ${
              large ? "text-2xl leading-snug" : "text-[15.5px] leading-relaxed"
            }`}
          >
            {tweet.content}
          </Link>
        )}

        {picture &&
          (large ? (
            // On the tweet page: open the full picture in a new tab
            <a href={imageUrl} target="_blank" rel="noreferrer" className="mt-3 block overflow-hidden rounded-xl border border-line">
              {picture}
            </a>
          ) : (
            <Link href={href} className="mt-3 block overflow-hidden rounded-xl border border-line">
              {picture}
            </Link>
          ))}

        <div className="-ml-2 mt-3 flex items-center gap-4 sm:gap-6">
          <Link
            href={`${href}#comments`}
            title="Comments"
            className={`${action} hover:bg-accent-soft hover:text-accent`}
          >
            <CommentIcon />
            {tweet.commentCount}
          </Link>
          <button
            onClick={() => requireLogin(() => toggleLike(tweet._id))}
            aria-pressed={liked}
            title={liked ? "Remove like" : "Like"}
            className={`${action} ${liked ? "text-accent" : "hover:bg-accent-soft hover:text-accent"}`}
          >
            <span key={String(liked)} className={liked ? "animate-pop" : ""}>
              <ThumbUpIcon filled={liked} />
            </span>
            {likeCount}
          </button>
          <button
            onClick={() => requireLogin(() => toggleDislike(tweet._id))}
            aria-pressed={disliked}
            title={disliked ? "Remove dislike" : "Dislike"}
            className={`${action} ${disliked ? "text-rose-600" : "hover:bg-rose-500/10 hover:text-rose-600"}`}
          >
            <span key={String(disliked)} className={disliked ? "animate-pop" : ""}>
              <ThumbDownIcon filled={disliked} />
            </span>
            {dislikeCount}
          </button>
        </div>
      </div>
    </article>
  );
}
