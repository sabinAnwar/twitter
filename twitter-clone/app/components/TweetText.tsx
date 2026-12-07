// Tweet or comment text with every #hashtag as a blue link to /hashtag/<tag>.
// React escapes the text parts, so this is safe for anything a user typed.
import Link from "next/link";
import { splitHashtags } from "@/lib/hashtags";

export default function TweetText({ text }: { text: string }) {
  return splitHashtags(text).map((part, i) =>
    part.tag ? (
      <Link
        key={i}
        href={`/hashtag/${encodeURIComponent(part.tag)}`}
        className="font-medium text-accent hover:underline"
      >
        {part.text}
      </Link>
    ) : (
      part.text
    ),
  );
}
