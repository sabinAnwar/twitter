// app/components/ComposeTweet.tsx
"use client";

import { useState, type SubmitEvent } from "react";

const MAX_LENGTH = 280;

export default function ComposeTweet({
  onSubmit,
}: {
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
    <form onSubmit={handleSubmit} className="border-b border-rule pb-5">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={(e) => {
          // Ctrl/Cmd + Enter sends the tweet
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.currentTarget.form?.requestSubmit();
          }
        }}
        placeholder="What's on your mind?"
        rows={3}
        className="w-full resize-y rounded-sm border border-neutral-300 bg-white p-3 focus:border-ink focus:outline-none"
      />
      <div className="mt-2 flex items-center justify-between text-sm">
        <span className={remaining < 0 ? "text-red-600" : "text-neutral-500"}>
          {remaining} characters left
        </span>
        <button
          type="submit"
          disabled={!canSend}
          className="rounded-sm bg-ink px-4 py-1.5 font-medium text-white hover:bg-black disabled:opacity-40"
        >
          {sending ? "Posting…" : "Post"}
        </button>
      </div>
    </form>
  );
}
