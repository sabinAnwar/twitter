
"use client";

import { useLayoutEffect, useRef, type TextareaHTMLAttributes } from "react";
import { splitHashtags } from "@/lib/hashtags";

type Props = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "className"> & {
  value: string;
  className?: string;
  textColor?: string;
  frameClassName?: string; 
};

export default function HashtagTextarea({
  value,
  className = "",
  textColor = "text-ink",
  frameClassName = "",
  ...props
}: Props) {
  const textarea = useRef<HTMLTextAreaElement>(null);

  // Grow to fit the text (and shrink again when text is deleted)
  useLayoutEffect(() => {
    const el = textarea.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <div className={`relative ${frameClassName}`}>
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 whitespace-pre-wrap wrap-break-word ${className} ${textColor}`}
      >
        {splitHashtags(value).map((part, i) =>
          part.tag ? (
            <span key={i} className="text-accent">
              {part.text}
            </span>
          ) : (
            part.text
          ),
        )}
      
        {value.endsWith("\n") && " "}
      </div>
      <textarea
        ref={textarea}
        value={value}
        className={`relative block w-full resize-none overflow-hidden bg-transparent text-transparent caret-navy outline-none placeholder:text-muted/80 ${className}`}
        {...props}
      />
    </div>
  );
}
