// The comments under a tweet. The first list comes from the server,
// new comments are added here without reloading the page.
"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Avatar from "@/app/components/Avatar";
import { TrashIcon } from "@/app/components/Icons";
import { timeAgo } from "@/lib/format";
import type { Comment } from "@/app/types/tweet";

const MAX_LENGTH = 280;

export default function Comments({
  tweetId,
  initialComments,
}: {
  tweetId: string;
  initialComments: Comment[];
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const remaining = MAX_LENGTH - content.length;
  const canSend = content.trim().length > 0 && remaining >= 0 && !sending;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) return;
    setSending(true);
    setError("");

    const res = await fetch(`/api/tweets/${tweetId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: content.trim() }),
    });
    setSending(false);

    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (!res.ok) {
      const err: { error: string } = await res.json();
      setError(err.error);
      return;
    }

    const comment: Comment = await res.json();
    setComments((previous) => [...previous, comment]);
    setContent("");
    router.refresh(); // update the comment count on the tweet
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this comment?")) return;
    const res = await fetch(`/api/comments/${id}`, { method: "DELETE" });
    if (res.ok) {
      setComments((previous) => previous.filter((c) => c._id !== id));
      router.refresh();
    }
  }

  return (
    <section id="comments" className="card mt-6 scroll-mt-20 overflow-hidden">
      <h2 className="px-6 pb-3 pt-6 text-xl font-semibold text-navy">
        Comments <span className="text-muted">({comments.length})</span>
      </h2>

      {/* Write a comment */}
      {user ? (
        <form onSubmit={handleSubmit} className="flex gap-3 border-y border-line bg-[#f8fbff] px-6 py-4">
          <Avatar username={user.username} size={40} />
          <div className="min-w-0 flex-1">
            <label htmlFor="comment-text" className="sr-only">
              Your comment
            </label>
            <textarea
              id="comment-text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                  e.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Write a comment…"
              rows={2}
              className="w-full resize-none rounded-xl border border-line bg-white px-3 py-2 text-navy placeholder:text-muted/80 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
            />
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
            <div className="mt-2 flex items-center justify-end gap-3">
              {content.length > 0 && (
                <span className={`text-sm ${remaining < 0 ? "font-semibold text-red-600" : "text-muted"}`}>
                  {remaining}
                </span>
              )}
              <button
                type="submit"
                disabled={!canSend}
                className="rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-white hover:bg-accent-dark disabled:opacity-50"
              >
                {sending ? "Sending…" : "Comment"}
              </button>
            </div>
          </div>
        </form>
      ) : (
        !loading && (
          <p className="border-y border-line bg-[#f8fbff] px-6 py-4 text-sm text-muted">
            <Link href="/login" className="font-semibold text-accent hover:underline">
              Log in
            </Link>{" "}
            to write a comment.
          </p>
        )
      )}

      {/* The list */}
      {comments.length === 0 ? (
        <p className="px-6 py-8 text-center text-muted">No comments yet. Start the conversation!</p>
      ) : (
        <ul className="divide-y divide-line">
          {comments.map((comment) => (
            <li key={comment._id} className="flex gap-3 px-6 py-4">
              <Avatar username={comment.author} size={40} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 truncate">
                    <span className="font-semibold text-navy">{comment.author}</span>{" "}
                    <span className="text-sm text-muted">@{comment.author}</span>
                  </p>
                  <div className="flex shrink-0 items-center gap-1">
                    <time dateTime={comment.createdAt} className="text-sm text-muted" suppressHydrationWarning>
                      {timeAgo(comment.createdAt)}
                    </time>
                    {user?.username === comment.author && (
                      <button
                        onClick={() => handleDelete(comment._id)}
                        aria-label="Delete comment"
                        title="Delete"
                        className="ml-1 rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
                      >
                        <TrashIcon width={15} height={15} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-0.5 whitespace-pre-wrap wrap-break-word text-[15px] leading-relaxed text-[#1c2a3a]">
                  {comment.content}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
