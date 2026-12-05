"use client";

import { useRef, useState, type SubmitEvent } from "react";
import Image from "next/image";
import Avatar from "@/app/components/Avatar";
import { CloseIcon, ImageIcon } from "@/app/components/Icons";
import { prepareImage, type PreparedImage } from "@/lib/image";

const MAX_LENGTH = 280;

export default function ComposeTweet({
  username,
  onSubmit,
}: {
  username: string;
  // Returns true when the tweet was saved, so we can clear the box
  // hasFaces: the picture shows people → it is hidden on the public (production) site
  onSubmit: (content: string, image: PreparedImage | null, hasFaces: boolean) => Promise<boolean>;
}) {
  const [content, setContent] = useState("");
  const [image, setImage] = useState<PreparedImage | null>(null);
  const [imageError, setImageError] = useState("");
  const [hasFaces, setHasFaces] = useState(true); // safe default
  const [sending, setSending] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const remaining = MAX_LENGTH - content.length;
  const canSend = (content.trim().length > 0 || image !== null) && remaining >= 0 && !sending;

  function removeImage() {
    if (image) URL.revokeObjectURL(image.previewUrl); // free the memory
    setImage(null);
    if (fileInput.current) fileInput.current.value = "";
  }

  async function handlePick(file: File | undefined) {
    setImageError("");
    if (!file) return;
    try {
      removeImage();
      setImage(await prepareImage(file));
      setHasFaces(true);
    } catch (err) {
      setImageError(err instanceof Error ? err.message : "Could not read the image");
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) return;

    setSending(true);
    const ok = await onSubmit(content.trim(), image, hasFaces);
    setSending(false);
    if (ok) {
      setContent("");
      removeImage();
    }
  }

  return (
    <form id="compose" onSubmit={handleSubmit} className="card flex scroll-mt-20 gap-4 px-6 pb-4 pt-5">
      <Avatar username={username} size={48} />
      <div className="min-w-0 flex-1">
        <label htmlFor="compose-text" className="sr-only">
          Your tweet
        </label>
        <textarea
          id="compose-text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => {
            // Ctrl/Cmd + Enter sends the tweet
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder="What's happening?"
          rows={3}
          className="w-full resize-none bg-transparent py-2 text-xl text-navy placeholder:text-muted/80 focus:outline-none"
        />

        {image && (
          <div className="relative mb-3 overflow-hidden rounded-xl border border-line">
            <Image
              src={image.previewUrl}
              alt="Image you are about to post"
              width={image.width}
              height={image.height}
              unoptimized
              className="h-auto max-h-80 w-full object-cover"
            />
            <button
              type="button"
              onClick={removeImage}
              aria-label="Remove image"
              className="absolute right-2 top-2 rounded-full bg-navy/75 p-1.5 text-white hover:bg-navy"
            >
              <CloseIcon />
            </button>
          </div>
        )}
        {image && (
          <label className="mb-3 flex cursor-pointer items-start gap-2 rounded-xl bg-accent-soft/60 px-3 py-2 text-sm text-navy">
            <input
              type="checkbox"
              checked={hasFaces}
              onChange={(e) => setHasFaces(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-accent"
            />
            <span>
              This picture shows people
              <span className="block text-xs text-muted">
                Pictures with people are hidden on the public site. Untick only if nobody is in it.
              </span>
            </span>
          </label>
        )}
        {imageError && <p className="mb-2 text-sm text-red-600">{imageError}</p>}

        <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
          <label
            title="Add an image"
            className="cursor-pointer rounded-lg p-2 text-accent hover:bg-accent-soft"
          >
            <ImageIcon width={22} height={22} />
            <span className="sr-only">Add an image</span>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => handlePick(e.target.files?.[0])}
            />
          </label>

          <div className="flex items-center gap-3">
            {content.length > 0 && (
              <span
                className={`text-sm ${remaining < 0 ? "font-semibold text-red-600" : remaining <= 20 ? "text-orange-600" : "text-muted"}`}
              >
                {remaining}
              </span>
            )}
            <button
              type="submit"
              disabled={!canSend}
              className="rounded-xl bg-accent px-6 py-2 font-semibold text-white shadow-sm hover:bg-accent-dark disabled:opacity-50"
            >
              {sending ? "Posting…" : "Tweet"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
