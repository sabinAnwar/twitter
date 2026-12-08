"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLikes } from "@/context/LikesContext";
import Avatar from "@/app/components/Avatar";
import Button from "@/app/components/Button";
import TweetText from "@/app/components/TweetText";
import HashtagTextarea from "@/app/components/HashtagTextarea";
import {
  CommentIcon,
  PencilIcon,
  ThumbDownIcon,
  ThumbUpIcon,
  TrashIcon,
} from "@/app/components/Icons";
import { timeAgo } from "@/lib/format";
import type { Tweet } from "@/app/types/tweet";

interface TweetCardProps {
  tweet: Tweet;
  onDeleted?: (id: string) => void; // lets a list remove the card after a delete
  large?: boolean; // bigger text on the single-tweet page
}

const MAX_LENGTH = 280;

export default function TweetCard({ tweet, onDeleted, large }: TweetCardProps) {
  const { user } = useAuth();
  const { likedTweetIds, dislikedTweetIds, toggleLike, toggleDislike } =
    useLikes();
  const router = useRouter();

  // The text can change after an edit, so it lives in state
  const [content, setContent] = useState(tweet.content);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(tweet.content);
  const [busy, setBusy] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [hovered, setHovered] = useState(false); // the avatar emoji animates while the card is hovered

  const liked = likedTweetIds.includes(tweet._id);
  const disliked = dislikedTweetIds.includes(tweet._id);
 
  
  // That way the numbers change the moment you click, before the server answered.
  const others = (names: string[] = []) =>
    names.filter((n) => n !== user?.username).length;
  const likeCount = others(tweet.likedBy) + (liked ? 1 : 0);
  const dislikeCount = others(tweet.dislikedBy) + (disliked ? 1 : 0);

  const isMine = user?.username === tweet.author;
  const href = `/tweet/${tweet._id}`;
  const imageUrl = `/api/tweets/${tweet._id}/image`;

  async function handleDelete() {
    if (!confirm("Delete this tweet?")) return;
    setBusy(true);
    const res = await fetch(`/api/tweets/${tweet._id}`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) {
      const err: { error: string } = await res.json();
      alert(err.error);
      return;
    }
    if (large) {
      router.push("/"); // the tweet page itself is gone, go home
    } else {
      setDeleted(true);
      onDeleted?.(tweet._id);
    }
    router.refresh(); // keep the server-rendered pages in sync
  }

  async function handleSave() {
    const text = draft.trim();
    if (text === content) {
      setEditing(false);
      return;
    }
    setBusy(true);
    const res = await fetch(`/api/tweets/${tweet._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text }),
    });
    setBusy(false);
    if (!res.ok) {
      const err: { error: string } = await res.json();
      alert(err.error);
      return;
    }
    setContent(text);
    setEditing(false);
    router.refresh();
  }

  function startEditing() {
    setDraft(content);
    setEditing(true);
  }

  // Click anywhere on the card → open the tweet (like Twitter/X).
  // Not on the tweet page itself, not while editing, not when you click a
  // button/link inside the card, and not when you were selecting text.
  const cardClickable = !large && !editing;
  function openTweet(e: React.MouseEvent<HTMLElement>) {
    if (!cardClickable) return;
    if ((e.target as HTMLElement).closest("a, button, textarea")) return;
    if (window.getSelection()?.toString()) return;
    router.push(href);
  }

  function requireLogin(action: () => void) {
    if (!user) {
      router.push("/login"); // friendly UX only. The API checks again!
      return;
    }
    action();
  }

  const action =
    "flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-muted transition-colors";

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

  if (deleted) return null;

  return (
    <article
      onClick={openTweet}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`flex gap-4 transition-colors hover:bg-surface-2 ${large ? "p-6" : "px-6 py-5"} ${
        cardClickable ? "cursor-pointer" : ""
      }`}
    >
      <Avatar username={tweet.author} size={large ? 56 : 48} playing={hovered} />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div
            className={`min-w-0 ${large ? "" : "flex flex-wrap items-baseline gap-x-2"}`}
          >
            <p
              className={`truncate font-semibold text-navy ${large ? "text-lg" : ""}`}
            >
              {tweet.author}
            </p>
            <p className="truncate text-sm text-muted">@{tweet.author}</p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {/* The time links to the tweet (like on Twitter/X), so keyboard users can open it */}
            <Link href={href} className="text-sm text-muted hover:underline">
              <time
                dateTime={tweet.createdAt}
                title={new Date(tweet.createdAt).toLocaleString()}
                suppressHydrationWarning
              >
                {timeAgo(tweet.createdAt)}
              </time>
            </Link>
            {/* Client-side: only show it on your own tweets.
                The API still checks ownership and answers 403 otherwise. */}
            {isMine && !editing && (
              <>
                <button
                  onClick={startEditing}
                  disabled={busy}
                  aria-label="Edit tweet"
                  title="Edit"
                  className="ml-1 rounded-lg p-1.5 text-muted hover:bg-accent-soft hover:text-accent"
                >
                  <PencilIcon width={16} height={16} />
                </button>
                <button
                  onClick={handleDelete}
                  disabled={busy}
                  aria-label="Delete tweet"
                  title="Delete"
                  className="rounded-lg p-1.5 text-muted hover:bg-red-500/10 hover:text-red-600"
                >
                  <TrashIcon width={16} height={16} />
                </button>
              </>
            )}
          </div>
        </div>

        {editing ? (
          <div className="mt-2">
            <HashtagTextarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={MAX_LENGTH}
              rows={3}
              autoFocus
              aria-label="Edit tweet text"
              className="p-3"
              frameClassName="rounded-xl border border-line bg-surface focus-within:border-accent"
            />
            <div className="mt-2 flex items-center justify-end gap-2">
              <span className="mr-auto text-sm text-muted">
                {draft.length}/{MAX_LENGTH}
              </span>
              <Button variant="secondary" size="sm" onClick={() => setEditing(false)} disabled={busy}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={busy || (!draft.trim() && !tweet.image)}
              >
                {busy ? "Saving…" : "Save"}
              </Button>
            </div>
          </div>
        ) : content && (
          // A <p>, not a link: links can't contain the #hashtag links.
          // Clicking the text still opens the tweet (the card's onClick).
          <p
            className={`mt-1.5 whitespace-pre-wrap wrap-break-word text-ink ${
              large ? "text-2xl leading-snug" : "text-[15.5px] leading-relaxed"
            }`}
          >
            <TweetText text={content} />
          </p>
        )}

        {picture &&
          (large ? (
            // On the tweet page: open the full picture in a new tab
            <a
              href={imageUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 block overflow-hidden rounded-xl border border-line"
            >
              {picture}
            </a>
          ) : (
            <Link
              href={href}
              className="mt-3 block overflow-hidden rounded-xl border border-line"
            >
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
            className={`thumbs-up ${action} ${liked ? "text-accent" : "hover:bg-accent-soft hover:text-accent"}`}
          >
            <ThumbUpIcon filled={liked} />
            {likeCount}
          </button>
          <button
            onClick={() => requireLogin(() => toggleDislike(tweet._id))}
            aria-pressed={disliked}
            title={disliked ? "Remove dislike" : "Dislike"}
            className={`${action} ${disliked ? "text-rose-600" : "hover:bg-rose-500/10 hover:text-rose-600"}`}
          >
            <ThumbDownIcon filled={disliked} />
            {dislikeCount}
          </button>
        </div>
      </div>
    </article>
  );
}
