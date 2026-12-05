// app/components/ComposeTweet.tsx
"use client";

import { useState, type SubmitEvent } from "react";
import Avatar from "@/app/components/Avatar";

const MAX_LENGTH = 280;

export default function ComposeTweet({
  username,
  onSubmit,
}: {
  username: string;
  // Returns true when the tweet was saved, so we can clear the box
  onSubmit: (content: string) => Promise<boolean>;
}) {
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);

  const remaining = MAX_LENGTH - content.length;
  const canSend = content.trim().length > 0 && remaining >= 0 && !sending;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) return;

    setSending(true);
    const ok = await onSubmit(content.trim());
    setSending(false);
    if (ok) setContent("");
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3 border-b border-slate-100 px-5 py-4">
      <Avatar username={username} />
      <div className="flex-1">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => {
            // Ctrl/Cmd + Enter sends the tweet
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder="What's happening?"
          rows={2}
          className="w-full resize-none border-0 bg-transparent py-2 text-lg text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-3">
          {content.length > 0 && (
            <span
              className={`text-sm tabular-nums ${
                remaining < 0
                  ? "font-semibold text-red-600"
                  : remaining <= 20
                    ? "text-amber-600"
                    : "text-slate-400"
              }`}
            >
              {remaining}
            </span>
          )}
          <button
            type="submit"
            disabled={!canSend}
            className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sending ? "Posting…" : "Tweet"}
          </button>
        </div>
      </div>
    </form>
  );
}
