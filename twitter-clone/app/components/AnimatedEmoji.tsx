// Google's Noto Animated Emoji (CC BY 4.0): https://googlefonts.github.io/noto-emoji-animation/
// Shows the tiny still picture (a few KB) and only loads the animation
// (200–800 KB) when it should play: on hover, when `playing` is true, or with `autoPlay`.
"use client";

import { useState } from "react";
import Image from "next/image";

const BASE = "https://fonts.gstatic.com/s/e/notoemoji/latest";

export default function AnimatedEmoji({
  code,
  size,
  playing = false,
  autoPlay = false,
  label,
  className = "",
}: {
  code: string; // e.g. "1f60e" for 😎
  size: number;
  playing?: boolean; // the parent says "play now" (e.g. while a tweet is hovered)
  autoPlay?: boolean; // always play
  label?: string; // alt text; leave out for decorative emoji
  className?: string;
}) {
  const [hovered, setHovered] = useState(false);
  const [animationLoaded, setAnimationLoaded] = useState(false);
  const play = autoPlay || playing || hovered;

  return (
    <span
      className={`relative inline-block shrink-0 ${className}`}
      style={{ width: size, height: size }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* The still picture stays until the animation has loaded, so nothing blinks */}
      <Image
        src={`${BASE}/${code}/emoji.svg`}
        alt={label ?? ""}
        width={size}
        height={size}
        unoptimized
        className={`absolute inset-0 ${play && animationLoaded ? "invisible" : ""}`}
      />
      {play && (
        <Image
          src={`${BASE}/${code}/512.webp`}
          alt=""
          width={size}
          height={size}
          unoptimized
          onLoad={() => setAnimationLoaded(true)}
          className={`absolute inset-0 ${animationLoaded ? "" : "opacity-0"}`}
        />
      )}
    </span>
  );
}
