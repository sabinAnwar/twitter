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
    <form id="compose" onSubmit={handleSubmit} className="flex gap-3 border-b border-line px-4 py-3">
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
          className="w-full resize-none bg-transparent py-2 text-lg placeholder:text-gray-500 focus:outline-none"
        />
        <div className="flex items-center justify-end gap-3 border-t border-line pt-2">
          {content.length > 0 && (
            <span
              className={`text-sm ${remaining < 0 ? "font-semibold text-red-600" : remaining <= 20 ? "text-orange-600" : "text-gray-500"}`}
            >
              {remaining}
            </span>
          )}
          <button
            type="submit"
            disabled={!canSend}
            className="rounded-full bg-accent px-5 py-1.5 font-semibold text-white hover:bg-accent-dark disabled:opacity-50"
          >
            {sending ? "Posting…" : "Post"}
          </button>
        </div>
      </div>
    </form>
  );
}
