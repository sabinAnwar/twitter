// Google's Noto Animated Emoji (CC BY 4.0): https://googlefonts.github.io/noto-emoji-animation/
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
  code: string; 
  size: number;
  playing?: boolean;
  autoPlay?: boolean; 
  label?: string; 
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
