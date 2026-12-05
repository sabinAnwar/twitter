// A round avatar with an animated Noto emoji character.
// The same username always gets the same character and background colour.
"use client";

import AnimatedEmoji from "@/app/components/AnimatedEmoji";

// Only emoji that have an animated version (checked on fonts.gstatic.com)
const CHARACTERS = [
  "1f60e", // 😎
  "1f913", // 🤓
  "1f973", // 🥳
  "1f929", // 🤩
  "1f607", // 😇
  "1f917", // 🤗
  "1f920", // 🤠
  "1f978", // 🥸
  "1f60b", // 😋
  "1f61c", // 😜
  "1f92a", // 🤪
  "1f914", // 🤔
  "1f601", // 😁
  "1f47d", // 👽
  "1f916", // 🤖
  "1f47b", // 👻
  "1f63a", // 😺
  "1f98a", // 🦊
  "1f43c", // 🐼
  "1f981", // 🦁
  "1f984", // 🦄
  "1f438", // 🐸
  "1f427", // 🐧
  "1f989", // 🦉
  "1f419", // 🐙
  "1f422", // 🐢
];

// Soft pastel circles behind the character
const BACKGROUNDS = ["#e3efff", "#efe6ff", "#ddf5ee", "#fff0e0", "#ffe6ee", "#e0f4fb", "#eef6dc"];

function hashOf(username: string): number {
  let hash = 0;
  for (const char of username.toLowerCase()) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return hash;
}

export default function Avatar({
  username,
  size = 40,
  playing,
  autoPlay,
}: {
  username: string;
  size?: number;
  playing?: boolean; // play while the parent (e.g. a tweet) is hovered
  autoPlay?: boolean; // always play (e.g. on your profile)
}) {
  const hash = hashOf(username);

  return (
    <div
      aria-hidden
      className="flex shrink-0 select-none items-center justify-center rounded-full ring-1 ring-black/5"
      style={{
        width: size,
        height: size,
        backgroundColor: BACKGROUNDS[(hash >>> 3) % BACKGROUNDS.length],
      }}
    >
      <AnimatedEmoji
        code={CHARACTERS[hash % CHARACTERS.length]}
        size={Math.round(size * 0.72)}
        playing={playing}
        autoPlay={autoPlay}
      />
    </div>
  );
}
